# Public portfolio editorial revamp — 26 Dec 2026

Baseline: `121a55957ebd96b7fc959e98bea5634431dab707`. Live browser review found a text-only landing, an archive of uniformly styled entries, and project detail pages that ended after a summary and metadata when legacy media and body were absent. The brief calls for visual case studies and a distinctive editorial landing, with a coherent experience across the public pages.

## Design and behavior

- Landing: asymmetric type-led masthead and selected-work exhibition; a real supplied portrait when available, otherwise a typographic identity. Project evidence is captioned and project scope diagrams are explicitly labelled.
- Work: responsive editorial archive, URL-backed category and search filters, with real navigation and browser history. The filter uses native GET navigation because query-only client transitions returned stale server results in the production build.
- Detail: project-led hierarchy, captioned responsive galleries and accessible image viewer, actual stored sections, technical metadata and adjacent work. Only available content is shown; scope diagrams describe documented functionality rather than invented results.
- Insights: magazine-like archive and a readable article layout; published content stays authoritative, including explicit language fallback where an Indonesian translation is absent.
- About, resume and contact: clearer profile and timeline, print-safe document layout, reachable contact controls, mobile navigation that closes after selection, and a shared footer.
- Motion: consistent server/client initial transform, reduced motion respected, and no content hidden before interaction.

## Evidence and preservation

The four bundled WebP images record actual UI renders: three Yomirra verification captures from released UI work, and the Mawmaw homepage revamp from a tested but not deployed build. Captions distinguish these from current production. The Mawmaw interior image is illustrative. Other projects have clearly labelled, code-rendered scope artwork; it is not a product screenshot. No invented client, metric, testimonial, or project result is introduced.

Maintain existing paths, including the legacy Arcwrit slug, source links, locale semantics, touch/keyboard navigation, and the CMS data contract. No database rows, migrations, credentials, or production configuration were changed; the separate content-edit approval remains outside this release.

## Release checks

Run the repository lint, TypeScript, integration, client-boundary, production-build and Playwright gates before merge. Verify 320–1440px layouts, light and dark themes, keyboard image viewer including focus restoration, category/search URL and history, localized routes, print output, and reduced-motion hydration. Fixture data and synthetic gallery assets are test-only. Release from master only after the exact pull request checks pass.
