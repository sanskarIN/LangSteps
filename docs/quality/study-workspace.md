# Study workspace modernization

This branch implements an initial repository-native redesign of the homepage, three new static study pages, the Go/SQL/C# guided reading layout, and navigation and reading styles across all ten course entry pages. Existing educational data, lesson fragments, progress keys, quiz and playground runtimes are retained. The new study pages share a persistent light/dark/system theme preference; legacy themes remain independent.

Search includes the ten courses, 45 guided lessons, four learning paths and thirteen existing resource pages. Individual legacy concepts remain searchable through their existing course interfaces, not global search. Study pages work as semantic linked documents even without JavaScript.

The offline worker and course asset manifests now include the necessary study resources. Previously saved course snapshots may need to be refreshed. Existing storage limits and cache ownership rules are preserved.

## Review gates

Run npm run check and npm run test:browser on the real checkout. Review keyboard navigation, theme contrast, mobile layouts, offline caching, existing quiz and playground behavior, and screenshots before merging. No visual or performance benchmark is claimed. Full legacy lesson redesign, concept-level indexing, code highlighting, practice interface modernization, unified theme management, localization and independent accessibility/performance audits remain follow-up work.

This branch is a repository-native implementation of the same design direction as the earlier local integration package, not an exact application of that ZIP. Do not apply the earlier baseline-only installer on top of this branch.

## Follow-up implementation
The discovery, reader and theme scripts now have strict TypeScript sources, checked-in compiler output and a CI regeneration gate. Search supports arrow-key navigation and Escape. The homepage and directory provide a locally stored resume link for the most recently displayed guided lesson and a clear control. The offline registration script derives the worker URL from the loaded script, so it works under the repository prefix on both root and nested pages. These improvements still require real browser CI verification.

Guided Go, SQL and C# examples now have dependency-free lexical highlighting, with text-preservation tests. This is a lightweight display tokenizer, not a language parser; complex language-specific string and literal formats may not be fully highlighted. Original code, copy controls and lesson data remain unchanged.

## Source-backed concept index
The build script extracts unique concept IDs and titles from existing legacy course sources without executing any script. Found 758 total source rows, 703 uniquely addressable concepts. Existing duplicate IDs prevent reliable deep links to 43 CSS and 12 React rows; these records are deliberately omitted from the global index until separately resolved. Run `npm run validate:search` to ensure checked-in index freshness. The index contains no private data and is precached within the static site's scoped service worker.

The global search page now fetches the concept index only when a learner searches or filters by language. It validates local records, displays results with textContent, ranks title matches, renders 40 at a time, and offers a working Show more control. Existing 72 curated entries remain server-rendered and accessible without JavaScript. The concept results depend on JavaScript and the static index; an explicit error state is shown if that asset fails. No remote search service is required.

## Homepage integrity
Removed unsupported learner testimonials, unverified numeric marketing metrics and a localStorage-only email signup that did not actually subscribe users. Replaced the metrics block with three educational workflows linking to implemented pages. Core reading is described as static-first, acknowledging that some optional editors and demonstrations require network access.

Homepage mobile navigation now maintains `aria-expanded`, identifies the controlled panel, supports Escape to close and restores keyboard focus. A responsive browser regression test covers the interaction.

## Keyboard-accessible legacy navigation
Python, React and JavaScript dynamic sidebar choices now use native buttons; Rust topic list items now expose an operable button role with Enter/Space activation. Existing IDs, filters, playgrounds and mastery keys remain unchanged. Static and Chromium/Firefox/WebKit browser regressions are included.
