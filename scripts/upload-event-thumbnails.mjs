/**
 * Uploads webflow-import/event-thumbnails/<slug>.png to Webflow Assets and sets
 * each matching Events item's Thumbnail field to it.
 *
 *   node scripts/upload-event-thumbnails.mjs            # DRY RUN: prints the plan
 *   node scripts/upload-event-thumbnails.mjs --apply    # uploads + updates
 *
 * Needs WEBFLOW_API_TOKEN (Assets read/write, CMS read/write, Sites read) and
 * WEBFLOW_SITE_ID in .env.local.
 *
 * Only the Thumbnail field is touched, and only on items that have a file in the
 * folder. It OVERWRITES that field. Items stay staged: nothing is published.
 * Uploaded asset ids are cached in _uploaded.json, so a re-run does not upload
 * the same file twice.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const APPLY = process.argv.includes('--apply');
const ROOT = new URL('../', import.meta.url);
const DIR = new URL('webflow-import/event-thumbnails/', ROOT);

const env = {};
try {
  for (const line of (await readFile(new URL('.env.local', ROOT), 'utf8')).split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
} catch {}
const TOKEN = process.env.WEBFLOW_API_TOKEN || env.WEBFLOW_API_TOKEN;
const SITE = process.env.WEBFLOW_SITE_ID || env.WEBFLOW_SITE_ID;
if (!TOKEN || !SITE) throw new Error('Set WEBFLOW_API_TOKEN and WEBFLOW_SITE_ID in .env.local');

let last = 0;
async function api(method, path, body) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    const wait = 1100 - (Date.now() - last);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    last = Date.now();
    const res = await fetch(`https://api.webflow.com/v2${path}`, {
      method,
      headers: { Authorization: `Bearer ${TOKEN}`, accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 429) { await new Promise((r) => setTimeout(r, (+res.headers.get('retry-after') || 30) * 1000)); continue; }
    const text = await res.text();
    const json = text ? JSON.parse(text) : {};
    if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${JSON.stringify(json).slice(0, 400)}`);
    return json;
  }
  throw new Error(`${method} ${path}: rate limited too long`);
}

const mapping = JSON.parse(await readFile(new URL('_mapping.json', DIR), 'utf8'));
let cache = {};
try { cache = JSON.parse(await readFile(new URL('_uploaded.json', DIR), 'utf8')); } catch {}

const { collections } = await api('GET', `/sites/${SITE}/collections`);
const CID = collections.find((c) => c.slug === 'events')?.id;
if (!CID) throw new Error('No collection with slug "events".');
const items = [];
for (let offset = 0; ; offset += 100) {
  const page = await api('GET', `/collections/${CID}/items?limit=100&offset=${offset}`);
  items.push(...page.items);
  if (offset + 100 >= page.pagination.total) break;
}
const live = items.filter((i) => !i.isArchived);
const bySlug = new Map(live.map((i) => [i.fieldData.slug, i]));

const plan = [];
for (const slug of Object.keys(mapping)) {
  const item = bySlug.get(slug);
  if (!item) { console.log('  no CMS item for', slug); continue; }
  plan.push({ slug, item, file: `${slug}.png` });
}
console.log(`Thumbnails to set: ${plan.length} of ${Object.keys(mapping).length} files`);
for (const p of plan) console.log('  ', p.slug, '<-', p.file, cache[p.slug] ? '(already uploaded)' : '');
if (!APPLY) { console.log('\nDRY RUN: nothing changed. Re-run with --apply.'); process.exit(0); }

async function upload(slug, file) {
  const buf = await readFile(new URL(file, DIR));
  const meta = await api('POST', `/sites/${SITE}/assets`, { fileName: `event-${file}`, fileHash: createHash('md5').update(buf).digest('hex') });
  const form = new FormData();
  for (const [k, v] of Object.entries(meta.uploadDetails)) form.append(k, v);
  form.append('file', new Blob([buf], { type: 'image/png' }), file);
  const res = await fetch(meta.uploadUrl, { method: 'POST', body: form });
  if (!res.ok) throw new Error(`S3 upload ${file} -> ${res.status} ${(await res.text()).slice(0, 200)}`);
  return { id: meta.id, url: meta.hostedUrl || meta.assetUrl };
}

for (const p of plan) {
  if (!cache[p.slug]) {
    cache[p.slug] = await upload(p.slug, p.file);
    await writeFile(new URL('_uploaded.json', DIR), JSON.stringify(cache, null, 1));
    console.log('  uploaded', p.slug);
  }
}
for (let i = 0; i < plan.length; i += 50) {
  const chunk = plan.slice(i, i + 50).map((p) => ({ id: p.item.id, fieldData: { thumbnail: { fileId: cache[p.slug].id, url: cache[p.slug].url } } }));
  await api('PATCH', `/collections/${CID}/items`, { items: chunk });
}
console.log(`\nDone. ${plan.length} thumbnails set. Items are staged: publish the site to make them live.`);
