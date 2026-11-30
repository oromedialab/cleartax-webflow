/**
 * Maps the in-person events sheet (apps-script/events-sheet.gs) to the event
 * objects scripts/sync-events.mjs writes. Its columns and typing habits differ
 * from the "Webinar" tab, hence a separate mapper.
 */

// Rows dated before this are skipped.
const FROM = '2026-08-01';
// The Date column has no year ("Nov 4"). The sheet starts in July 2026, so July
// onward is 2026 and earlier months belong to the following year.
const FIRST_YEAR = 2026;
const FIRST_MONTH = 7;
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

// Sheet title -> public title, for rows carrying internal notes. Anything not
// listed only has "(… Sponsor)", "(Partner Event)" and "(RT)" removed.
const TITLES = {
  'Joint event with PwC PH (RT)': 'ClearTax x PwC Philippines Roundtable',
  'Beyond Oman/ 20 people (RT)': 'Beyond Oman Roundtable',
  'Beyond Oman/ 30 people (RT)': 'Beyond Oman Roundtable',
  'Cleartax Partner Day 2026': 'ClearTax Partner Day 2026',
  'Cleartax x Accely (RT)': 'ClearTax x Accely Roundtable',
  'Cleartax x Pingala (RT)': 'ClearTax x Pingala Roundtable',
  'ECCP event': 'ECCP Event',
  'Deloitte event': 'Deloitte Event',
  'Deloitte event Manila': 'Deloitte Event Manila',
  'Beyond Saudi Arabia (RT)': 'Beyond Saudi Arabia Roundtable',
  'Pipeline Acc - (RT/Lunch with Aditya Mittal)': 'ClearTax Executive Roundtable, UAE',
  'Pipeline Acc - (RT/Lunch or Dinner)': 'ClearTax Executive Roundtable',
  'Beyond Malaysia with 30-40 (recon focused)': 'Beyond Malaysia: Reconciliation Roundtable',
  'GATE Summit Muscat 2026 (attending with Infoline)': 'GATE Summit Muscat 2026',
  'DIRFCON (DIRFCON - El Congreso de la Dirección Financiera en España)': 'DIRFCON: El Congreso de la Dirección Financiera en España',
};
// The untitled lunches repeat across countries, so the country joins the title.
const NEEDS_COUNTRY = new Set(['ClearTax Executive Roundtable']);
// Rows that repeat another row ("date | sheet title").
const DUPLICATES = new Set(["Nov 18 | Tax Evolution Summit (TES'26)"]);

// First name (lowercase) -> the one spelling used on the site.
const PEOPLE = {
  shemeem: 'Shemeem CK', archit: 'Archit Gupta', ayush: 'Ayush Hinger', aditya: 'Aditya Mittal',
  swaroop: 'Swaroop Repaka', anjan: 'Anjan Kalyani', sumit: 'Sumit Kawariya',
};
const COUNTRIES = { 'madrid, spain': 'Spain', 'riyadh/ksa': 'Saudi Arabia', ksa: 'Saudi Arabia' };

const clean = (s) => (s || '').normalize('NFKC').replace(/\s+/g, ' ').trim();
const lines = (s) => (s || '').normalize('NFKC').split(/\r?\n/).map(clean).filter(Boolean);
const first = (name) => name.split(' ')[0].toLowerCase();
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** "Nov 4", "Nov 12 -13" -> start and end day. null when there is no day. */
function parseDate(s) {
  const x = clean(s).match(/^([A-Za-z]{3,})\s+(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?$/);
  if (!x) return null;
  const m = MONTHS.findIndex((M) => M.toLowerCase().startsWith(x[1].slice(0, 3).toLowerCase())) + 1;
  if (!m) return null;
  const y = m >= FIRST_MONTH ? FIRST_YEAR : FIRST_YEAR + 1;
  const d = Number(x[2]);
  return { date: `${MONTHS[m - 1]} ${d} ${y}`, datetime: iso(y, m, d), end: iso(y, m, Number(x[3] ?? d)) };
}

/** First day's hours only, without timezone asides: "9:30 AM - 6 PM". */
function displayTime(s) {
  const t = (lines(s)[0] || '').replace(/\([^)]*\)/g, '').replace(/\s*Asia\/\w+/, '');
  const found = t.match(/\d{1,2}(?::\d{2})?\s*[AP]M/gi);
  return found ? found.slice(0, 2).map((x) => x.toUpperCase().replace(/\s*([AP]M)$/, ' $1')).join(' - ') : '';
}

/**
 * One value per typed name from a cell written as "Name - value" entries. The
 * cells are hand typed and two entries can share a line with no space between
 * them, so each value runs from its own label to the next person's.
 */
function valuesFor(cell, names) {
  const text = lines(cell).join('\n');
  if (names.length === 1) return [text.split('\n')[0] ?? ''];
  // Case-sensitive after the dash, so "linkedin.com/in/shemeem-ck" is not a label.
  const labels = names.map((n) => {
    const [head, ...rest] = first(n);
    return new RegExp(`[${head.toUpperCase()}${head}]${rest.join('')}(?: [A-Za-z]+)? ?-(?=\\s*(?:https?:|[A-Z]))\\s*`).exec(text);
  });
  return labels.map((label) => {
    if (!label) return '';
    const from = label.index + label[0].length;
    const next = labels.filter((o) => o && o.index >= from).map((o) => o.index);
    return text.slice(from, Math.min(text.length, ...next)).split('\n')[0].trim();
  });
}

function speakersOf(r) {
  const cell = clean(lines(r["Speaker's Name"]).join(', '));
  if (!cell || /^(na|n\/a|tbd)$/i.test(cell)) return [];
  const typed = cell.split(/\s*(?:,|&|\band\b)\s*/).filter(Boolean);
  const roles = valuesFor(r["Speaker's Role"], typed);
  const links = valuesFor(r["Speaker's LinkedIN"], typed);
  return typed.map((t, i) => {
    const url = ((links[i] || '').match(/https?:\/\/[^\s?]+/) || [''])[0];
    // A colleague's link is sometimes pasted against two people: drop it from
    // the one it does not name.
    const wrong = url && typed.some((o) => o !== t && url.toLowerCase().includes(first(o)));
    return { name: PEOPLE[first(t)] ?? t, role: roles[i] || '', bio: '', profile: wrong ? '' : url, image: '' };
  });
}

/** @param today ISO date; events ending on or after it are upcoming. */
export function inPersonEvents(rows, { today, slugify }) {
  const events = [], warnings = [];
  let skippedOld = 0;
  rows.forEach((r) => {
    const sheetTitle = clean(r['Event Title']);
    if (!sheetTitle) return;
    const when = clean(r['Event Date']);
    if (DUPLICATES.has(`${when} | ${sheetTitle}`)) return warnings.push(`In-person "${sheetTitle}" (${when}): skipped as a duplicate row`);
    const dt = parseDate(when);
    if (!dt) return warnings.push(`In-person "${sheetTitle}": date "${when}" has no day — skipped`);
    if (dt.datetime < FROM) return skippedOld++;

    const countryText = clean(r['Country']);
    const country = COUNTRIES[countryText.toLowerCase()] ?? countryText;
    let title = TITLES[sheetTitle]
      ?? sheetTitle.replace(/\s*\((?:[^()]*Sponsor|Partner Event|RT)\)/gi, '').trim();
    if (NEEDS_COUNTRY.has(title)) title = `${title}, ${country}`;

    const upcoming = dt.end >= today;
    const registration = (clean(r['Registration Link for Upcoming']).match(/https?:\/\/[^\s|]+/) || [''])[0];
    const recording = (clean(r['Recording Link for Past Event']).match(/https?:\/\/\S+/) || [''])[0];
    const location = clean(lines(r['Location'])[0] || '').replace(/^TBD$|\s*-$/gi, '') || country;
    const description = clean(r['Description']);
    const thumb = clean(r['Thumbnails Links']);

    events.push({
      slug: slugify(title.normalize('NFD').replace(/\p{M}/gu, '')), title, speakers: speakersOf(r), date: dt.date, datetime: dt.datetime,
      time: displayTime(r['Event Timings']), location, type: 'In person', country,
      image: /^https?:\/\//.test(thumb) && !/drive\.google\.com/.test(thumb) ? thumb : '',
      href: upcoming ? registration : recording, popular: false,
      summary: description.length >= 120 ? description : '', agenda: [],
      upcoming, recording, demio: upcoming ? registration : '', inPerson: true,
    });
  });
  if (skippedOld) warnings.push(`In-person: skipped ${skippedOld} row(s) dated before ${FROM}`);
  return { events, warnings };
}
