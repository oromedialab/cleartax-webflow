/**
 * Pushes webflow-import/events.csv into the Webflow "Events" CMS collection
 * through the Data API, so nobody has to import a CSV by hand.
 *
 *   node scripts/push-events-to-webflow.mjs            # DRY RUN: prints the plan, changes nothing
 *   node scripts/push-events-to-webflow.mjs --apply    # does it
 *
 * Needs WEBFLOW_API_TOKEN (a SITE token with Sites:read + CMS:read/write) and
 * WEBFLOW_SITE_ID in .env.local.
 *
 * Everything is STAGED. Nothing is published: items you create or change show on
 * the live site only when you publish the site (or the items) in Webflow.
 * Nothing is deleted: duplicates are ARCHIVED, which can be undone in the CMS.
 *
 * What it does, matching items to CSV rows by slug:
 *  1. Option fields (Type, Country): Webflow stores an option BY ID, so a CSV
 *     value the field does not list is silently dropped on import: that is what
 *     left Type and Country empty after the CSV import. The API cannot add
 *     options, so this step lists the ones to add by hand, matches the rest
 *     ignoring case and non-breaking spaces, and sets them.
 *  2. Duplicates: an item whose slug is `<csv slug>-<5 hex>` is a copy made by
 *     importing twice. It is archived.
 *  3. Existing items: Type and Country are set; any field that is EMPTY in
 *     Webflow but filled in the CSV is filled in. Filled fields are never
 *     overwritten, so edits made in Webflow survive.
 *  4. Missing items are created.
 */
import { readFile } from 'node:fs/promises';

const APPLY = process.argv.includes('--apply');
const ROOT = new URL('../', import.meta.url);

// ---- env -------------------------------------------------------------------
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

// ---- API -------------------------------------------------------------------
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
    if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${JSON.stringify(json).slice(0, 500)}`);
    return json;
  }
  throw new Error(`${method} ${path}: rate limited too long`);
}

// ---- CSV -------------------------------------------------------------------
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
const csv = parseCsv(await readFile(new URL('webflow-import/events.csv', ROOT), 'utf8'));

// ---- collection ------------------------------------------------------------
const { collections } = await api('GET', `/sites/${SITE}/collections`);
const summary = collections.find((c) => c.slug === 'events');
if (!summary) throw new Error('No collection with slug "events" on this site.');
const CID = summary.id;
let coll = await api('GET', `/collections/${CID}`);
const slugOf = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const norm = (s) => String(s ?? '').replace(/ /g, ' ').trim();

// ---- 1. options ------------------------------------------------------------
// The Data API cannot edit an Option field's choices (a PATCH is accepted and
// silently ignored), so a missing choice has to be added by hand in Webflow:
// CMS > Events > Collection settings > the field > add the option. This only
// REPORTS what is missing; items whose value has no option are skipped until it
// exists, and a re-run picks them up.
const log = (...a) => console.log(...a);
const missingOptions = [];
for (const [col, fieldSlug] of [['Type', 'type'], ['Country', 'country']]) {
  const field = coll.fields.find((f) => f.slug === fieldSlug);
  if (!field || field.type !== 'Option') throw new Error(`Field "${fieldSlug}" is not an Option field`);
  const names = field.validations.options.map((o) => norm(o.name).toLowerCase());
  for (const w of [...new Set(csv.map((r) => norm(r[col])).filter(Boolean))]) {
    if (!names.includes(w.toLowerCase())) missingOptions.push(`${col}: ${w}`);
  }
}
if (missingOptions.length) {
  log('\nADD THESE OPTIONS IN WEBFLOW (the API cannot): CMS > Events > Collection settings > field > add option');
  missingOptions.forEach((m) => log('  -', m));
  log('Items using them are left without that value until you add them and re-run.\n');
}
const optionId = (fieldSlug, value) => {
  const f = coll.fields.find((x) => x.slug === fieldSlug);
  return f.validations.options.find((o) => norm(o.name).toLowerCase() === norm(value).toLowerCase())?.id;
};

// ---- items -----------------------------------------------------------------
const items = [];
for (let offset = 0; ; offset += 100) {
  const page = await api('GET', `/collections/${CID}/items?limit=100&offset=${offset}`);
  items.push(...page.items);
  if (offset + 100 >= page.pagination.total) break;
}
const bySlug = new Map(items.map((i) => [i.fieldData.slug, i]));
const csvSlugs = new Set(csv.map((r) => r.Slug));

// ---- 2. duplicates ---------------------------------------------------------
const dupes = items.filter((i) => {
  const s = i.fieldData.slug, base = s.replace(/-[0-9a-f]{5}$/, '');
  return s !== base && csvSlugs.has(base) && !i.isArchived;
});
log(`\nDuplicates to archive: ${dupes.length}`);
if (APPLY) for (const d of dupes) await api('PATCH', `/collections/${CID}/items/${d.id}`, { isArchived: true });

// ---- 3 + 4. update / create ------------------------------------------------
const TEXT = { Name: 'name', 'Display Time': 'display-time', Location: 'location' };
function fieldDataFor(r) {
  const fd = { name: r.Name, slug: r.Slug };
  for (const [col, slug] of Object.entries(TEXT)) if (norm(r[col])) fd[slug] = norm(r[col]);
  if (r.Date) fd.date = `${r.Date.slice(0, 10)}T00:00:00.000Z`;
  const t = optionId('type', r.Type), c = optionId('country', r.Country);
  if (t) fd.type = t; if (c) fd.country = c;
  fd.popular = /^(true|yes|1)$/i.test(r.Popular);
  if (r.Thumbnail) fd.thumbnail = r.Thumbnail;
  if (r['Recording Link']) fd['recording-link'] = r['Recording Link'];
  if (r['Registration Link']) fd['registration-link'] = r['Registration Link'];
  if (r.Description) fd.description = r.Description;
  for (const n of [1, 2, 3]) {
    for (const k of ['Name', 'Role', 'Bio']) if (norm(r[`Speaker ${n} ${k}`])) fd[`speaker-${n}-${k.toLowerCase()}`] = norm(r[`Speaker ${n} ${k}`]);
    if (r[`Speaker ${n} LinkedIn`]) fd[`speaker-${n}-linkedin`] = r[`Speaker ${n} LinkedIn`];
    if (r[`Speaker ${n} Photo`]) fd[`speaker-${n}-photo`] = r[`Speaker ${n} Photo`];
  }
  return fd;
}
const isEmpty = (v) => v == null || v === '' || (typeof v === 'object' && !v.url && !v.fileId);
const IMAGE_FIELDS = new Set(['thumbnail', 'speaker-1-photo', 'speaker-2-photo', 'speaker-3-photo']);

const updates = [], creates = [];
for (const r of csv) {
  const fd = fieldDataFor(r);
  const cur = bySlug.get(r.Slug);
  if (!cur) { creates.push(fd); continue; }
  const patch = {};
  for (const [k, v] of Object.entries(fd)) {
    if (k === 'name' || k === 'slug') continue;
    if (k === 'type' || k === 'country') { if (cur.fieldData[k] !== v) patch[k] = v; continue; }
    if (k === 'popular') continue;
    if (isEmpty(cur.fieldData[k])) patch[k] = v;
  }
  if (Object.keys(patch).length) updates.push({ id: cur.id, slug: r.Slug, fieldData: patch });
}
log(`Existing items to update: ${updates.length}`);
for (const u of updates.slice(0, 4)) log('  ', u.slug, JSON.stringify(Object.keys(u.fieldData)));
log(`Missing items to create: ${creates.length}`);
for (const c of creates) log('  ', c.date?.slice(0, 10), '|', c.name);

if (APPLY) {
  for (let i = 0; i < updates.length; i += 50) {
    const chunk = updates.slice(i, i + 50).map((u) => ({ id: u.id, fieldData: u.fieldData }));
    await api('PATCH', `/collections/${CID}/items`, { items: chunk });
  }
  for (const fd of creates) {
    await api('POST', `/collections/${CID}/items`, { isArchived: false, isDraft: false, fieldData: fd });
    log('  created', fd.slug);
  }
  log('\nDone. Everything is staged: publish the site (or the Events items) in Webflow to make it live.');
} else {
  log('\nDRY RUN: nothing was changed. Re-run with --apply.');
}
