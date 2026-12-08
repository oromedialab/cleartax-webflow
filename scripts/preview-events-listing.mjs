#!/usr/bin/env node
/**
 * Preview of the CMS-driven events LISTING.
 *
 * `dist/preview/events.html` is the Webflow-paste simulation, and since the
 * listing reads its events from Collection Lists, that file alone shows an
 * empty page. This writes `dist/preview/events-cms.html`: the same page with
 * ONE hidden Collection List (class `ct-ev-source`) added at the end of <body>, carrying the events in
 * exactly the shape Webflow renders them (one `.ct-ev-data` Div per item, fields
 * in data- attributes, thumbnail in an Image with class `ct-f-thumbnail`).
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(ROOT, 'dist/preview/events.html');
if (!existsSync(src)) {
  console.warn('[preview-events-listing] dist/preview/events.html missing — skipping.');
  process.exit(0);
}

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

// ONE Collection List with every event, exactly as Webflow renders it: the
// Upcoming and Events embeds each keep the dates they want, in the browser.
// Data is the real events (src/data/events.ts, which the sync regenerates), with
// two extra sample sessions dated relative to today so the preview always shows
// an upcoming block AND a past grid, whatever day it is built.
import { pathToFileURL } from 'node:url';
const { allEvents } = await import(pathToFileURL(join(ROOT, 'src/data/events.ts')).href);

const day = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); };
const SAMPLES = [
  { title: 'Sample: tomorrow (upcoming)', slug: 'sample-tomorrow', type: 'Online', country: 'India', datetime: day(1), time: '3:00 PM - IST', location: 'Online', speakers: ['Sample Speaker, Role'], image: '', popular: true },
  { title: 'Sample: yesterday (past)', slug: 'sample-yesterday', type: 'Online', country: 'UAE', datetime: day(-1), time: '', location: 'Online', speakers: [], image: '' },
];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
// Webflow prints a Date field as "Month D, YYYY" by default; alternate with ISO so both parse paths are exercised.
const printDate = (iso, i) => { const [y, m, d] = iso.split('-').map(Number); return i % 2 ? `${MONTHS[m - 1]} ${d}, ${y}` : iso; };

function item(e, i) {
  const sp = (e.speakers || []).map((x) => x.split(',')[0].trim());
  const a = {
    name: e.title, slug: e.slug, type: e.type === 'Online' ? 'Webinar' : 'Event', country: e.country,
    date: printDate(e.datetime, i), 'display-time': e.time || '', location: e.location || '',
    'speaker-1-name': sp[0] || '', 'speaker-2-name': sp[1] || '', 'speaker-3-name': sp[2] || '',
  };
  const attrs = Object.entries(a).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ');
  const img = e.image ? `<img class="ct-f-thumbnail" src="${esc(e.image)}" alt="">` : `<img class="ct-f-thumbnail w-dyn-bind-empty" alt="">`;
  return `<div role="listitem" class="w-dyn-item"><div class="ct-ev-data" ${attrs}>${img}</div><div class="ct-ev-popular${e.popular ? '' : ' w-condition-invisible'}"></div></div>`;
}

const list = (cls, rows) =>
  `<div class="${cls} w-dyn-list"><div role="list" class="w-dyn-items">${rows.map(item).join('')}</div></div>`;

const html = readFileSync(src, 'utf8').replace(
  '</body>',
  `<!-- Sample Collection Lists, as Webflow would render them -->\n${list('ct-ev-source', [...SAMPLES, ...allEvents])}\n</body>`
);
writeFileSync(join(ROOT, 'dist/preview/events-cms.html'), html, 'utf8');
console.log('[preview-events-listing] wrote dist/preview/events-cms.html');

/* ---- PASTE KIT — numbered in the order they go on the Webflow Events page. */
import { mkdirSync, rmSync } from 'node:fs';
const KIT = join(ROOT, 'dist/paste/events-listing');
mkdirSync(KIT, { recursive: true });
const rd = (p) => readFileSync(join(ROOT, p), 'utf8');
/* The ONE embed that goes INSIDE the Collection Item of the hidden Collection List
   (class `ct-ev-source`). Replace each [[ Field ]] with "+ Add Field" -> that field.
   Popular is a Switch, so it is NOT here: add an empty Div `ct-ev-popular` next to
   this embed with the conditional "Popular is on". */
const COLLECTION_ITEM = `<div class="ct-ev-data"
  data-name="[[ Name ]]"
  data-slug="[[ Slug ]]"
  data-type="[[ Type ]]"
  data-country="[[ Country ]]"
  data-date="[[ Date ]]"
  data-display-time="[[ Display Time ]]"
  data-location="[[ Location ]]"
  data-speaker-1-name="[[ Speaker 1 Name ]]"
  data-speaker-2-name="[[ Speaker 2 Name ]]"
  data-speaker-3-name="[[ Speaker 3 Name ]]"
  data-speaker-1-role="[[ Speaker 1 Role ]]"
  data-speaker-2-role="[[ Speaker 2 Role ]]"
  data-speaker-3-role="[[ Speaker 3 Role ]]">
  <img class="ct-f-thumbnail" src="[[ Thumbnail ]]" alt="" />
  <img class="ct-f-speaker-1-photo" src="[[ Speaker 1 Photo ]]" alt="" />
  <img class="ct-f-speaker-2-photo" src="[[ Speaker 2 Photo ]]" alt="" />
  <img class="ct-f-speaker-3-photo" src="[[ Speaker 3 Photo ]]" alt="" />
</div>
`;
const kit = {
  '0-shared-css.html': `<style>\n${rd('dist/css/shared.css')}\n</style>\n`,
  '1-page-css.html': `<style>\n${rd('dist/css/events.css')}\n</style>\n`,
  '2-embed-navbar.html': rd('dist/_embeds/events/navbar.html'),
  '3-embed-hero.html': rd('dist/_embeds/events/hero.html'),
  '4-embed-upcoming.html': rd('dist/_embeds/events/upcoming.html'),
  '5-embed-filters.html': rd('dist/_embeds/events/filters.html'),
  '7-embed-footer.html': rd('dist/_embeds/events/footer.html'),
  '8-collection-item-embed.html': COLLECTION_ITEM,
};
// A grid too big for one Embed is split inside its own elements, which Webflow
// mis-nests, so no paste file is offered for it.
const GRID = 'dist/_embeds/events/events.html';
if (existsSync(join(ROOT, GRID))) kit['6-embed-events-grid.html'] = rd(GRID);
else {
  rmSync(join(KIT, '6-embed-events-grid.html'), { force: true });
  console.warn('[preview-events-listing] WARNING: the events grid is over the Embed limit; 6-embed-events-grid.html NOT written.');
}
for (const [name, body] of Object.entries(kit)) {
  writeFileSync(join(KIT, name), body, 'utf8');
  console.log(`[preview-events-listing] paste kit: dist/paste/events-listing/${name} (${(Buffer.byteLength(body) / 1024).toFixed(1)} KB)`);
}
