<p align="center">
  <img src="docs/screenshots/cover.jpg" alt="Launchwell Lead Studio, a custom Layout for Selldone, on desktop and phone" width="100%">
</p>

<h1 align="center">Launchwell Lead Studio</h1>

<p align="center">
  <b>A lead-generation storefront for a web studio: packages you can buy and quote forms that reach the inbox.</b><br>
  A custom Selldone Layout built on the official <a href="https://github.com/selldone/storefront">selldone/storefront</a>.
</p>

<p align="center">
  <a href="https://launchwell.selldone.shop"><img src="https://img.shields.io/badge/live%20shop-launchwell.selldone.shop-0F4A42?style=flat-square" alt="Live shop"></a>
  <a href="https://github.com/selldone-custom-layouts/official-launchwell/wiki"><img src="https://img.shields.io/badge/docs-wiki-082520?style=flat-square" alt="Wiki"></a>
  <a href="https://github.com/selldone-custom-layouts/official-launchwell/wiki/Install-with-AI"><img src="https://img.shields.io/badge/set%20up-with%20AI-D8F8F2?style=flat-square" alt="Set up with AI"></a>
  <img src="https://img.shields.io/badge/Selldone-Layout-2B2F7A?style=flat-square" alt="Selldone Layout">
  <img src="https://img.shields.io/badge/Vue-3-1fc8a9?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3">
  <img src="https://img.shields.io/badge/languages-en%20·%20ar-26333A?style=flat-square" alt="Languages">
</p>

<p align="center">
  <a href="https://launchwell.selldone.shop"><b>Open the live shop</b></a> ·
  <a href="https://github.com/selldone-custom-layouts/official-launchwell/wiki/Install-with-AI">Set it up with AI</a> ·
  <a href="https://github.com/selldone-custom-layouts/official-launchwell/wiki/Manual-Setup">Manual setup</a> ·
  <a href="https://github.com/selldone-custom-layouts/official-launchwell/wiki/Shop-Requirements">What your shop needs</a> ·
  <a href="https://github.com/selldone-custom-layouts">All Selldone custom layouts</a>
</p>

---

## What it is

**Launchwell Lead Studio** — A lead-generation web-studio Layout: a green hero with a live quote form, packages by area, case studies from the blog, the shop FAQ, a quick-contact pill and a checkout without delivery for services. Bricolage Grotesque over Figtree, light and dark.

- **one colour family**: the palette's hue gives every ground (the white page, its soft tint bands, the plates, the lines, the words, the dark top bar and footer) and the one action colour (Forest `#0f4a42` by default), so a palette or a custom colour re-tints the whole page;
- Bricolage Grotesque for headings, the wordmark and numbers set large, over Figtree for reading, buttons and the nav;
- **one shape language**: circles for round things, 24 px panels and photos, 14 px inner parts; square only where a band meets the window's edge; focus rings inside the box, one per control;
- photography in every slot (the shop's own photos, with designed fallbacks drawn from the shop's own products);
- flat buttons, hover changes the colour only, no line under any word or icon;
- light by default, with the other mode in the same family; a **Theme** row in the footer on the showcase shop: Forest, Ocean, Plum, Clay, Graphite, a **Custom colour** and Light / Dark;
- it says **cart**; every word it writes is in English and Arabic (right to left).

It runs on **[launchwell.selldone.shop](https://launchwell.selldone.shop)**, one domain of the Selldone shop Webino (Selldone lets each domain of a shop carry its own Layout; the shop's default and its other domains keep theirs).

Everything is read live from the shop: its title (drawn as the wordmark), its service areas (collections), its services (SERVICE products) with their prices, savings and open slots, the shop FAQ, the ways to pay and the articles (case studies). A cart that holds only services skips the address, the map and delivery. Nothing about Webino is written in the code, so another shop that imports the Layout gets its own data. Selldone's own bag, checkout, payments and orders keep working underneath.

## The home

| # | Section | Variant | What it shows |
| --- | --- | --- | --- |
| 1 | `lw-hero` | `form` | Launchwell: the green hero panel over the studio photo, eyebrow, headline, the lowest live price, the lead, three promises, two buttons and the quote form; the four-promise strip under it. |
| 2 | `lw-areas` | `cards` | Launchwell: the service areas (live categories) as photo cards with their count and lowest price; the row fits the count. |
| 3 | `lw-packages` | `tabs` | Launchwell: packages by area: a tab per live category, the services as cards (price, saving, unit, delivery, revisions, slots, Start project / Get a quote). |
| 4 | `lw-work` | `cases` | Launchwell: the case-study posts from the blog as cards with the services they link to. |
| 5 | `lw-band` | `quote` | Launchwell: the custom-quote band in the accent tint (Get a custom quote, Call when the shop has a phone). |
| 6 | `lw-steps` | `four` | Launchwell: the four process steps (Discover, Design, Build, Launch). |
| 7 | `lw-reviews` | `cards` | Launchwell: real Selldone product reviews on the services; hidden when there are none. |
| 8 | `lw-faq` | `split` | Launchwell: the shop FAQ, four questions beside the heading and All questions. |
| 9 | `lw-cta` | `form` | Launchwell: the closing brand panel with two promises and the quote form. |

A section the shop has no data for hides itself; tint bands alternate with white.

## Screenshots

| Desktop | Phone |
| --- | --- |
| ![Home on desktop](docs/screenshots/desktop-home.jpg) | ![Home on a phone](docs/screenshots/phone-home.jpg) |
| ![A collection on desktop](docs/screenshots/desktop-category.jpg) | ![A collection on a phone](docs/screenshots/phone-category.jpg) |
| ![A product on desktop](docs/screenshots/desktop-product.jpg) | ![A product on a phone](docs/screenshots/phone-product.jpg) |
| ![The cart on desktop](docs/screenshots/desktop-cart.jpg) | ![The cart on a phone](docs/screenshots/phone-cart.jpg) |

Taken from the live shop; retake them with `node --use-system-ca scripts/doc-shots.cjs` (through `new-shop-kits/pw-lock.sh`).

## Tests

Every check runs one browser at a time against the shop, at 1440px, 1024px and 390px, dark and light, every palette and the custom colours #ffff00, #00ffff and #111111, and Arabic (right to left). Each is delivered at **TOTAL 0**.

<!-- TESTS:START -->
Live on https://launchwell.selldone.shop; the releases and what each one changed are in `LAYOUT.md`. Before every upload: `scripts/release.sh` step 5b (the production bundle through the live shop's own HTML). After the pin: the full suite on the live domain (`scripts/run-checks.sh https://launchwell.selldone.shop <logs>`, or the fast runner with `scripts/fast-checks.config.mjs`) and the guest checkout walk (`scripts/checkout-walk.mjs`).
<!-- TESTS:END -->

## Photos

| Slot | File | Size | In the build |
| --- | --- | --- | --- |
| hero | `skins/launchwell/photos/hero.webp` | 1400 × 1400 | yes |
| about | `skins/launchwell/photos/about.webp` | 1400 × 1050 | yes |
| each collection | `skins/launchwell/photos/col-<slug of its title>.webp` | 900 × 900 | 6 file(s); a collection without one shows its best sellers on a plate |

## Use it on your shop

| You want to… | Read |
| --- | --- |
| Let an AI agent (Claude Code, Codex…) set it up for your shop | [Install with AI](https://github.com/selldone-custom-layouts/official-launchwell/wiki/Install-with-AI) |
| Do it yourself, step by step | [Manual Setup](https://github.com/selldone-custom-layouts/official-launchwell/wiki/Manual-Setup) |
| Know what data your shop needs for the design to look right | [Shop Requirements](https://github.com/selldone-custom-layouts/official-launchwell/wiki/Shop-Requirements) |
| Build, upload and verify a release | [Build and Upload](https://github.com/selldone-custom-layouts/official-launchwell/wiki/Build-and-Upload) |
| Put the Layout live on your shop, or on one domain of it | [Go Live](https://github.com/selldone-custom-layouts/official-launchwell/wiki/Go-Live) |
| Change the name, sections, pages, photos or languages | [Customize](https://github.com/selldone-custom-layouts/official-launchwell/wiki/Customize) |
| Change the colours, dark or light, the visitor switcher | [Theme and colours](https://github.com/selldone-custom-layouts/official-launchwell/wiki/Theme-and-colours) |
| Fix a blank page, a rejected upload or an old version showing | [Troubleshooting](https://github.com/selldone-custom-layouts/official-launchwell/wiki/Troubleshooting) |

## Quick start (developers)

```bash
git clone https://github.com/selldone-custom-layouts/official-launchwell.git
cd official-launchwell
npm run setup            # the six Selldone modules (modules/)
for p in components translate; do git -C modules/$p apply ../../patches/modules-$p.kalio.patch; done
npm install --force
npm run serve            # dev server on http://localhost:9313, reading the shop named in .env
```

The skin is `skins/launchwell/skin.json` (names, palettes, fonts, radius, wordmark, basket word, home sections, photo slots, loading screen) with its photos in `skins/launchwell/photos/`; after a change run `node scripts/skin-apply.mjs`. Releases:

```bash
LAYOUT_ID=<your Layout id> SELLDONE_CLI_SRC=<cli clone> bash scripts/release.sh <new version> desk
```

Leave `LAYOUT_ID` out on the first upload; use the id printed after it from then on. Never reuse a version number. Keep the build at 300 files or fewer (the release script prints the count).

## Where things are

| Area | Files |
| --- | --- |
| The skin (the only file that makes this Layout this Layout) | [`skins/launchwell/skin.json`](skins/launchwell/skin.json), photos in `skins/launchwell/photos/` |
| Generated from the skin (never edit) | `components/ly/skin.gen.ts`, `style/ly-skin.gen.scss`, `manifest.json`, `selldone-layout.json`, `.env`, `scripts/loading/config.json`, `checks/` |
| Your theme (palette, brand colour, mode, switcher) | [`components/ly/ly-theme.settings.ts`](components/ly/ly-theme.settings.ts) |
| The colour family | [`components/ly/ly-family-core.ts`](components/ly/ly-family-core.ts) (maths), [`ly-family.ts`](components/ly/ly-family.ts) (painting) |
| The look | [`style/ly/`](style/ly/) (`base.css`, `pages.css`, `look.css`, `variants.css`), [`style/ly-layout.scss`](style/ly-layout.scss), [`style/ly-sd.scss`](style/ly-sd.scss) |
| Header, cart drawer, footer, splash | [`components/ly/shell/`](components/ly/shell/) |
| Home and its sections | [`components/ly/home/`](components/ly/home/) (`LyHome.vue`, `sections.json`, `sections/`) |
| Words (English and Arabic) | [`components/kalio/i18n/ly.en.ts`](components/kalio/i18n/ly.en.ts), [`ly.ar.ts`](components/kalio/i18n/ly.ar.ts); the skin's own words in `skin.json` "words" |
| Release notes, Layout id, checks of each version | [`LAYOUT.md`](LAYOUT.md) |
| The base this Layout is a skin of | [`BASE.md`](BASE.md) |
| Checks and release tooling | [`scripts/`](scripts/) (`run-checks.sh`, `fast-checks.config.mjs`, `release.sh`, `prod-check.mjs`, `checkout-walk.mjs`, `publish-github.sh`) |
| Selldone storefront's original README | [`README.selldone.md`](README.selldone.md) |

## Credits and license

Built on the official [Selldone Storefront](https://github.com/selldone/storefront) (MIT License, © Selldone); see [`LICENSE.md`](LICENSE.md). Photos: see `skins/launchwell/photos/` and their licence notes in `LAYOUT.md`. Part of **[Selldone Custom Layouts](https://github.com/selldone-custom-layouts)**.
