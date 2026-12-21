/**
 * Helpers for generating the per-page Tailwind entry files at
 * src/styles/.build/<name>.css from each page's _shared imports.
 *
 * Shared between scripts/build-css.mjs (build-time generation + Tailwind
 * compile) and astro.config.mjs (Vite dev plugin that regenerates entries
 * when a page's frontmatter changes).
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

/**
 * Per-page Tailwind targets. Each entry produces public/css/<name>.css and
 * gets its `_shared` @sources auto-injected from the page's frontmatter.
 */
export const PAGE_TARGETS = [
  { name: 'brand-test', input: 'src/styles/brand-test.css', page: 'src/pages/brand-test.astro' },
  { name: 'v1-uae', input: 'src/styles/v1-uae.css', page: 'src/pages/v1-uae.astro' },
  { name: 'v1-uaev2', input: 'src/styles/v1-uaev2.css', page: 'src/pages/v1-uaev2.astro' },
  { name: 'v1-oman-e-invoicing', input: 'src/styles/v1-oman-e-invoicing.css', page: 'src/pages/v1-oman-e-invoicing.astro' },
  { name: 'v1-global-mandate', input: 'src/styles/v1-global-mandate.css', page: 'src/pages/v1-global-mandate.astro' },
  { name: 'v1-global-mandate-v2', input: 'src/styles/v1-global-mandate-v2.css', page: 'src/pages/v1-global-mandate-v2.astro' },
  { name: 'v1-scale-and-security', input: 'src/styles/v1-scale-and-security.css', page: 'src/pages/v1-scale-and-security.astro' },
  { name: 'v1-erp-connectivity', input: 'src/styles/v1-erp-connectivity.css', page: 'src/pages/v1-erp-connectivity.astro' },
  { name: 'v1-clear-compliance-cloud', input: 'src/styles/v1-clear-compliance-cloud.css', page: 'src/pages/v1-clear-compliance-cloud.astro' },
  { name: 'v1-recon-ai-agent', input: 'src/styles/v1-recon-ai-agent.css', page: 'src/pages/v1-recon-ai-agent.astro' },
  { name: 'v1-germany-product', input: 'src/styles/v1-germany-product.css', page: 'src/pages/v1-germany-product.astro' },
  { name: 'test', input: 'src/styles/test.css', page: 'src/pages/test.astro' },
  { name: 'v1-france-product', input: 'src/styles/v1-france-product.css', page: 'src/pages/v1-france-product.astro' },
  { name: 'v1-philippines-product', input: 'src/styles/v1-philippines-product.css', page: 'src/pages/v1-philippines-product.astro' },
  { name: 'v1-oman-product', input: 'src/styles/v1-oman-product.css', page: 'src/pages/v1-oman-product.astro' },
  { name: 'v1-spain-product', input: 'src/styles/v1-spain-product.css', page: 'src/pages/v1-spain-product.astro' },
  { name: 'v1-blog', input: 'src/styles/v1-blog.css', page: 'src/pages/v1-blog.astro' },
  { name: 'v1-global-invoicing-delivery', input: 'src/styles/v1-global-invoicing-delivery.css', page: 'src/pages/v1-global-invoicing-delivery.astro' },
  { name: 'global-invoicing', input: 'src/styles/global-invoicing.css', page: 'src/pages/global-invoicing.astro' },
  { name: 'lp-global-invoicing', input: 'src/styles/lp-global-invoicing.css', page: 'src/pages/lp/global-invoicing.astro' },
  { name: 'blog-listing', input: 'src/styles/blog-listing.css', page: 'src/pages/blog-listing.astro' },
  // Detail route. It uses no utilities beyond `container` — the design is
  // element selectors in blog-detail.css so a Webflow Rich Text body styles
  // itself — but it still goes through the pipeline so the paste-ready bundle
  // lands in public/css/ like every other page.
  { name: 'blog-detail', input: 'src/styles/blog-detail.css', page: 'src/pages/blog-listing/[slug].astro' },
  { name: 'v1-resources-overview', input: 'src/styles/v1-resources-overview.css', page: 'src/pages/v1-resources-overview.astro' },
  { name: 'v1-home-page', input: 'src/styles/v1-home-page.css', page: 'src/pages/v1-home-page.astro' },
  { name: 'v1-global-invoicing-wip', input: 'src/styles/v1-global-invoicing-wip.css', page: 'src/pages/v1-global-invoicing-wip.astro' },
  { name: 'delivery-page', input: 'src/styles/delivery-page.css', page: 'src/pages/delivery-page.astro' },
  { name: 'global-homepage', input: 'src/styles/global-homepage.css', page: 'src/pages/global-homepage.astro' },
  { name: 'global-homepage-v2', input: 'src/styles/global-homepage-v2.css', page: 'src/pages/global-homepage-v2.astro' },
  { name: 'india-homepage', input: 'src/styles/india-homepage.css', page: 'src/pages/india-homepage.astro' },
  { name: 'integration-page', input: 'src/styles/integration-page.css', page: 'src/pages/integration-page.astro' },
  { name: 'france-regional', input: 'src/styles/france-regional.css', page: 'src/pages/france-regional.astro' },
  { name: 'france-regional-fr', input: 'src/styles/france-regional-fr.css', page: 'src/pages/france-regional-fr.astro' },
  { name: 'france-product', input: 'src/styles/france-product.css', page: 'src/pages/france-product.astro' },
  { name: 'contact-us', input: 'src/styles/contact-us.css', page: 'src/pages/contact-us.astro' },
  { name: 'scale-and-security-page', input: 'src/styles/scale-and-security-page.css', page: 'src/pages/scale-and-security-page.astro' },
  { name: 'career-page', input: 'src/styles/career-page.css', page: 'src/pages/career-page.astro' },
  { name: 'direct-tax-page', input: 'src/styles/direct-tax-page.css', page: 'src/pages/direct-tax-page.astro' },
  { name: 'about-us', input: 'src/styles/about-us.css', page: 'src/pages/about-us.astro' },
  { name: 'indirect-tax-page', input: 'src/styles/indirect-tax-page.css', page: 'src/pages/indirect-tax-page.astro' },
  { name: 'press', input: 'src/styles/press.css', page: 'src/pages/press.astro' },
  { name: 'partner-program-page', input: 'src/styles/partner-program-page.css', page: 'src/pages/partner-program-page.astro' },
  { name: 'events', input: 'src/styles/events.css', page: 'src/pages/events.astro' },
  // Detail route, the events twin of `blog-detail` above. It uses no utilities
  // beyond `container` — the design is element selectors in event-detail.css
  // so a Webflow Rich Text description styles itself — but it still goes
  // through the pipeline so the paste-ready bundle lands in public/css/ like
  // every other page.
  { name: 'event-detail', input: 'src/styles/event-detail.css', page: 'src/pages/events/[slug].astro' },
  // No detail route — Knowledge Hub cards link straight to their own `href`,
  // there is no `knowledge-hub/[slug].astro`.
  { name: 'knowledge-hub', input: 'src/styles/knowledge-hub.css', page: 'src/pages/knowledge-hub.astro' },
  { name: 'trust-centre', input: 'src/styles/trust-centre.css', page: 'src/pages/trust-centre.astro' },
  { name: 'trust-centre-v2', input: 'src/styles/trust-centre-v2.css', page: 'src/pages/trust-centre-v2.astro' },
  { name: 'legal', input: 'src/styles/legal.css', page: 'src/pages/legal.astro' },
  { name: 'privacy-policy', input: 'src/styles/privacy-policy.css', page: 'src/pages/privacy-policy.astro' },
  { name: 'board-governance', input: 'src/styles/board-governance.css', page: 'src/pages/board-governance.astro' },
  { name: 'experience-centre', input: 'src/styles/experience-centre.css', page: 'src/pages/experience-centre.astro' },
  { name: 'podcast', input: 'src/styles/podcast.css', page: 'src/pages/podcast.astro' },
  { name: 'uae-regional', input: 'src/styles/uae-regional.css', page: 'src/pages/uae-regional.astro' },
  { name: 'oman-regional', input: 'src/styles/oman-regional.css', page: 'src/pages/oman-regional.astro' },
  { name: 'bahrain-regional', input: 'src/styles/bahrain-regional.css', page: 'src/pages/bahrain-regional.astro' },
  { name: 'slovakia-regional', input: 'src/styles/slovakia-regional.css', page: 'src/pages/slovakia-regional.astro' },
  { name: 'belgium-regional', input: 'src/styles/belgium-regional.css', page: 'src/pages/belgium-regional.astro' },
  { name: 'ksa-regional', input: 'src/styles/ksa-regional.css', page: 'src/pages/ksa-regional.astro' },
  { name: 'australia-regional', input: 'src/styles/australia-regional.css', page: 'src/pages/australia-regional.astro' },
  { name: 'spain-product', input: 'src/styles/spain-product.css', page: 'src/pages/spain-product.astro' },
  { name: 'spain-regional', input: 'src/styles/spain-regional.css', page: 'src/pages/spain-regional.astro' },
  { name: 'ireland-regional', input: 'src/styles/ireland-regional.css', page: 'src/pages/ireland-regional.astro' },
  { name: 'global-mandate-tracker', input: 'src/styles/global-mandate-tracker.css', page: 'src/pages/global-mandate-tracker.astro' },
  { name: 'netherlands-regional', input: 'src/styles/netherlands-regional.css', page: 'src/pages/netherlands-regional.astro' },
  { name: 'norway-regional', input: 'src/styles/norway-regional.css', page: 'src/pages/norway-regional.astro' },
  { name: 'retail-consumer', input: 'src/styles/retail-consumer.css', page: 'src/pages/retail-consumer.astro' },
  { name: 'philippines-regional', input: 'src/styles/philippines-regional.css', page: 'src/pages/philippines-regional.astro' },
  { name: 'poland-regional', input: 'src/styles/poland-regional.css', page: 'src/pages/poland-regional.astro' },
  { name: 'qatar-regional', input: 'src/styles/qatar-regional.css', page: 'src/pages/qatar-regional.astro' },
  { name: 'thankyou', input: 'src/styles/thankyou.css', page: 'src/pages/thankyou.astro' },
  { name: '404', input: 'src/styles/404.css', page: 'src/pages/404.astro' },
  { name: 'malaysia-regional', input: 'src/styles/malaysia-regional.css', page: 'src/pages/malaysia-regional.astro' },
  { name: 'real-estate', input: 'src/styles/real-estate.css', page: 'src/pages/real-estate.astro' },
  { name: 'manufacturing', input: 'src/styles/manufacturing.css', page: 'src/pages/manufacturing.astro' },
  { name: 'germany-regional-page', input: 'src/styles/germany-regional-page.css', page: 'src/pages/germany-regional-page.astro' },
  { name: 'us-regional', input: 'src/styles/us-regional.css', page: 'src/pages/us-regional.astro' },
  { name: 'banking-and-financial-services', input: 'src/styles/banking-and-financial-services.css', page: 'src/pages/banking-and-financial-services.astro' },
  { name: 'travel-and-hospitality', input: 'src/styles/travel-and-hospitality.css', page: 'src/pages/travel-and-hospitality.astro' },
  { name: 'software-and-professional-services', input: 'src/styles/software-and-professional-services.css', page: 'src/pages/software-and-professional-services.astro' },
  { name: 'accounts-payable', input: 'src/styles/accounts-payable.css', page: 'src/pages/accounts-payable.astro' },
  { name: 'fraud-prevention', input: 'src/styles/fraud-prevention.css', page: 'src/pages/fraud-prevention.astro' },
  { name: 'cfo-insights', input: 'src/styles/cfo-insights.css', page: 'src/pages/cfo-insights.astro' },
  { name: 'tax-automation', input: 'src/styles/tax-automation.css', page: 'src/pages/tax-automation.astro' },
  { name: 'financial-planning-and-analysis', input: 'src/styles/financial-planning-and-analysis.css', page: 'src/pages/financial-planning-and-analysis.astro' },
  { name: 'ai-foundation', input: 'src/styles/ai-foundation.css', page: 'src/pages/ai-foundation.astro' },
  { name: 'singapore-regional', input: 'src/styles/singapore-regional.css', page: 'src/pages/singapore-regional.astro' },
  { name: 'germany-product', input: 'src/styles/germany-product.css', page: 'src/pages/germany-product.astro' },
  { name: 'india-homepage-v2', input: 'src/styles/india-homepage-v2.css', page: 'src/pages/india-homepage-v2.astro' },
  { name: 'accounts-payable-v2', input: 'src/styles/accounts-payable-v2.css', page: 'src/pages/accounts-payable-v2.astro' },
  { name: 'max-itc', input: 'src/styles/max-itc.css', page: 'src/pages/max-itc.astro' },
  { name: 'recon-ai', input: 'src/styles/recon-ai.css', page: 'src/pages/recon-ai.astro' },
  { name: 'philippines-product', input: 'src/styles/philippines-product.css', page: 'src/pages/philippines-product.astro' },
  { name: 'uae-product', input: 'src/styles/uae-product.css', page: 'src/pages/uae-product.astro' },
  { name: 'oman-product', input: 'src/styles/oman-product.css', page: 'src/pages/oman-product.astro' },
  { name: 'tax-compliance', input: 'src/styles/tax-compliance.css', page: 'src/pages/tax-compliance.astro' },
  { name: 'belgium-product', input: 'src/styles/belgium-product.css', page: 'src/pages/belgium-product.astro' },
  { name: 'compliance-agent', input: 'src/styles/compliance-agent.css', page: 'src/pages/compliance-agent.astro' },
  { name: 'malaysia-product', input: 'src/styles/malaysia-product.css', page: 'src/pages/malaysia-product.astro' },
  { name: 'ksa-product', input: 'src/styles/ksa-product.css', page: 'src/pages/ksa-product.astro' },
  { name: 'singapore-product', input: 'src/styles/singapore-product.css', page: 'src/pages/singapore-product.astro' },
];

/**
 * The frontmatter block, matched on its real `---` fences.
 *
 * This used to be `src.split('---')[1]`, which silently truncates at the first
 * `---` ANYWHERE in the file — including inside a frontmatter comment. A
 * section whose docblock draws a `------` rule (most of them do) therefore had
 * every import below that rule go undiscovered, so Tailwind never saw the
 * `_shared` primitive it pulled in and dropped every utility used only inside
 * it. That failure is invisible at build time; it shows up as a component
 * rendering unstyled, which is the exact trap the comment on
 * `discoverSharedSources` warns about.
 */
function frontmatterOf(src) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(src);
  return m ? m[1] : '';
}

const SHARED_IMPORT_RE = /import\s+[A-Z][A-Za-z0-9]*\s+from\s+['"]\.\.\/sections\/_shared\/([A-Za-z0-9_-]+)\.astro['"]/g;

const ANY_SECTION_IMPORT_RE = /import\s+[A-Z][A-Za-z0-9]*\s+from\s+['"]\.\.\/sections\/([A-Za-z0-9_-]+)\/[^'"]+\.astro['"]/g;

function kebabName(s) {
  return s.replace(/([a-z])([A-Z])/g, '$1-$2').replace(/[_\s]+/g, '-').toLowerCase();
}

/**
 * Maps a section back to the page bundle that compiles its utilities, so the
 * isolated dev view at /embed-build/<page>/<section> can load exactly that one
 * bundle — the same CSS the section gets on its real page, and nothing else.
 *
 * Returns { folders, shared }:
 *   folders[<sectionFolder>]      -> bundle name  (e.g. oman-invoicing -> oman-e-invoicing)
 *   shared[<kebab component>]     -> bundle name of the FIRST page importing it
 *
 * Dev-only concern. Build output never depends on this — extract-embeds.mjs
 * takes body.innerHTML and discards the head entirely.
 */
export function sectionBundleMap(root) {
  const folders = {};
  const shared = {};
  for (const target of PAGE_TARGETS) {
    let src;
    try { src = readFileSync(resolve(root, target.page), 'utf8'); } catch { continue; }
    const frontmatter = frontmatterOf(src);

    ANY_SECTION_IMPORT_RE.lastIndex = 0;
    let m;
    while ((m = ANY_SECTION_IMPORT_RE.exec(frontmatter)) !== null) {
      const folder = m[1];
      if (folder === '_shared') continue;
      if (!folders[folder]) folders[folder] = target.name;
    }

    SHARED_IMPORT_RE.lastIndex = 0;
    while ((m = SHARED_IMPORT_RE.exec(frontmatter)) !== null) {
      const key = kebabName(m[1]);
      if (!shared[key]) shared[key] = target.name;
    }
  }
  return { folders, shared };
}

const RELATIVE_ASTRO_IMPORT = /import\s+[A-Z][A-Za-z0-9]*\s+from\s+['"](\.[^'"]+\.astro)['"]/g;

// Matches a _shared import from ANY depth. The page says
// '../sections/_shared/X.astro'; a wrapper inside src/sections/<page>/ says
// '../_shared/X.astro'. SHARED_IMPORT_RE only matches the first form, which is
// why the recursion below needs its own path-agnostic pattern.
const ANY_SHARED_IMPORT = /import\s+[A-Z][A-Za-z0-9]*\s+from\s+['"][^'"]*_shared\/([A-Za-z0-9_-]+)\.astro['"]/g;

/**
 * Parse a page for `_shared` component imports, following section imports
 * transitively. Returns deduped component names (e.g. ['NavbarRb', 'Footer']).
 *
 * The recursion matters. A page may not import a `_shared` primitive directly —
 * the reuse pattern is a thin per-page wrapper section that imports it:
 *
 *   page  ->  <page>/Navbar.astro  ->  _shared/NavbarRb.astro
 *
 * Scanning only the page's own frontmatter misses the primitive entirely, so
 * Tailwind never sees its markup and silently omits every utility used only
 * inside it. That failure is invisible at build time and shows up as a section
 * rendering unstyled — e.g. a navbar whose dropdowns are permanently open
 * because `opacity-0` / `invisible` were never emitted.
 *
 * Cycle-safe and depth-limited.
 */
export function discoverSharedSources(pagePath, root, seen = new Set(), depth = 0) {
  const abs = resolve(root, pagePath);
  if (seen.has(abs) || depth > 4) return [];
  seen.add(abs);

  let src;
  try { src = readFileSync(abs, 'utf8'); } catch { return []; }
  const frontmatter = frontmatterOf(src);

  const names = new Set();

  ANY_SHARED_IMPORT.lastIndex = 0;
  let m;
  while ((m = ANY_SHARED_IMPORT.exec(frontmatter)) !== null) names.add(m[1]);

  // Follow every relative .astro import (wrappers, nested sections) and merge
  // whatever `_shared` components they pull in.
  RELATIVE_ASTRO_IMPORT.lastIndex = 0;
  while ((m = RELATIVE_ASTRO_IMPORT.exec(frontmatter)) !== null) {
    const dep = resolve(dirname(abs), m[1]);
    for (const n of discoverSharedSources(dep, root, seen, depth + 1)) names.add(n);
  }

  return Array.from(names);
}

/**
 * Write src/styles/.build/<name>.css for a page target.
 * Generated file `@imports` the original entry and appends `@source`
 * directives for each `_shared` import the page declares. `../../sections/`
 * has two `..`s because the generated file sits one level deeper than the
 * original entry (`src/styles/.build/` vs `src/styles/`).
 *
 * Returns { entryPath, sources, changed } where `changed` indicates whether
 * the file content differed from what was already on disk — useful for
 * skipping no-op writes during dev-server file watching.
 */
export function writeGeneratedEntry(target, root) {
  const names = discoverSharedSources(target.page, root);
  const buildDir = resolve(root, 'src/styles/.build');
  mkdirSync(buildDir, { recursive: true });
  const lines = [
    `/* AUTO-GENERATED by scripts/build-css.mjs. Do not edit. */`,
    // Page entry first — it carries the `@import 'tailwindcss/…'` lines, which
    // must lead. Brand theme bindings (@theme inline colour/font tokens +
    // @utility container) follow. Injected here rather than hand-imported in
    // each page entry so a new page can't silently miss the design system.
    `@import '../${target.input.split('/').pop()}';`,
    `@import '../theme.css';`,
    ...names.map((n) => `@source '../../sections/_shared/${n}.astro';`),
    '',
  ];
  const out = resolve(buildDir, `${target.name}.css`);
  const next = lines.join('\n');
  let prev = '';
  try { prev = readFileSync(out, 'utf8'); } catch { /* first run */ }
  const changed = next !== prev;
  if (changed) writeFileSync(out, next, 'utf8');
  return { entryPath: out, sources: names, changed };
}
