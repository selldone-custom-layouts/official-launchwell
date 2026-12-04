# Launchwell Lead Studio — release notes

**Launchwell Lead Studio** (package `webino-launchwell-leads`) is a Layout of the Selldone shop **Webino** (xapi `webino-qIxL08p0`), built for **launchwell.selldone.shop**. It is a skin of the Layout base (see [`BASE.md`](BASE.md)): everything that makes it this Layout is `skins/launchwell/skin.json` and `skins/launchwell/photos/`; the code, the flows and the checks are the base's.

## Setup

| Area | What is set |
| --- | --- |
| Repo | `launchwell-layout`, branch `main`; remote `upstream` (selldone/storefront, fetch only, push disabled); `origin` = `selldone-custom-layouts/official-launchwell` once published (`scripts/publish-github.sh`) |
| Names | `manifest.json` and `selldone-layout.json` from the skin (`package` is permanent after the first upload; the `description` must be right on the FIRST upload, Selldone keeps it) |
| Dev server | port **9313**, shop `webino-qIxL08p0` (`.env`); `npm run serve` (launch entry `launchwell-layout`) |
| Skin | Forest, Ocean, Plum, Clay, Graphite (brand `forest`), Bricolage Grotesque over Figtree, radius 24 / 14 px, basket word "cart" |
| Layout id | **65** |

## Home and pages (Launchwell's own: `components/ly/lw/`, `components/ly/home/sections/lw/`, `style/launchwell.scss`)

Ported from the approved mockup `mockups/lead-gen.html` (light and dark, Bricolage Grotesque over Figtree, the brand green
and the orange action colour). Live data only:

| Part | What it reads |
| --- | --- |
| Contact bar, quick-contact pill / phone bar, Call buttons | the shop's phone and email (`shop.info`); each hides without a value, the bar hides when both are missing; the pill steps aside while a quote form is on screen and is hidden on the cart, checkout and Contact |
| Quote forms (hero, closing band, Contact) | Selldone's storefront contact call (`POST_CONTACT_US_FORM`, category `Advisor`: Selldone accepts only Advisor, Financial and Technical); the area, the service and the budget go into the message; success and error states |
| Services from $X | the lowest final price of the one-off services (subscriptions and monthly units left out) |
| Area tabs, service cards | the categories (the shop's order, else creation order) and the services: price, saving, unit, Delivery time / Revisions / Support specs, slots from stock (Fully booked at 0), Start project = the real add to cart, Get a quote = Contact `?s=<id>` |
| Most popular | only a Selldone badge on the product |
| Reviews | real product reviews (the rated services' comments); hidden without any |
| Care plans toggle | only when every recurring service has real Monthly and Yearly subscription prices; Save X% from those two prices (dev check: `/services?lwMockSubs=1`, dev server only) |
| Case studies, blog | the blog's own posts (Selldone's demo posts hidden); a post's services from its `/product/<id>` links |
| FAQ, About, Terms, Privacy | the shop's FAQ and profile pages |

Routes added: `/services` (LwServices) and `/work` (LwWork). A category, a plain search, a service, the blog, a post,
Contact, FAQ, About, Terms and Privacy draw Launchwell's pages; the cart, checkout, orders and account are the base's
(with the Atelier Layout's service-order fixes).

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
| 1.0.0 | 4 Dec 2026 | 65 | 916 (extracting false, error null, js_match, css_match) | the lead-gen mockup on the base; prod-check OK at 1440 through launchwell.selldone.shop; not pinned (the coordinator pins) |
