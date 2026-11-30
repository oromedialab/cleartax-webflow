/**
 * Events sheet feed: one tab -> JSON, in the same shape as knowledge-hub.gs
 * ({ tabs: { Webinar: [ {header: value} ] } }), which scripts/sync-events.mjs reads.
 *
 * Only the tab in SHEET_GID is exposed. Cells are returned as displayed, except
 * that in link columns a hyperlinked label is swapped for the URL behind it.
 *
 * Setup:
 *   1. Sheet > Extensions > Apps Script > paste this file. A project can hold
 *      only one doGet: if one exists already, do not paste over it.
 *   2. Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
 *   3. Copy the /exec URL. After any later edit: Deploy > Manage deployments >
 *      pencil > Version: New version > Deploy.
 */
var SHEET_GID = 0; // the "gid=" number in the tab's URL
var LINK_HEADERS = /link|photo|thumbnail/i;

function doGet() {
  var sheet = SpreadsheetApp.getActive().getSheets().filter(function (s) {
    return s.getSheetId() === SHEET_GID;
  })[0];
  if (!sheet) return json({ error: 'No tab with gid ' + SHEET_GID });
  return json({ tabs: { Webinar: readRows(sheet) } });
}

function readRows(sheet) {
  var range = sheet.getDataRange();
  var text = range.getDisplayValues();
  var rich = range.getRichTextValues();
  var headers = text[0].map(function (h) { return String(h).trim(); });
  var rows = [];
  for (var r = 1; r < text.length; r++) {
    if (!text[r].join('').trim()) continue;
    var row = {};
    headers.forEach(function (h, c) {
      if (!h) return;
      var value = LINK_HEADERS.test(h) ? withUrls(rich[r][c], text[r][c]) : text[r][c];
      row[h] = String(value).trim();
    });
    rows.push(row);
  }
  return rows;
}

/** Cell text with each hyperlinked stretch replaced by its URL. */
function withUrls(rich, fallback) {
  if (!rich) return fallback; // numbers and dates have no rich text
  var runs = rich.getRuns();
  var linked = runs.some(function (run) { return run.getLinkUrl(); });
  if (!linked) return fallback;
  var out = '';
  var last = '';
  runs.forEach(function (run) {
    var url = run.getLinkUrl();
    if (!url) out += run.getText();
    else if (url !== last) out += url; // one link split by formatting
    last = url;
  });
  return out;
}

function json(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Run from the editor to check the headers and first row before deploying. */
function inspectSheet() {
  var data = JSON.parse(doGet().getContent());
  if (data.error) return Logger.log(data.error);
  var rows = data.tabs.Webinar;
  Logger.log(rows.length + ' rows');
  Logger.log(JSON.stringify(rows[0] || {}, null, 2));
}
