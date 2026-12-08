/**
 * The events / webinar list — Figma node 14777:26964
 * (cleartax.com/resources/events) for the listing, 14851:46962
 * (cleartax.com/resources/events/<slug>) for the detail page.
 *
 * SPLIT IN TWO BECAUSE THE PAGE IS. `upcomingEvents` feeds the bordered
 * "Our upcoming webinars & events" block — one lead event plus a scrolling
 * rail. `pastEvents` feeds "Watch our past Webinars & Events here", the
 * filterable grid below it. An event belongs to exactly one, so moving a
 * session from upcoming to past is a cut-and-paste between the two arrays and
 * nothing else has to change.
 *
 * `allEvents` is the two arrays concatenated, and it is what the detail route
 * walks in `getStaticPaths()` — so every event in either list has a page, and
 * moving one between lists keeps its URL.
 *
 * WHY THIS IS A MODULE AND NOT INLINE IN EACH SECTION. `Upcoming.astro` renders
 * both the lead card and the rail from one array, so two hand-kept copies would
 * drift the moment an event is added and the lead card would advertise a
 * session the rail no longer lists. `events/[slug].astro` then needs the same
 * array at build time to emit one page per event — if a section kept its own
 * copy, a card could link to a slug that has no page, a 404 nothing in the
 * build would catch.
 *
 * This does NOT break the "props never reach Webflow" rule. That rule is about
 * values a *page* passes down, which the embed route never supplies. A module
 * import is resolved at build time, so the rendered embed HTML carries the real
 * content either way.
 *
 * `type` is the Type filter AND the badge drawn over the card image, so its two
 * values are fixed. `country` must match an option in `events/Filters.astro` —
 * the grid filters on an exact string match, so a value with no option is
 * unreachable and an option with no value gives an empty result.
 *
 * `image: ''` renders the Figma "Visual Placeholder" tint. Drop in a Webflow
 * asset URL to replace it — never a `data:` URI, that alone can blow the 50 KB
 * Embed budget.
 *
 * KEEP AN EYE ON THE LENGTH OF `pastEvents`. Every entry is ~1.6 KB of pasted
 * markup in `events/events.html`, and Webflow splits an Embed over ~49 KB into
 * two pastes forever. `summary`, `agenda` and the speaker bios below are NOT
 * part of that budget — the detail route renders one event at a time, so they
 * only ever cost the page they appear on.
 */
export interface EventItem {
  /**
   * URL segment under /events/. In Webflow these become the CMS collection
   * item slugs; keep them matching or the pasted listing links to nothing.
   */
  slug: string;
  title: string;
  /**
   * `Name, Role` per entry. First is the one the rail card names; the lead
   * card badges up to three. The name half is also the key into
   * `speakerDirectory` below, which is where the detail page gets the bio —
   * so spell it exactly the same in both places.
   */
  speakers: string[];
  /** Display form, e.g. 'July 12 2026'. */
  date: string;
  /** ISO form of `date`. Drives <time datetime> and the Sort by control. */
  datetime: string;
  /** Display form including timezone, e.g. '3:00 PM - IST'. */
  time: string;
  /** Shown against the map pin on the lead card, e.g. 'Malaysia'. */
  location: string;
  /** Drives the Type filter and the badge over the image. */
  type: 'Online' | 'In person';
  /** Must match an option in `sections/events/Filters.astro`. */
  country: string;
  image: string;
  /** Registration or recording link. */
  href: string;
  /** Adds the Flux Lime "Popular" chip on rail cards. */
  popular?: boolean;

  /* ---- detail page only, all optional ------------------------------------
   * The detail route drops the block entirely when the field is missing, so a
   * newly added event renders a correct — just shorter — page from day one.
   * Nothing on the listing reads any of these. */

  /** "About the Webinar" body copy. */
  summary?: string;
  /** "Things we will discuss" — one checked line each. */
  agenda?: string[];
}

/**
 * One bio per person, keyed by the name half of a `speakers` string.
 *
 * Keyed rather than inlined per event because the same five people run most of
 * these sessions, and a bio copied into eighteen entries is eighteen places to
 * miss when someone changes role. `resolveSpeakers` does the lookup; a name
 * with no entry still renders, just without a bio or a profile link.
 *
 * `image: ''` falls back to the initials avatar, the same empty state the blog
 * author card uses. Point it at a Webflow asset URL to replace it — never a
 * `data:` URI.
 */
export interface EventSpeaker {
  name: string;
  /** Taken from the `speakers` string, not from the directory — the same
   *  person can be billed differently on different sessions. */
  role: string;
  bio: string;
  image: string;
  /** LinkedIn or equivalent. An empty string hides the View Profile button. */
  profile: string;
}

export const speakerDirectory: Record<string, Pick<EventSpeaker, 'bio' | 'image' | 'profile'>> = {
  'Bo Lykkegaard': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b10feee74493f736e5b6cdf_photo-1.png',
    profile: '',
  },
  'Srivatsan Chari': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b10fc41acfd6e12ff06a978_photo-6.png',
    profile: 'https://in.linkedin.com/in/xrivatsan',
  },
  'Umang': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b1108032c9f2c15e7e928fc_Umang%20Goyal.png',
    profile: 'https://www.linkedin.com/in/umang-goyal-8679b175/',
  },
  'Shemeem CK': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b11084e7b6d73ad23527e1c_shemeem-ck.jpeg',
    profile: 'https://www.linkedin.com/in/shemeem-ck/',
  },
  'Mohammed Farhan K': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b11094d4913c4cc907d1b1a_mohammed%20farhan.png',
    profile: 'https://www.linkedin.com/in/md-farhan-/',
  },
  'Anjan Kalyani': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b110ab413183831eddcc01d_anjan-kalyani.png',
    profile: 'https://www.linkedin.com/in/anjankalyani/',
  },
  'Swaroop Repaka': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b110aba13183831eddcc186_swaroop-reneka.jpeg',
    profile: 'https://www.linkedin.com/in/swaroop-repaka-10747b10/',
  },
  'Sumit Kawariya': {
    bio: '',
    image: '',
    profile: 'https://www.linkedin.com/in/sumit-kawariya/',
  },
  'Archit Gupta': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b110d1d2ac0507862201728_Archit.jpg',
    profile: 'https://www.linkedin.com/in/architgupta/',
  },
  'Ayush Hinger': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b110cb82e6932d97a6938a9_ayush-hingar.png',
    profile: 'https://www.linkedin.com/in/ayushhinger/',
  },
  'Jean-Pierre Gardille': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b110da530a0af0a0b2a82f9_jean-pierre.png',
    profile: '',
  },
  'Michael Walther': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b1110832c6789c85707de6e_Michael%20Walther%20photo%20copy.png',
    profile: '',
  },
  'Raoul Koch': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b11102030a0af0a0b2b0247_photo-4.png',
    profile: '',
  },
  'Francesco Cropanese': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b1110e92c6789c85707f058_photo-17.png',
    profile: '',
  },
  'Surbhi Punshi': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b1111053a9e5fa4da3cbb32_photo-8.jpg',
    profile: '',
  },
  'Rohit Jain': {
    bio: '',
    image: '',
    profile: '',
  },
  'Taha Siddiqui': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b10fe79c9a955e4acda9590_photo-7.png',
    profile: '',
  },
  'Eoin': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b1112017bd96e58b50f2d2a_Eion%20Fitzgerald%20pboto%20copy.png',
    profile: '',
  },
  'Ghulam Sabir': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b1112083f6c6d85c614ea60_Ghulam%20Sabir%20photo%20copy.png',
    profile: '',
  },
  'Mike San Diego': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b1112288285397ee51847ce_photo-5.png',
    profile: '',
  },
  'Aditya Mittal': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b110eae1dc9e5ddb532700e_aditya-mittal.jpeg',
    profile: '',
  },
  'Fuad Shahin': {
    bio: '',
    image: 'https://cdn.prod.website-files.com/6ad75334f7474ec8bbf88113/6b111253fb07589e357a2366_photo-3.png',
    profile: '',
  },
  'CA Satish Jain': {
    bio: '',
    image: '',
    profile: '',
  },
  'David (DGFiP) + Jean Pierre Gardille': {
    bio: '',
    image: '',
    profile: '',
  },
};

export const upcomingEvents: EventItem[] = [
  {
    slug: 'idc-ai-x-finance-digital-transformation',
    title: 'IDC: AI x Finance - Digital Transformation',
    speakers: ['Bo Lykkegaard, Associate VP for Software Research Europe at IDC', 'Srivatsan Chari, ClearTax Co-founder'],
    date: 'December 8 2026',
    datetime: '2026-12-08',
    time: '11:00 AM - CET',
    location: 'Online',
    type: 'Online',
    country: 'Global',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17aed105a93c8453478005_Icon.png',
    href: 'https://www.cleartax.com/webinar/global/idc-cleartax-ai-in-finance-december',
    summary: 'Most finance AI pilots succeed. Scaling them is where enterprises get stuck. IDC data shows 76.4% of finance AI pilots are rated mostly or completely successful by finance decision-makers, yet only 47% of AI proofs of concept moved to production in the past 12 months, and the number one blocker to production is data quality or availability.\n\nData quality is the top reason AI proofs of concept fail to reach production. Risk, compliance and trust concerns come next: finance needs to trust what AI does before it goes live, and for now finance leaders want a person in the loop for agentic workflows. Many projects are also still too early for production, held back by business and technology maturity.\n\nFinance wants AI from the software it already uses. An IDC survey finds that finance leaders prefer AI agents delivered by their software providers rather than building their own. And e-invoicing gives that AI clean, compliant data: every e-invoice in a mandated country is structured, validated and compliant, so when your e-invoicing provider delivers the AI, the data foundation is already in place.\n\nFor CFOs, financial controllers, and heads of AP and tax at multi-entity enterprises. Free to attend. Can’t make it live? Register anyway and we’ll send the recording.',
    agenda: [
      'Where finance AI stands today: new IDC research on why finance AI pilots succeed but struggle to scale, what blocks production, and how finance leaders want AI delivered',
      'From e-invoices to AI: a customer story of how one enterprise built on its e-invoicing data to take finance AI from pilot to production',
      'Live Q&A with both speakers: bring your questions on data readiness, trust, human oversight and first use cases',
    ],
  },
  {
    slug: 'tax-innovation-summit-oman',
    title: 'Tax Innovation Summit Oman',
    speakers: ['Umang, Account Director'],
    date: 'December 9 2026',
    datetime: '2026-12-09',
    time: '9 AM - 3 PM',
    location: 'Grand Millennium Muscat',
    type: 'In person',
    country: 'Oman',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94bd19ae2bd2b3ad48f_creative-3.png',
    href: 'https://taxinnovationsummit.com/oman-register-now/',
    summary: 'Tax Innovation Summit OmanTax Innovation Summit Oman brings together tax leaders, finance executives, and industry specialists in the Sultanate to examine the future of digital tax compliance and Oman’s upcoming Fawtara e-invoicing mandate. As a Gold Sponsor, ClearTax participates in discussions exploring how organisations can prepare early, ensure technology readiness, and integrate compliant e-invoicing workflows into their existing ERP systems. The summit offers a focused forum to share practical strategies, discuss regulatory expectations, and collaborate on modernising tax operations. The programme includes expert presentations, panel discussions, technology showcases, and peer networking for leaders across the region.',
  },
  {
    slug: 'beyond-oman-roundtable-2',
    title: 'Beyond Oman Roundtable',
    speakers: ['Shemeem CK, Associate Director - Middle East Business'],
    date: 'December 10 2026',
    datetime: '2026-12-10',
    time: '10 AM - 1 PM',
    location: 'InterContinental Muscat by IHG',
    type: 'In person',
    country: 'Oman',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94be5d56365adf02769_creative-4.png',
    href: '',
    summary: 'Beyond Oman, organised by ClearTax, brings together 30 senior business leaders and industry experts in an exclusive roundtable format to examine the Sultanate’s evolving e-invoicing landscape and the upcoming Fawtara mandate. Taking place in Oman, this intimate session provides a collaborative forum for finance, tax, and technology decision-makers to exchange practical insights, discuss regulatory timelines, and share implementation strategies. Discussions focus on the critical pillars of a successful transition, including early preparation, selecting the right Accredited Service Provider (ASP), ensuring technology readiness, and achieving seamless ERP integration.',
  },
  {
    slug: 'taxcom-oman-3rd-edition-2027',
    title: 'TaxCom Oman 3rd edition 2027',
    speakers: ['Umang, Account Director'],
    date: 'January 11 2027',
    datetime: '2027-01-11',
    time: '10 AM - 1 PM',
    location: 'Mövenpick Hotel and Apartments Ghala Muscat',
    type: 'In person',
    country: 'Oman',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94bfa4de465d309a75a_creative-5.png',
    href: 'https://registrations.bconnectglobal.com/PXZi6xs4',
    summary: 'TaxCom Oman 3rd Edition 2027TaxCom Oman (3rd Edition) will bring together CFOs, tax directors, policymakers, and technology leaders in Muscat to examine the Sultanate’s rapidly evolving tax and digital compliance landscape. Taking place in January 2027 at the Mövenpick Hotel and Apartments Ghala Muscat, the summit will explore how organisations can navigate Corporate Tax, VAT, and Oman’s upcoming Fawtara e-invoicing mandate. As a Gold Sponsor, ClearTax will join industry practitioners to share practical frameworks for ERP integration, real-time compliance automation, and building a future-ready finance function. The programme will feature keynote sessions, practitioner-led panel discussions, regulatory briefings, and executive networking across Oman’s business ecosystem.',
  },
  {
    slug: 'cfo-and-finance-leader-s-summit-qatar-2027',
    title: 'CFO & Finance Leader’s Summit Qatar 2027',
    speakers: ['Shemeem CK, Associate Director - Middle East Business'],
    date: 'January 18 2027',
    datetime: '2027-01-18',
    time: '8 AM - 4:20 PM',
    location: 'Qatar',
    type: 'In person',
    country: 'Qatar',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94b19724f176d40a76a_creative-6.png',
    href: '',
    summary: 'CFO & Finance Leader’s Summit Qatar 2027 will bring together senior finance executives, tax leaders, and digital transformation specialists in Doha to examine Qatar’s upcoming e-invoicing rollout and broader tax modernization agenda. Hosted in 2027, the event will explore how organisations can prepare their systems, data, and workflows ahead of General Tax Authority (GTA) specifications and regulatory deadlines. As a Gold Sponsor, ClearTax will participate in discussions focused on ERP readiness, continuous transaction controls, and scalable tax technology. The summit will provide a collaborative forum featuring practitioner case studies, regulatory updates, panel discussions, and peer networking for finance and tax decision-makers across the region.',
  },
  {
    slug: 'private-finance-lunches-organised-by-dch-directivos',
    title: 'Private Finance Lunches organised by DCH Directivos',
    speakers: [],
    date: 'January 26 2027',
    datetime: '2027-01-26',
    time: '',
    location: 'Barcelona',
    type: 'In person',
    country: 'Spain',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
    summary: 'Private Finance Lunches, organised by DCH Directivos, will bring together senior finance leaders and CFOs in Spain in an exclusive executive roundtable format to examine key developments shaping financial leadership, digital transformation, and electronic invoicing. Taking place on 26 & 27 January 2027, this intimate gathering will explore how organisations across Spain can navigate evolving regulatory frameworks, leverage artificial intelligence, and modernise financial operations. In partnership with ClearTax, the session will provide a collaborative forum for finance decision-makers to exchange practical insights, discuss implementation strategies, and build peer connections in a focused executive setting.',
  },
  {
    slug: 'private-finance-lunches-organised-by-dch-directivos-2',
    title: 'Private Finance Lunches organised by DCH Directivos',
    speakers: [],
    date: 'January 27 2027',
    datetime: '2027-01-27',
    time: '',
    location: 'Madrid',
    type: 'In person',
    country: 'Spain',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
    summary: 'Private Finance Lunches, organised by DCH Directivos, will bring together senior finance leaders and CFOs in Spain in an exclusive executive roundtable format to examine key developments shaping financial leadership, digital transformation, and electronic invoicing. Taking place on 26 & 27 January 2027, this intimate gathering will explore how organisations across Spain can navigate evolving regulatory frameworks, leverage artificial intelligence, and modernise financial operations. In partnership with ClearTax, the session will provide a collaborative forum for finance decision-makers to exchange practical insights, discuss implementation strategies, and build peer connections in a focused executive setting.',
  },
  {
    slug: 'wff-malaysia-2027',
    title: 'WFF Malaysia 2027',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'January 28 2027',
    datetime: '2027-01-28',
    time: '8 AM - 6 PM',
    location: 'Federal Territory of Kuala Lumpur',
    type: 'In person',
    country: 'Malaysia',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94bf28ffcae1819fea3_creative-9.png',
    href: 'https://events.futureforums.com/world-finance-forum-kuala-lumpur',
    summary: 'World Finance Forum Kuala Lumpur 2027 will bring together over 150 CFOs, finance directors, and senior industry leaders in Kuala Lumpur, Malaysia, to examine the future of strategic finance, digital transformation, and operational resilience. Taking place on 28 January 2027, the forum will explore core themes shaping modern financial leadership, including AI and automation, strategic FP&A, workforce evolution, and navigating market volatility. As a Platinum Sponsor, ClearTax will join finance innovators across the region to share insights on automating compliance, modernising financial workflows, and building scalable, technology-driven finance operations. The programme will feature keynote sessions, executive panels, practical strategy discussions, and peer networking across Malaysia’s business ecosystem.',
  },
  {
    slug: 'cfo-and-finance-leader-s-summit-oman-2027',
    title: 'CFO & Finance Leader’s Summit Oman 2027',
    speakers: ['Umang, Account Director'],
    date: 'February 2 2027',
    datetime: '2027-02-02',
    time: '8 AM - 4:20 PM',
    location: 'Muscat',
    type: 'In person',
    country: 'Oman',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94aa62d1a6e06e57670_creative-1.png',
    href: 'https://events.fortinusevents.com/CFOFinanceLeadersSummitOman2027',
    summary: 'CFO & Finance Leader’s Summit Oman 2027 will bring together tax leaders, finance executives, and technology specialists in Oman to examine the Sultanate’s evolving digital tax landscape and the upcoming Fawtara e-invoicing mandate. Taking place on 2 February 2027, the summit will explore how organisations can prepare ahead of the phased April and October 2027 regulatory deadlines, ensure ERP readiness, and streamline compliant digital invoicing workflows. As a Gold Sponsor, ClearTax will join industry practitioners to share practical frameworks for selecting an Accredited Service Provider (ASP), automating tax compliance, and building a future-ready finance function. The programme will feature keynote sessions, regulatory briefings, panel discussions, and executive networking across Oman’s business ecosystem.',
  },
  {
    slug: 'taxtech-and-e-invoicing-summit-philippines-2027',
    title: 'Taxtech & E-Invoicing Summit Philippines 2027',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'February 18 2027',
    datetime: '2027-02-18',
    time: '8 AM - 4:20 PM',
    location: 'Manila',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94b062cffee12e5f311_creative-2.png',
    href: 'https://events.fortinusevents.com/TaxTechE-InvoicingSummitPhilippines2027ThirdEdition',
    summary: 'Tax and E-invoicing Summit PH 2027Tax and E-invoicing Summit PH 2027 will bring together CFOs, heads of tax, finance controllers, and IT leaders in Manila to examine the next phase of digital tax transformation and electronic invoicing in the Philippines. Taking place on 18 February 2027 at Sheraton Manila Bay, the summit will explore how organisations can strengthen ongoing compliance, optimise post-mandate e-invoicing operations, and manage complex ERP and system integrations. As a Gold Sponsor, ClearTax will participate in discussions focused on scalable tax technology, continuous reconciliation, and intelligent compliance automation. The event will provide a collaborative forum featuring expert keynotes, practitioner panel discussions, industry presentations, and peer networking across the Philippine enterprise landscape.',
  },
  {
    slug: 'taxcom-summit-and-awards-qatar-2027',
    title: 'Taxcom Summit & Awards Qatar 2027',
    speakers: ['Shemeem CK, Associate Director - Middle East Business'],
    date: 'March 24 2027',
    datetime: '2027-03-24',
    time: '10 AM - 1 PM',
    location: 'Doha',
    type: 'In person',
    country: 'Qatar',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94bd19ae2bd2b3ad48f_creative-3.png',
    href: 'https://taxcomsummit.com/qatar/',
    summary: 'TaxCom Summit & Awards Qatar 2027 will bring together over 200 CFOs, finance directors, heads of tax, and technology leaders in Qatar to examine the country’s evolving tax agenda and upcoming e-invoicing framework. Hosted in 2027, the summit will explore how organisations can prepare early for e-invoicing ahead of technical specifications, address ERP and data readiness gaps, and navigate General Tax Authority (GTA) compliance, transfer pricing, and Global Minimum Tax developments. As a Gold Sponsor, ClearTax will join practitioners across Qatar and the broader GCC to share practical insights on modernising tax operations and leveraging automation and AI in finance. The programme will feature practitioner-led discussions, regulatory updates, peer networking, and an awards ceremony recognising excellence in tax, finance transformation, and digital innovation.',
  },
  {
    slug: 'wff-singapore',
    title: 'WFF Singapore',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'April 8 2027',
    datetime: '2027-04-08',
    time: '8 AM - 5:30 PM',
    location: 'Singapore',
    type: 'In person',
    country: 'Singapore',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94be5d56365adf02769_creative-4.png',
    href: 'https://events.futureforums.com/world-finance-forum-singapore',
    summary: 'World Finance Forum Singapore 2027 will bring together CFOs, finance directors, treasury leaders, and senior industry specialists in Singapore to examine the future of strategic finance, digital transformation, and financial leadership. Taking place on 8 April 2027, the forum will explore how organisations can navigate evolving business landscapes, modernise financial workflows, and leverage emerging technologies across the APAC region. As a Platinum Sponsor, ClearTax will join finance innovators and decision-makers to share insights on automating tax compliance, streamlining digital invoicing, and building scalable, technology-driven finance operations. The programme will feature keynote sessions, expert panel discussions, practical strategy briefings, and executive networking across Singapore’s business ecosystem.',
  },
];

export const pastEvents: EventItem[] = [
  {
    slug: 'the-gate-summit-ph-2026',
    title: 'The GATE Summit PH 2026',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'December 1 2026',
    datetime: '2026-12-01',
    time: '9:30 AM - 5 PM',
    location: 'Solaire Resort Entertainment City',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94bfa4de465d309a75a_creative-5.png',
    href: '',
    summary: 'The GATE Summit PH 2026The GATE Summit PH 2026 brings together tax, finance, and technology leaders in the Philippines to examine the latest developments in digital tax transformation and enterprise compliance. As a Platinum Sponsor, ClearTax joins industry experts and decision-makers to explore how organisations can navigate evolving regulatory frameworks, streamline financial operations, and prepare for upcoming e-invoicing mandates. The summit provides a collaborative platform to share implementation insights, address operational challenges, and discuss scalable digital tax solutions. The programme features keynote sessions, regulatory updates, panel discussions, and executive networking across the Philippine business ecosystem.',
  },
  {
    slug: 'dirfcon-el-congreso-de-la-direccion-financiera-en-espana',
    title: 'DIRFCON: El Congreso de la Dirección Financiera en España',
    speakers: [],
    date: 'November 26 2026',
    datetime: '2026-11-26',
    time: '8:30 AM - 5:50 PM',
    location: 'North Convention Centre of IFEMA Madrid',
    type: 'In person',
    country: 'Spain',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
    summary: 'DIRFCON is Spain\'s annual Financial Management Congress, bringing together CFOs, finance directors and senior financial executives to discuss the economic, regulatory and technological developments shaping the finance function. Hosted at IFEMA Madrid\'s North Convention Centre, the congress offers a programme of high-level plenary sessions, specialist technical rooms and dedicated networking opportunities. Its format is designed to combine strategic perspectives from financial leaders with focused discussions on current industry trends. The official event information also highlights debate panels and round-table discussions, interviews with leading experts, and opportunities to build connections with peers and industry specialists. DIRFCON is organised around people, innovation and governance.',
  },
  {
    slug: 'deloitte-annual-tax-forum',
    title: 'Deloitte Annual Tax Forum',
    speakers: [],
    date: 'November 26 2026',
    datetime: '2026-11-26',
    time: '11 AM - 2 PM',
    location: 'Manila House Private Club Inc.',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
    summary: 'Deloitte Annual Tax Forum will bring together tax leaders, finance executives, and industry specialists in the Philippines to examine key developments shaping the country’s evolving tax and regulatory landscape. Taking place on 26 November 2026 in partnership with ClearTax, the forum will explore how organisations can navigate upcoming policy updates, strengthen compliance readiness, and modernise tax operations. Participants will gain practical insights into addressing operational challenges and leveraging digital transformation and e-invoicing to streamline tax workflows ahead of the year-end compliance deadlines. The programme will feature expert perspectives, regulatory updates, panel discussions, and peer networking for finance and tax professionals across the region.',
  },
  {
    slug: 'tax-tech-and-e-invoicing-summit-bahrain',
    title: 'Tax Tech and E-invoicing Summit Bahrain',
    speakers: ['Shemeem CK, Associate Director - Middle East Business'],
    date: 'November 25 2026',
    datetime: '2026-11-25',
    time: '8 AM - 4:20 PM',
    location: 'InterContinental Bahrain by IHG',
    type: 'In person',
    country: 'Bahrain',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94b7fac6272d3dd00da_creative-8.png',
    href: '',
    summary: 'The TaxTech & E-Invoicing Summit Bahrain is an event focused on the intersection of tax technology and electronic invoicing in Bahrain. The official Fortinus event page identifies the summit and its venue, the InterContinental Bahrain in Manama, but does not currently publish a detailed event overview or agenda in the accessible page content. The description here is therefore limited to the subject stated in the event title: the use of technology to support tax processes and the adoption of e-invoicing. Specific session topics, speakers, participating organisations and programme details should be confirmed from the organiser before being added as factual event features.',
  },
  {
    slug: 'cleartax-partner-day-2026',
    title: 'ClearTax Partner Day 2026',
    speakers: ['Anjan Kalyani, Country Head - India', 'Swaroop Repaka, VP of Products', 'Sumit Kawariya, Finance Controller'],
    date: 'November 19 2026',
    datetime: '2026-11-19',
    time: '11:00 AM - 5:00 PM',
    location: 'The LaLiT Ashok Bengaluru',
    type: 'In person',
    country: 'India',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94bf28ffcae1819fea3_creative-9.png',
    href: '',
    summary: 'ClearTax Partner Day 2026 is an invite-only, executive partner forum hosted by ClearTax in Bengaluru to align tax advisory firms, system integrators, and technology partners around AI-driven enterprise finance and tax compliance. Held on November 19, 2026, at The LaLiT Ashok, Bengaluru, the event served as the official launchpad for the ClearTax Together partner programme—an initiative built to modernize the "AI-native CFO office."',
  },
  {
    slug: 'tax-evolution-summit-tes-26',
    title: 'Tax Evolution Summit (TES\'26)',
    speakers: ['Archit Gupta, CEO & Co-founder', 'Ayush Hinger, Business Head - EU'],
    date: 'November 18 2026',
    datetime: '2026-11-18',
    time: '8 AM - 5:15 PM',
    location: 'IFEMA Madrid',
    type: 'In person',
    country: 'Spain',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94aa62d1a6e06e57670_creative-1.png',
    href: '',
    summary: 'Tax Evolution Summit 2026 (TES’26), powered by PwC, will take place on 18–19 November 2026 in Madrid, Spain. Under the theme “From Evolution to Revolution: Accelerating the Tax Function,” the summit will bring together senior tax leaders, businesses and technology providers to explore how organisations can transform their tax functions through technology, innovation and new operating models. Moving beyond traditional discussions about tax transformation, TES’26 will focus on reshaping the role of tax within modern organisations, helping leaders respond to changing regulatory requirements, improve compliance and unlock strategic value. Integrated with PwC’s Global Tax Symposium on 18 November, the event will also provide opportunities for cross-industry networking, knowledge sharing and practical insights into the future of tax management.',
  },
  {
    slug: 'peppol-conference-apac-2026',
    title: 'Peppol Conference APAC 2026',
    speakers: [],
    date: 'November 17 2026',
    datetime: '2026-11-17',
    time: '9:30 AM - 6 PM',
    location: 'Pan Pacific Orchard, Singapore',
    type: 'In person',
    country: 'Singapore',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
    summary: 'The Peppol Conference APAC 2026 brings together leaders from government, industry and the global digital trade ecosystem to examine developments in the Peppol network across the Asia-Pacific region. Over two days in Singapore, participants will explore how Peppol supports e-invoicing and cross-border digital trade while improving interoperability for businesses and public-sector organisations. The conference provides a forum to share implementation experience, discuss regulatory and policy developments, and collaborate on secure, standardised digital document exchange. The programme includes keynote presentations, regional market and policy updates, expert panel discussions, networking with the international Peppol community and an exhibitor area featuring Peppol-based solutions.',
  },
  {
    slug: 'dfcg-financium-2026',
    title: 'DFCG Financium 2026',
    speakers: ['Jean-Pierre Gardille, Head of Electronic Invoicing and Partnerships'],
    date: 'November 16 2026',
    datetime: '2026-11-16',
    time: '8:30 AM - 10:30 PM',
    location: 'Maison de la Chimie',
    type: 'In person',
    country: 'France',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94bd19ae2bd2b3ad48f_creative-3.png',
    href: '',
    summary: 'Financium is the DFCG\'s annual congress for finance leaders. Its 2026 edition, themed “Permacrisis: the CFO on the front line”, examines how finance leaders can make decisions, invest and transform organisations amid persistent geopolitical, economic, technological and climate uncertainty. The programme brings together executives, CFOs, experts, economists and innovators for plenary conferences, interactive workshops, awards, a themed lunch and networking. Discussions address corporate resilience and sovereignty, the strategic role of the CFO, finance transformation, performance management, cash and working-capital decisions, risk, artificial intelligence, data governance, technology and future finance skills. The event also considers sustainable performance and the contribution of finance leaders to decarbonisation.',
  },
  {
    slug: 'beyond-oman-roundtable',
    title: 'Beyond Oman Roundtable',
    speakers: ['Shemeem CK, Associate Director - Middle East Business'],
    date: 'November 16 2026',
    datetime: '2026-11-16',
    time: '10 AM - 1:30 PM',
    location: 'INTERCONTINENTAL MUSCAT - InterContinental Muscat by IHG',
    type: 'In person',
    country: 'Oman',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94be5d56365adf02769_creative-4.png',
    href: '',
    summary: 'Beyond Oman brings together business leaders and industry experts to examine the Sultanate’s evolving e-invoicing landscape and the upcoming Fawtara mandate. Hosted in Oman, the event explores how organisations can navigate regulatory requirements while streamlining digital tax compliance and financial operations. The session provides a collaborative forum to share practical insights, discuss implementation strategies, and prepare for standardized electronic invoicing. Discussions focus on the critical pillars of a successful transition, including early preparation, selecting the right Accredited Service Provider (ASP), ensuring technology readiness, and achieving seamless ERP integration.',
  },
  {
    slug: 'the-bigger-picture-e-invoicing-peppol-vida-and-ai',
    title: 'The bigger picture: E-Invoicing, Peppol, VIDA and AI',
    speakers: ['Michael Walther', 'Raoul Koch'],
    date: 'November 12 2026',
    datetime: '2026-11-12',
    time: '11:00 Uhr',
    location: 'Online',
    type: 'Online',
    country: 'Germany',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afc2df1f59a9755384d544b_GERMANY%20Thumbnail.png',
    href: 'https://go.cleartax.com/hubfs/Germany/Webinars/OND%202026/The%20bigger%20picture%20E-Invoicing%2cPeppol%2cVIDA%20and%20AI-webinar.mp4',
    summary: 'Europe’s e-invoicing mandates are evolving at different paces, and businesses need to prepare while keeping systems and processes aligned. Join Michael Walther (Architecture & Network Consultant, OpenPeppol; Co-Founder, The Invoicing Hub) and Raoul Koch (Country Director Germany, ClearTax) for a look at where Europe stands now, why more tax authorities and markets are turning to Peppol, and what ViDA means on the road to 2030.\n\nWe’ll cover how Peppol works in general and how it is used in Germany, what the five-corner model changes in the exchange of invoice data, the role of EN 16931 and structured invoice data, Germany’s implementation timeline (including the transition for larger businesses through 31 December 2026 and the next stage from 2027), and what businesses can learn from Belgium when preparing for complex mandates.\n\nWe’ll also look at what is practical with AI today, from flagging anomalies to spotting reconciliation gaps and prioritising tax risks. AI is only as useful as the quality and structure of the data it works with, and tax expertise is still needed to interpret exceptions and decide what action to take.',
    agenda: [
      'Welcome and the map: where Europe stands right now, with one direction and different timelines (5 mins, Raoul Koch)',
      'Peppol, one network, many mandates: why Peppol is being adopted across markets, how it works in Germany, and what the five-corner model changes (15 mins, Michael Walther)',
      'ViDA and the road to 2030: its direction and implementation approaches, and practical lessons from Germany and Belgium (15 mins, Michael Walther and Raoul Koch)',
      'From compliance data to AI: what finance teams can do with structured invoice data, why data quality matters, and where tax expertise remains essential (10 mins, Raoul Koch)',
      'Your questions, answered: open Q&A with both speakers (15 mins)',
    ],
  },
  {
    slug: 'sap-for-global-trade-and-tax-gtt-conference-2026',
    title: 'SAP for Global Trade and Tax (GTT) Conference 2026',
    speakers: [],
    date: 'November 12 2026',
    datetime: '2026-11-12',
    time: '08:30 AM - 5:30 PM',
    location: 'NH Malaga - Malaga',
    type: 'In person',
    country: 'Spain',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
    summary: 'The SAP for Global Trade and Tax Conference brings together professionals working across tax, trade and customs within the SAP ecosystem. Designed for SAP users, the event provides a forum to learn from customer experiences, exchange ideas with peers and explore practical approaches to business challenges. The 2026 programme focuses on the future of tax technology, customs automation, trade compliance and changing regulations, SAP tools for evolving trade requirements, and demonstrations of SAP tax and trade capabilities. It also addresses implementation strategies and best practices, including SAP GTS and preparation for S/4HANA. A new Decision Labs format offers small-group discussions where participants can compare experiences and work through real organisational challenges.',
  },
  {
    slug: 'taxtech-and-e-invoicing-summit-philippines-2026-2nd-edition',
    title: 'TaxTech & E-Invoicing Summit Philippines 2026 (2nd Edition)',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'November 5 2026',
    datetime: '2026-11-05',
    time: '8 AM - 5:20 PM',
    location: 'Sheraton Manila Bay',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94b245f343824aaca4f_creative-7.png',
    href: '',
    summary: 'The TaxTech & E-Invoicing Summit Philippines 2026 is a strategic forum focused on the changing landscape of digital taxation, mandatory e-invoicing and technology-enabled tax compliance. As authorities move towards real-time reporting and automated tax administration, the summit explores how organisations can develop integrated, technology-driven tax processes. Key areas include readiness for Bureau of Internal Revenue requirements, e-invoicing implementation, VAT modernisation, digital reporting, ERP and system integration, data accuracy and governance. The programme also examines how TaxTech, automation and data intelligence can improve finance operations, strengthen compliance and support corporate tax and cross-border requirements. Sessions include expert presentations and panel discussions.',
  },
  {
    slug: 'cleartax-x-pwc-philippines-roundtable',
    title: 'ClearTax x PwC Philippines Roundtable',
    speakers: [],
    date: 'November 4 2026',
    datetime: '2026-11-04',
    time: '9 AM - 1 PM',
    location: 'Grand Hyatt Manila',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
    summary: 'ClearTax, in collaboration with PwC Philippines, brings together business leaders and industry experts at Grand Hyatt Manila to examine the Philippines’ evolving e-invoicing landscape ahead of the 31 December 2026 compliance deadline. The session explores what organisations need to do now to prepare for the transition, combining regulatory insights on the government’s e-invoicing vision with practical guidance on technology, integration, scalability, and implementation readiness. Designed as an interactive forum for finance and tax leaders, the event examines the broader business impact of digital tax compliance. The programme features expert perspectives from PwC and ClearTax alongside a panel discussion covering gap assessments, CAS registration, PTI requirements, EAS onboarding, and the role of E-Invoicing Service Providers (ESPs).',
  },
  {
    slug: 'spain-s-crea-y-crece-e-invoicing-what-applies-to-you-what-doesn-t-what-to-do-first',
    title: 'Spain’s Crea y Crece E-Invoicing: What Applies to You, What Doesn’t, What to Do First',
    speakers: ['Francesco Cropanese, Account director-Spain', 'Surbhi Punshi, Assistant Director-Product'],
    date: 'November 3 2026',
    datetime: '2026-11-03',
    time: '11:00 AM - CEST',
    location: 'Online',
    type: 'Online',
    country: 'Spain',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b0010bd54e8a1b67df9e98d_spain-s-crea-y-crece-e-invoicing-what-applies-to-you-what-doesn-t-what-to-do-first.png',
    href: 'https://go.cleartax.com/hubfs/Spain/Webinars/Nov%203%2cSpain%20Crea%20y%20Crece%20E-Invoicing.mp4',
    summary: 'Spain’s Crea y Crece Law is bringing mandatory B2B electronic invoicing to businesses operating in Spain. But understanding what the mandate requires, whether it applies to your business, and how it fits alongside existing tax obligations can be challenging.\n\nJoin us for a live conversation with Francesco Cropanese, Account Director - Spain, and Surbhi Punshi, Associate Director - Product, ClearTax, where they’ll break down Spain’s factura electrónica requirements in simple terms, clarify common misconceptions, and outline the first steps businesses can take to prepare. We’ll also cover what applies to your business, what you can stop worrying about, and how to begin preparing without unnecessary complexity.\n\nWalk away with a clearer view of the Spain factura electrónica, insights into common misconceptions, how to minimise disruption to existing finance operations and protect the security of invoicing processes, a CFO-focused roadmap for painless compliance, and practical guidance on ERP and integration readiness.\n\nA 45-minute session, followed by live Q&A.',
    agenda: [
      'Why Spain is moving to B2B e-invoicing: what Crea y Crece aims to achieve, and why businesses should start with understanding the requirements, not buying software',
      'What applies, what doesn’t: which businesses and B2B transactions are in scope, how turnover affects timelines, how Crea y Crece differs from SII, and what to verify before concluding you are exempt or already compliant',
      'What changes in your invoicing process: structured e-invoices versus PDFs sent by email, delivery, acceptance and rejection statuses, payment-status reporting, and traceability across the invoice lifecycle',
      'What you should do first: establish whether and when the mandate applies, map invoicing processes and ERP dependencies, check invoice data quality and formats, and identify gaps in status handling, reporting, archiving and exception management',
      'How to prepare without unnecessary disruption: why compliance does not automatically mean replacing an ERP, why validation, monitoring and exception handling matter, and how to build a scalable approach instead of a one-off fix',
      'Live Q&A',
    ],
  },
  {
    slug: 'gst-3-0-the-next-cfo-agenda-for-indian-enterprises',
    title: 'GST 3.0: The Next CFO Agenda for Indian Enterprises',
    speakers: ['Rohit Jain, GST Expert, ClearTax'],
    date: 'October 28 2026',
    datetime: '2026-10-28',
    time: '11:00 AM',
    location: 'Online',
    type: 'Online',
    country: 'India',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b0010bdbd82eddaffc02cc6_gst-3-0-the-next-cfo-agenda-for-indian-enterprises.png',
    href: 'https://go.cleartax.com/hubfs/India/Webinars/OND%202026/28th-Oct-Virtual%20Event-India-GST-3.0.mp4',
    summary: 'Impact of the 57th GST Council Meeting on cash flow, business confidence and the future of finance. The 57th GST Council Meeting recommended changes to the law. For a CFO, the questions are more immediate. What could these proposals change in the cash forecast, the risk review and the way finance works?\n\nJoin CA Rohit Kumar Jain for a CFO-focused discussion. Explore what deserves attention now and what must wait for the final legal text.\n\nPicture the next review. Treasury asks whether refunds could arrive sooner. Tax has a list of credits that may become eligible. The reporting team is assessing return mismatches. Legal raises a notice spanning multiple financial years. These proposals are not yet new entitlements or obligations. But waiting for implementation can leave a CFO without a clear view of the potential implications for cash, controls and disputes. The useful question now is: what can we quantify and prepare without assuming the law has changed?\n\nLeave with a way to separate potential cash from cash you can forecast. See which controls you can improve now, and which rules are still being finalised. Identify disputes that need review without changing your position prematurely. This is not a walkthrough of every Council recommendation. It is a discussion about the decisions a CFO needs to make around them.\n\nDesigned for senior finance and tax stakeholders: CFOs and Finance Directors, Heads of Tax and Tax Directors, Heads of Finance Transformation, ERP and Finance Systems Leaders, and Indirect Tax Programme Owners.',
    agenda: [
      'Cash flow: which refund proposals could affect recovery, and what should stay out of the forecast for now?',
      'Credit: where is ITC difficult to trace, substantiate or assess against the proposed changes?',
      'Returns: can finance see the exceptions behind the numbers reported in GSTR-3B?',
      'E-invoicing: which specified purchase flows could bring new work into AP and finance systems?',
      'Disputes: how should proposed procedural relief and the multi-year notice validation clause inform your risk review?',
    ],
  },
  {
    slug: 'tax-tech-and-e-invoicing-summit-qatar',
    title: 'Tax Tech and E-invoicing Summit Qatar',
    speakers: ['Shemeem CK, Associate Director - Middle East Business'],
    date: 'October 28 2026',
    datetime: '2026-10-28',
    time: '8:30 AM - 3:30 PM',
    location: 'Park Hyatt Doha',
    type: 'In person',
    country: 'Qatar',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94b062cffee12e5f311_creative-2.png',
    href: '',
    summary: 'Tax Tech & E-invoicing Summit Qatar 2026 brought together senior tax leaders, finance executives, and IT decision-makers in Doha to examine Qatar’s evolving digital tax landscape and upcoming e-invoicing rollout. Hosted on 28 October 2026 at Park Hyatt Doha, the summit explored how organisations can align finance, tax, and IT teams ahead of General Tax Authority (GTA) requirements. As a Gold Sponsor, ClearTax joined industry practitioners to share insights on ERP integration, invoicing data readiness, automated validation, and building consistent digital compliance workflows across regional markets. The programme featured expert presentations, panel discussions, technology showcases, and executive networking across Qatar’s business ecosystem.',
  },
  {
    slug: 'e-rechnungsgipfel',
    title: 'e-rechnungsgipfel',
    speakers: [],
    date: 'October 26 2026',
    datetime: '2026-10-26',
    time: '08:00 AM - 8 PM',
    location: 'Germany',
    type: 'In person',
    country: 'Germany',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
  },
  {
    slug: 'cleartax-executive-roundtable-uae-2',
    title: 'ClearTax Executive Roundtable, UAE',
    speakers: ['Shemeem CK, Associate Director - Middle East Business'],
    date: 'October 22 2026',
    datetime: '2026-10-22',
    time: '10 AM - 1 PM',
    location: 'UAE',
    type: 'In person',
    country: 'UAE',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94be5d56365adf02769_creative-4.png',
    href: '',
  },
  {
    slug: 'uae-e-invoicing-your-asp-is-not-your-go-live-plan',
    title: 'UAE E-Invoicing:Your ASP is not your Go-live Plan',
    speakers: ['Taha Siddiqui, Senior E-Invoicing Consultant'],
    date: 'October 21 2026',
    datetime: '2026-10-21',
    time: '11:00:00 AM GST',
    location: 'Online',
    type: 'Online',
    country: 'UAE',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b0010bdadca47bb17e99f34_uae-e-invoicing-your-asp-is-not-your-go-live-plan.png',
    href: 'https://go.cleartax.com/hubfs/UAE/Webinars/OND%202026/Oct%2021st%20Webinar-%20UAE.mp4',
    popular: true,
    summary: 'The CFO’s January 2027 reality check. Selecting an ASP is a milestone. Knowing what’s actually ready for January is a different question.\n\nPicture the 30 October steering-committee meeting. The ASP decision is made, but no one can say which invoice flows have been mapped, when end-to-end testing will begin, or who is responsible for unresolved issues.\n\nWhether your business is still finalising its ASP choice or has already appointed one, join Taha Siddiqui, Senior E-invoicing Consultant at ClearTax Middle East, for a CFO-focused look at what your go-live plan needs to show. We’ll look at the scope, data, integration, testing and ownership questions behind an “on track” update, so you can ask for evidence, not just reassurance, and leave with the right questions to take into your next steering-committee meeting.\n\nDesigned for senior finance and tax stakeholders in GCC: CFOs and Finance Directors, Heads of Tax and Tax Directors, Heads of Finance Transformation, ERP and Finance Systems Leaders, and E-invoicing and Indirect Tax Programme Owners.',
    agenda: [
      'ASP selected or nearly selected: what does your January plan actually tell you?',
      'Which invoice flows might be missing from the ERP plan everyone has reviewed?',
      '“Integration underway” versus an invoice journey that’s been tested end to end',
      'Who takes ownership when an invoice doesn’t move as expected?',
      'What should a CFO see before signing off on a green go-live status?',
    ],
  },
  {
    slug: 'taxcom-summit-and-awards-philippines',
    title: 'Taxcom Summit & Awards, Philippines',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'October 15 2026',
    datetime: '2026-10-15',
    time: '9 AM - 1 PM',
    location: 'Philippines',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94b19724f176d40a76a_creative-6.png',
    href: '',
  },
  {
    slug: 'cleartax-executive-roundtable-philippines',
    title: 'ClearTax Executive Roundtable, Philippines',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'October 14 2026',
    datetime: '2026-10-14',
    time: '10 AM - 1 PM',
    location: 'Philippines',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94b245f343824aaca4f_creative-7.png',
    href: '',
  },
  {
    slug: 'taxcom-summit-and-awards-oman',
    title: 'Taxcom Summit & Awards, Oman',
    speakers: [],
    date: 'October 7 2026',
    datetime: '2026-10-07',
    time: '10 AM - 1 PM',
    location: 'Oman',
    type: 'In person',
    country: 'Oman',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
  },
  {
    slug: 'at-the-leader-s-table-beyond-e-invoicing-building-the-ai-foundation-for-finance',
    title: 'At the Leader’s Table Beyond e-Invoicing: Building the AI Foundation for Finance',
    speakers: ['Eoin, Head of Tax Technology - MENA, Keeyns', 'Ghulam Sabir, Group CFO – EMEA, SB Group International', 'Mike San Diego, Senior Vice President & CFO, EON Group'],
    date: 'September 29 2026',
    datetime: '2026-09-29',
    time: '12:30 PM - IST',
    location: 'Online',
    type: 'Online',
    country: 'Global',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b0010bce28cbf828d1f0ca1_at-the-leader-s-table-beyond-e-invoicing-building-the-ai-foundation-for-finance.png',
    href: 'https://go.cleartax.com/hubfs/Global%20e-Invoicing/Webinars/JAS%202026/29th%20Sept%20Webinar%20-%20Global%20-%20Beyond%20e-Invoicing%20Building%20the%20AI%20Foundation.mp4',
    summary: 'Global e-invoicing is more than a series of local mandates. For multinational enterprises, it is an opportunity to build connected data, systems, and governance that can scale across markets, and prepare finance for an AI-driven future.\n\nJoin a live global conversation with senior finance and tax leaders from MENA, EMEA, and the Philippines: Eoin Fitzgerald, Head of Tax Technology, Keeyns (MENA); Ghulam Sabir, Group CFO, SBG International (EMEA); and Mike San Diego, SVP & CFO, EON Group (Philippines). Hosted by Mohammed Farhan, Business Head – Southeast Asia & KSA, ClearTax.',
    agenda: [
      'Lessons from mature and emerging e-invoicing markets',
      'Repeatable rollout approaches, ERP integration, and data governance',
      'Where automation and interoperability can reduce risk',
      'The leadership agenda for AI-ready finance',
    ],
  },
  {
    slug: 'gate-summit-muscat-2026',
    title: 'GATE Summit Muscat 2026',
    speakers: [],
    date: 'September 24 2026',
    datetime: '2026-09-24',
    time: '9 AM - 1 PM',
    location: 'Oman',
    type: 'In person',
    country: 'Oman',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
  },
  {
    slug: 'cleartax-executive-roundtable-uae',
    title: 'ClearTax Executive Roundtable, UAE',
    speakers: ['Aditya Mittal, VP of Sales', 'Shemeem CK, Associate Director - Middle East Business'],
    date: 'September 23 2026',
    datetime: '2026-09-23',
    time: '10 AM - 1 PM',
    location: 'UAE',
    type: 'In person',
    country: 'UAE',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94b062cffee12e5f311_creative-2.png',
    href: '',
  },
  {
    slug: 'beyond-malaysia-reconciliation-roundtable',
    title: 'Beyond Malaysia: Reconciliation Roundtable',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'September 23 2026',
    datetime: '2026-09-23',
    time: '9:30 AM - 1:30 PM',
    location: 'Malaysia',
    type: 'In person',
    country: 'Malaysia',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94bd19ae2bd2b3ad48f_creative-3.png',
    href: '',
  },
  {
    slug: '1st-philippines-cfo-summit-2026',
    title: '1st Philippines CFO Summit 2026',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'September 18 2026',
    datetime: '2026-09-18',
    time: '8:30 AM - 2:30 PM',
    location: 'Philippines',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94be5d56365adf02769_creative-4.png',
    href: '',
  },
  {
    slug: 'tax-tech-and-e-invoicing-summit-philippines-2026',
    title: 'Tax Tech & E-Invoicing Summit Philippines 2026',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'September 15 2026',
    datetime: '2026-09-15',
    time: '8:30 AM - 4 PM',
    location: 'Philippines',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94bfa4de465d309a75a_creative-5.png',
    href: '',
    summary: 'Tax Tech & E-Invoicing Summit Philippines 2026 brings together CFOs, heads of tax, finance controllers, and IT leaders in Manila to examine the next phase of digital tax transformation and electronic invoicing in the Philippines. The summit explores how organisations can align with Bureau of Internal Revenue (BIR) mandates, optimise e-invoicing operations, and manage complex ERP integrations. Participating alongside industry experts, ClearTax contributes insights on scalable tax technology, continuous reconciliation, and intelligent compliance automation through keynotes, panels, and peer networking.',
  },
  {
    slug: 'deloitte-event-manila',
    title: 'Deloitte Event Manila',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'September 15 2026',
    datetime: '2026-09-15',
    time: '10 AM - 12 PM',
    location: 'Philippines',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94b19724f176d40a76a_creative-6.png',
    href: '',
  },
  {
    slug: 'beyond-compliance-navigating-the-next-wave-of-tax-transformation-in-the-gcc',
    title: 'Beyond Compliance:Navigating the Next Wave of Tax Transformation in the GCC',
    speakers: ['Fuad Shahin, Head of Tax – MENA at DHL'],
    date: 'September 9 2026',
    datetime: '2026-09-09',
    time: '12:30 PM - IST',
    location: 'Online',
    type: 'Online',
    country: 'UAE',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b0010bde174bcea7fdee068_beyond-compliance-navigating-the-next-wave-of-tax-transformation-in-the-gcc.png',
    href: 'https://go.cleartax.com/hubfs/UAE/Webinars/9th%20Sept%20-%20UAE%20-%20Navigating%20the%20Next%20Wave%20of%20Tax%20Transformaiton%20in%20GCC.mp4',
  },
  {
    slug: 'readinss-illusion-a-live-cfo-benchmarking-workshop',
    title: 'Readinss illusion: A Live CFO Benchmarking Workshop',
    speakers: ['CA Satish Jain, Vice President,Head-Finace Technology'],
    date: 'September 9 2026',
    datetime: '2026-09-09',
    time: '4:00 PM - IST',
    location: 'Online',
    type: 'Online',
    country: 'India',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b0010bd015a3e2d605decd9_readinss-illusion-a-live-cfo-benchmarking-workshop.png',
    href: 'https://go.cleartax.com/hubfs/India/Webinars/JAS%202026/9th%20Sept%20Webinar%20-%20India%20-%20A%20Live%20CFO%20Benchmarking%20Workshop.mp4',
    summary: 'See where your taxes actually stand. Most Indian enterprise CFOs believe their tax compliance is under control. The data from 500 companies and 12 crore+ tax transactions tells a different story.\n\nThis isn’t a webinar where someone presents slides. It’s a live benchmarking session where you vote first, and the industry data lands after. Five questions. Five live reveals. By the end, you’ll know exactly where your enterprise stands against the national benchmark. A CFO guest translates every gap into the one language that matters: what it’s costing your bottom line.\n\nNo sensitive data required. No company disclosures. Just a 45-minute mirror held up to your assumptions, and a clear picture of how far your compliance posture sits from best-in-class. Walk away with the State of Tax Assurance Report 2026 and your readiness diagnostic.',
    agenda: [
      'Does your compliance confidence match your actual visibility?',
      'Where does your ITC recovery rate really stand?',
      'What is a GST notice actually costing your business?',
      'Are you exposed to the fastest-growing compliance liability in GST?',
      'How quickly can your team respond when a notice lands?',
    ],
  },
  {
    slug: 'beyond-saudi-arabia-roundtable',
    title: 'Beyond Saudi Arabia Roundtable',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'September 9 2026',
    datetime: '2026-09-09',
    time: '10 AM - 1 PM',
    location: 'Saudi Arabia',
    type: 'In person',
    country: 'Saudi Arabia',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94bf28ffcae1819fea3_creative-9.png',
    href: '',
    summary: 'Beyond Saudi Arabia, organised by ClearTax, brings together senior finance, tax, and IT leaders in an exclusive roundtable format to examine the Kingdom’s evolving ZATCA e-invoicing landscape and Phase 2 integration waves. Hosted in Saudi Arabia, this curated gathering provides a collaborative forum for decision-makers to exchange practical insights on real-time clearance, ERP connectivity, and compliance governance. Discussions focus on overcoming technical bottlenecks, maintaining audit readiness, and scaling automated tax operations across the Kingdom.',
  },
  {
    slug: 'cleartax-x-pingala-roundtable',
    title: 'ClearTax x Pingala Roundtable',
    speakers: ['Shemeem CK, Associate Director - Middle East Business'],
    date: 'September 3 2026',
    datetime: '2026-09-03',
    time: '10 AM - 1 PM',
    location: 'UAE',
    type: 'In person',
    country: 'UAE',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94aa62d1a6e06e57670_creative-1.png',
    href: '',
    summary: 'ClearTax x Pingala Executive Roundtable brings together finance executives, tax leaders, and Microsoft Dynamics specialists in an exclusive roundtable format to examine seamless digital tax and e-invoicing integration within ERP ecosystems. Co-hosted by ClearTax and Pingala, the session explores how organisations leveraging Microsoft Dynamics can automate statutory reporting, ensure compliance with regional e-invoicing mandates, and reduce manual reconciliation overhead. Participants engage in practical discussions around system readiness, implementation architecture, and scalable tax automation.',
  },
  {
    slug: 'france-e-invoicing-the-dgfip-s-view-from-day-one-and-the-road-to-vida-2030',
    title: 'France e-invoicing: The DGFiP\'s view from day one, and the road to ViDA 2030',
    speakers: ['David (DGFiP) + Jean Pierre Gardille, E-Invoicing Expert,Eastern region'],
    date: 'August 27 2026',
    datetime: '2026-08-27',
    time: '2:30 PM - IST',
    location: 'Online',
    type: 'Online',
    country: 'France',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b0010bd927a36fc472924c0_france-e-invoicing-the-dgfip-s-view-from-day-one-and-the-road-to-vida-2030.png',
    href: 'https://go.cleartax.com/hubfs/France/Webinar/JAS%202026/27th%20August%20Webinar-%20France%20e-invoicing%20The%20DGFiPs%20view%20from%20day%20one%2c%20and%20the%20road%20to%20ViDA%202030.mp4',
  },
  {
    slug: '5th-middle-east-cfo-vision-and-innovation-summit-and-awards-2026',
    title: '5th Middle East CFO Vision & Innovation Summit & Awards 2026',
    speakers: [],
    date: 'August 26 2026',
    datetime: '2026-08-26',
    time: '9 AM - 2 PM',
    location: 'Saudi Arabia',
    type: 'In person',
    country: 'Saudi Arabia',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
    summary: '5th Middle East CFO Vision & Innovation Summit & Awards 2026 brings together CFOs, finance directors, and senior financial strategists from across the GCC to examine the evolving role of finance leadership in an era of rapid digital and regulatory change. As a participating partner, ClearTax joins regional finance leaders to explore how automation, AI, and digital tax compliance solutions are transforming enterprise finance functions. The programme features keynote presentations, executive panel discussions, peer networking, and an awards ceremony recognising excellence in financial leadership across the Middle East.',
  },
  {
    slug: 'deloitte-event',
    title: 'Deloitte Event',
    speakers: [],
    date: 'August 20 2026',
    datetime: '2026-08-20',
    time: '10 AM - 12 PM',
    location: 'Philippines',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
    summary: 'Deloitte Tax & Digital Transformation Forum brings together senior tax directors, CFOs, and finance transformation leaders to examine emerging regulatory shifts and the digitalisation of tax compliance. Featuring insights from ClearTax alongside advisory specialists, the session explores how enterprises can prepare for real-time tax reporting, align ERP architectures with statutory mandates, and implement automated compliance frameworks. The forum provides a focused environment for practical knowledge exchange, regulatory updates, and peer networking.',
  },
  {
    slug: 'eccp-event',
    title: 'ECCP Event',
    speakers: [],
    date: 'August 13 2026',
    datetime: '2026-08-13',
    time: '9 AM - 2 PM',
    location: 'Philippines',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6b17c6108a40f3338da47da7_tbd-1.png',
    href: '',
    summary: 'ECCP Event (European Chamber of Commerce of the Philippines)ECCP Executive Forum brings together European and Philippine business leaders, finance executives, and policy specialists to examine key regulatory, economic, and digital transformation developments shaping enterprise operations in the Philippines. In collaboration with ClearTax, the session explores how organisations can navigate evolving tax compliance mandates, modernise invoicing workflows, and leverage technology to strengthen operational resilience. The programme features expert briefings, interactive discussions, and high-level networking across the international business community.',
  },
  {
    slug: 'beyond-philippines',
    title: 'Beyond Philippines',
    speakers: ['Mohammed Farhan K, Business Head - SEA & KSA'],
    date: 'August 12 2026',
    datetime: '2026-08-12',
    time: '8:30 AM - 1:30 PM',
    location: 'Philippines',
    type: 'In person',
    country: 'Philippines',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94b19724f176d40a76a_creative-6.png',
    href: '',
    summary: 'Beyond Philippines, organised by ClearTax, brings together senior business leaders, CFOs, and tax specialists in an exclusive roundtable format to examine the Philippines’ evolving digital tax landscape and electronic invoicing requirements. Hosted in Manila, this intimate session provides a collaborative forum for finance and technology decision-makers to exchange practical insights, discuss Bureau of Internal Revenue (BIR) compliance timelines, and share implementation strategies. Discussions focus on ERP integration, continuous transaction controls, and building scalable digital tax operations.',
  },
  {
    slug: '3rd-siam-automotive-taxation-conference',
    title: '3rd SIAM Automotive Taxation Conference',
    speakers: ['Srivatsan Chari, Co-Founder'],
    date: 'August 6 2026',
    datetime: '2026-08-06',
    time: '9:30 AM - 5:00 PM',
    location: 'India',
    type: 'In person',
    country: 'India',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94b245f343824aaca4f_creative-7.png',
    href: '',
    summary: '3rd SIAM Automotive Taxation Conference, themed "Bharat AutoTax: Steering Policy," brought together senior tax leaders, CFOs, policymakers, and industry experts in New Delhi to examine how emerging global and domestic tax trends are shaping the future of India’s automotive sector. Hosted at Hotel Shangri-La Eros, the conference explored how organisations can align tax frameworks with electric mobility, software-defined vehicles, and evolving global supply chains. The sessions provided a collaborative platform to discuss AI-driven tax administration, GST 2.0, Pillar Two taxation, transfer pricing, TDS reforms, and cooperative dispute resolution. The programme featured keynote addresses, practitioner-led panel discussions, regulatory dialogues, and executive networking across India’s automotive ecosystem.',
  },
  {
    slug: 'cleartax-x-accely-roundtable',
    title: 'ClearTax x Accely Roundtable',
    speakers: ['Shemeem CK, Associate Director - Middle East Business'],
    date: 'August 5 2026',
    datetime: '2026-08-05',
    time: '11 AM - 1 PM',
    location: 'UAE',
    type: 'In person',
    country: 'UAE',
    image: 'https://cdn.prod.website-files.com/69fda2cd307dcc6cf810e935/6afed94b7fac6272d3dd00da_creative-8.png',
    href: '',
    summary: 'ClearTax x Accely Executive Roundtable brings together finance, tax, and SAP technology leaders in an exclusive roundtable format to examine the intersection of enterprise ERP systems and digital tax compliance. Co-hosted by ClearTax and Accely, this focused session explores how organisations running SAP can streamline e-invoicing integration, automate tax reporting, and ensure seamless regulatory readiness across jurisdictions. The discussion provides a peer-driven forum to address technical challenges, share implementation best practices, and optimise end-to-end finance workflows.',
  },
];

/**
 * Both lists, upcoming first. The detail route walks this in
 * `getStaticPaths()`, so an event in either array has a page and moving one
 * between them keeps its URL.
 */
export const allEvents: EventItem[] = [...upcomingEvents, ...pastEvents];

/** The detail URL for an event. One place, so a route rename is one edit. */
export function eventPath(slug: string): string {
  return `/events/${slug}`;
}

/** True when the event is still to come — drives the Upcoming / Past badge. */
export function isUpcoming(event: EventItem): boolean {
  return upcomingEvents.indexOf(event) !== -1;
}

/**
 * Turn the `Name, Role` strings on an event into speaker cards, pulling the
 * bio from `speakerDirectory`.
 *
 * Split on the FIRST comma only — roles contain commas ("Tax Expert, Clear")
 * far more often than names do, and `split(',')[1]` would silently truncate
 * them. A name with no directory entry still yields a card, just without a bio
 * or a profile link, so adding a guest speaker to an event is a one-line edit
 * and never a broken page.
 */
export function resolveSpeakers(event: EventItem): EventSpeaker[] {
  return event.speakers.map((entry) => {
    const comma = entry.indexOf(',');
    const name = (comma === -1 ? entry : entry.slice(0, comma)).trim();
    const role = comma === -1 ? '' : entry.slice(comma + 1).trim();
    const known = speakerDirectory[name];
    return {
      name,
      role,
      bio: known ? known.bio : '',
      image: known ? known.image : '',
      profile: known ? known.profile : '',
    };
  });
}
