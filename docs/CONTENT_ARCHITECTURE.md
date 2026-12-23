# Content architecture

| Content | Current implementation |
| --- | --- |
| Site settings and brand identity | `data/site.ts` holds the official name, signature, artwork paths and deployment URL helpers. |
| Localization, navigation and SEO | `copy` in `data/legacy.ts` is a typed record keyed by locale. Each locale supplies route names, page headings, metadata, chapter names and interaction labels. |
| Homepage, manifesto and About | Localized hero, definition, statements and house copy in `data/legacy.ts`. |
| Campaigns and media | Chapter IDs, order, local Astro image records and editorial roles in `data/legacy.ts`. |
| Archive | An editorial view of the existing chapter records. Archive routes and navigation depend on the presence of sufficient chapter imagery. |
| Contact and footer | Verified contact endpoints in `data/site.ts`, with labels and location in the locale records. |
| Experience settings | The opening duration is shared site configuration. Cue envelopes and motion parameters live with the animation code. |

A future Strapi adapter can replace the source records at build time. Keep stable IDs and media roles shared across locales. Store editorial descriptions, asset credits and alt text with the relevant media record. Validate links and minimum archive coverage before generating routes. Use the existing Astro view modules and keep animation selectors and sound envelopes in source control.
