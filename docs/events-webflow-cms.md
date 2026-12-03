# Events listing: Webflow CMS setup (one-time)

The listing is driven by the Webflow **Events** collection. Nobody flips an
"Is Upcoming" switch: each embed reads the event **Date** and compares it with
today in the visitor's browser.

- `Upcoming` embed keeps events dated **today or later** (soonest first; the first is the lead card).
- `Events` embed (past grid) keeps events dated **before today**.
- An event therefore moves from upcoming to past on the day after it happens, with no edit and no republish.
- Multi-day events use their **Date** (start). They show as past once the start day has passed.

## Day-to-day

Add or edit an item in **CMS > Events**, publish. That is all. To bulk-load from the
Google Sheets: `npm run sync:events`, then import `webflow-import/events.csv`
(or `events-in-person.csv`) into the Events collection.

## One-time setup on the Webflow Events page

1. Paste the kit from `dist/paste/events-listing/` in numbered order (unchanged).
2. Add **one Collection List** bound to *Events*. No filter. Give it the class `ct-ev-source`.
   - A Collection List shows at most **100 items**. Past 100 events, add a second list with the same class `ct-ev-source`; the scripts read every list with that class.
3. Inside the Collection Item add a **Code Embed** and paste `dist/paste/events-listing/8-collection-item-embed.html`. Replace each `[[ Field ]]` with **+ Add Field** and pick that field (Name, Slug, Type, Country, Date, Display Time, Location, Speaker 1/2/3 Name, Thumbnail). For Date any format that prints the full date works (`Mon D, YYYY`).
4. **Popular** is a Switch and cannot go in an embed. Next to that embed, add an empty **Div** with the class `ct-ev-popular` and the conditional visibility **Popular is on**.
5. Give the Collection List the class `ct-ev-source`. It hides itself (the Events embed ships the `.ct-ev-source { display:none }` rule).

## Event detail (collection template page)

Unchanged apart from: the related-events Collection List (`ct-event-related-source`)
needs **no filter** any more. Upcoming/Past badge, the register/recording button
and the related rail all use the Date field. The old `Is Upcoming` field and the
`.ct-event-upcoming` Div can be deleted.

## Preview

`dist/preview/events-cms.html` is the listing with a sample Collection List attached.
Two sample sessions are dated tomorrow and yesterday, so both halves always show.
