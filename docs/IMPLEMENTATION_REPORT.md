# Implementation report

The local Astro build generates Home, Campaign, Archive, About and Contact in English and Arabic, along with a sitemap and 404 page. The ten editorial routes use the GitHub Pages base `/lagacy-astro/`. Canonicals, language alternatives, local media paths, social metadata and Organization markup are generated from the same route and site settings. The existing GitHub Pages workflow was retained. The redesign is awaiting owner approval and has not been published.

The legacy pricing, journal and customer routes, their content and public artwork were removed from the project. The built site contains the brand narrative, official artwork, verified public contact details and the two campaign chapters. Archive presents those same chapters by design. The content records and local media can be replaced at build time by a future Strapi adapter.

## Verification

- `bun run build` generates eleven HTML pages and the sitemap.
- `bun run check` reports zero errors, warnings and hints.
- Chromium desktop testing covered the document opening, internal transitions, menu dismissal by Escape and focus return, contextual cursor, reversible scroll-linked manifesto, Rails mouse drag, fullscreen image viewing, arrow-key navigation, RTL gallery controls and persisted mute. An AnalyserNode probe confirmed non-zero post-master output after a trusted click.
- Chromium with an emulated iPhone 13 viewport covered the Arabic layout without horizontal viewport overflow, touch navigation to the archive and opening and closing the viewer. Reduced-motion mode bypassed the opening. The campaign page rendered with JavaScript disabled and retained direct image links.
- All ten editorial routes and the sitemap responded under the deployment base. Requests for old SaaS routes, commerce routes and the old social image returned 404 on the local static server. A separate static audit verified 773 base-prefixed references across the twelve generated HTML and XML files.

## Screenshots

| Desktop | Mobile |
| --- | --- |
| [Before](screenshots/before-desktop.jpg) | [Before](screenshots/before-mobile.jpg) |
| [After · English home](screenshots/after-desktop.jpg) | [After · Arabic home](screenshots/after-mobile.jpg) |

[Opening](screenshots/after-opening.jpg) · [Navigation](screenshots/after-menu.jpg) · [Rails](screenshots/after-rails.jpg) · [Fullscreen viewer](screenshots/after-viewer.jpg)

The before captures use the existing generated project snapshot. The after captures use the rebuilt static output mounted at its deployment base.

## Remaining limits

Physical mobile devices, Safari and Firefox were outside the browser verification. Opening audio still depends on each browser's autoplay permissions. The tested Chromium path produced audio after a trusted interaction. Optical effects use CSS, GSAP and Canvas 2D. Photographer credits, camera masters and a higher-resolution lockup are absent from the source material available for this build. The current Archive covers the two published chapters.
