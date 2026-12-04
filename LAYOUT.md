# Launchwell Lead Studio — release notes

**Launchwell Lead Studio** (package `webino-launchwell-leads`) is a Layout of the Selldone shop **Webino** (xapi `webino-qIxL08p0`), built for **launchwell.selldone.shop**. It is a skin of the Layout base (see [`BASE.md`](BASE.md)): everything that makes it this Layout is `skins/launchwell/skin.json` and `skins/launchwell/photos/`; the code, the flows and the checks are the base's.

## Setup

| Area | What is set |
| --- | --- |
| Repo | `launchwell-layout`, branch `main`; remote `upstream` (selldone/storefront, fetch only, push disabled); `origin` = `selldone-custom-layouts/official-launchwell` once published (`scripts/publish-github.sh`) |
| Names | `manifest.json` and `selldone-layout.json` from the skin (`package` is permanent after the first upload; the `description` must be right on the FIRST upload, Selldone keeps it) |
| Dev server | port **9313**, shop `webino-qIxL08p0` (`.env`); `npm run serve` (launch entry `launchwell-layout`) |
| Skin | Forest, Ocean, Plum, Clay, Graphite (brand `forest`), Bricolage Grotesque over Figtree, radius 24 / 14 px, basket word "cart" |
| Layout id | (after the first upload) |

## Home

1. **hero** (split): The shop's name and line on the left; the counter photo bleeding to the right edge of the frame, a framed inset across the seam with the best seller, the three most-ordered collections set large on the photo's dark corner (from Pralino).
2. **about** (story, tint band): The story, the photo and the links, centred, without the numbers (pair it with counters; Domino's About).

## Photos

| Slot | File | Size | In the build |
| --- | --- | --- | --- |
| hero | `skins/launchwell/photos/hero.webp` | 1400 × 1400 | yes |
| about | `skins/launchwell/photos/about.webp` | 1400 × 1050 | yes |
| each collection | `skins/launchwell/photos/col-<slug of its title>.webp` | 900 × 900 | 6 file(s); a collection without one shows its best sellers on a plate |

## Checks

<!-- CHECKS:START -->
(none yet)
<!-- CHECKS:END -->

## Releases

| Version | Date | Layout | Deploy | What |
| --- | --- | --- | --- | --- |
