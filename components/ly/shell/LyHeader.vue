<!--
  The top bar and the header (design/src/shell.js topbar(),
  header(), menuPanel(); set A "Classic"):

  - the top bar (it scrolls away): the counter's days and hours, the way to
    pay and "Pickup at <street>" on the left; the language & currency pill
    (EN · USD; the region-switcher kit's chips in a small panel), the phone
    and the email on the right. All from the shop's live data.
  - the header (it sticks): "Shop ⌄" (every collection with its best
    seller's photo and its lowest price, and the deals line), Deals,
    Journal, About and Contact on the left; the shop's live title drawn as
    the centred wordmark (with the city under it); search (live suggestions from the
    catalogue, Enter opens every result), the account, the bag with its
    count and "Order now" on the right.
  - phone (≤979px): the menu button, the wordmark (never lost), search and
    the bag; the menu is a panel from the left with the collections (the
    first 6, "Show N more" past 8), the pages, the account, a "Language &
    currency" row (a bottom sheet) and the counter's lines. No bottom tab bar.

  Every layer opens on a click and closes on a second click, Esc, a click
  outside or a page change (ly.ts layers); the menu, the bag and the sheet
  add the scrim. The panels are teleported to <body>. A shop with custom
  header code keeps Selldone's header (StorefrontLayout).
-->
<template>
  <div v-if="!$store.getters.getIsNative" class="ly ly-hdrwrap">
    <a class="skip" href="#main" @click.prevent="skip">{{ t("ly.hdr.skip", "Skip to content") }}</a>

    <!-- Launchwell's contact bar: the shop's phone and email (each only when the shop has it) and Get a free quote;
         the whole bar is hidden while the shop has neither. -->
    <div v-if="facts.ready && (facts.phone || facts.email)" class="lw-topbar">
      <div class="tb-in">
        <a v-if="facts.phone" :href="tel" dir="ltr"><lw-icon name="phone" small /><span>{{ facts.phone }}</span></a>
        <a v-if="facts.email" :href="'mailto:' + facts.email"><lw-icon name="mail" small /><span class="tl">{{ facts.email }}</span></a>
        <router-link :to="contactTo" class="q">{{ t('lw.hdr.quote', 'Get a free quote') }}<lw-icon name="arrow" small /></router-link>
      </div>
    </div>

    <header id="hdr" class="hdr lw-hdrbar">
      <div class="lw-hd-in">
        <router-link :aria-label="t('lw.hdr.homeAria', '{shop} home', { shop: shopName })" class="lw-logo" to="/"
          ><span class="lw-mark"><lw-icon name="rocket" /></span><bdi>{{ shopName }}</bdi></router-link
        >
        <nav :aria-label="t('ly.hdr.main', 'Main')" class="lw-nav">
          <router-link v-for="n in navItems" :key="n.k" :aria-current="onNav === n.k ? 'page' : undefined" :class="{ on: onNav === n.k }" :to="n.to">{{ n.label }}</router-link>
        </nav>
        <div class="lw-hd-act">
          <button
            v-if="regionOn"
            :key="regionKey"
            :aria-expanded="is('rgp') ? 'true' : 'false'"
            :aria-label="t('ly.hdr.regionAria', 'Language and currency: {value}', { value: regionShort })"
            aria-controls="rgp"
            class="lw-rg rg-pill rs-pick__btn"
            type="button"
            @click="toggle('rgp', $event)"
          >
            <lw-icon name="globe" small /><span dir="ltr">{{ regionShort }}</span>
          </button>
          <button :aria-expanded="is('srch') ? 'true' : 'false'" :aria-label="t('ly.hdr.search', 'Search')" aria-controls="srch" class="lw-icb" type="button" @click="toggle('srch', $event)">
            <lw-icon name="search" />
          </button>
          <router-link :aria-label="t('ly.hdr.account', 'Account')" :to="accountTo" class="lw-icb acct"><lw-icon name="user" /></router-link>
          <button
            :aria-expanded="is('drawer') ? 'true' : 'false'"
            :aria-label="t('ly.hdr.bagAria', { one: 'Cart, {n} service', other: 'Cart, {n} services' }, { n: units })"
            aria-controls="drawer"
            class="lw-icb bag-btn"
            type="button"
            @click="toggle('drawer', $event)"
          >
            <lw-icon name="cart" /><span v-if="units" class="badge">{{ units > 99 ? '99+' : units }}</span>
          </button>
          <router-link :to="contactTo" class="lw-btn pri sm hd-q">{{ t('lw.hdr.quote', 'Get a free quote') }}</router-link>
          <button
            :aria-expanded="is('menu') ? 'true' : 'false'"
            :aria-label="t('lw.hdr.openMenu', 'Open menu')"
            aria-controls="menu"
            class="lw-icb menu-btn"
            type="button"
            @click="toggle('menu', $event)"
          >
            <lw-icon name="menu" />
          </button>
        </div>
      </div>

      <!-- Search: suggestions while typing (the live catalogue); Enter opens every result. -->
      <div id="srch" :class="['srch', { open: is('srch') }]" role="search">
        <div class="wrap srch-in">
          <form class="srch-f" @submit.prevent="submit()">
            <ly-icon name="search" />
            <input
              ref="q"
              :aria-label="t('ly.hdr.searchLabel', 'Search the bakery')"
              :placeholder="searchPlaceholder"
              :value="q"
              autocomplete="off"
              enterkeyhint="search"
              type="search"
              @input="q = $event.target.value"
              @keydown.down.prevent="move(1)"
              @keydown.up.prevent="move(-1)"
            />
            <button :aria-label="t('ly.hdr.closeSearch', 'Close search')" class="ibtn x" type="button" @click="closeLayer()"><ly-icon name="close" /></button>
          </form>
          <div class="srch-out">
            <p v-if="!query" class="srch-hint">
              <template v-if="popular.length">{{ t("ly.hdr.popular", "Popular:") }}</template>
              <button v-for="w in popular" :key="w" class="chip" type="button" @click="setQuery(w)">{{ w }}</button>
            </p>
            <template v-else>
              <ul v-if="hits.length" class="srch-list" role="listbox">
                <li v-for="(p, i) in hits" :key="p.id">
                  <router-link :class="{ hl: i === cursor }" :to="productTo(p)" role="option">
                    <span class="th"><img :src="thumb(p)" alt="" /></span>
                    <span class="tx"
                      ><b>{{ p.title }}</b
                      ><small><bdi>{{ catTitle(catOf(p.category_id)) }}</bdi> · {{ t("ly.card.perLow", "per {unit}", { unit: unitOf(p) }) }}</small></span
                    >
                    <span class="ly money">{{ money(priceView(shop, p).now) }}</span>
                  </router-link>
                </li>
              </ul>
              <p v-if="!hits.length" class="srch-hint">{{ t("ly.hdr.noMatch", "Nothing matches “{q}”. Try another word.", { q: query }) }}</p>
              <router-link v-else :to="searchTo(query)" class="srch-all">{{ t("ly.hdr.allFor", "See every result for “{q}”", { q: query }) }}<ly-icon name="arrow" /></router-link>
            </template>
          </div>
        </div>
      </div>
    </header>

    <teleport to="body">
      <div :dir="rtl ? 'rtl' : 'ltr'" class="ly ly-layers">
        <!-- Language and currency (the region-switcher kit's chips; its class
             names stay on the pill, panel and sheet so its checks find them). -->
        <div v-if="regionOn" id="rgp" ref="rgp" :aria-label="t('region.title', 'Language & currency')" :class="['rgp', 'rs-pop', { open: is('rgp') }]" :style="rgpPos" role="dialog">
          <p class="dd-h">{{ regionTitle }}</p>
          <region-chips :key="regionKey" @picked="closeLayer()" />
          <p v-if="regionNote" class="rgp-note">{{ regionNote }}</p>
        </div>

        <!-- The phone menu (lead-gen.html .drawer): a sheet from the end side with the pages and the quote. -->
        <nav id="menu" :aria-label="t('ly.hdr.menu', 'Menu')" :class="['panel', 'menu', 'lw-menu', { open: is('menu') }]">
          <div class="pn-hd">
            <router-link class="lw-logo" to="/"><span class="lw-mark"><lw-icon name="rocket" /></span><bdi>{{ shopName }}</bdi></router-link>
            <button :aria-label="t('ly.hdr.closeMenu', 'Close menu')" class="lw-icb" type="button" @click="closeLayer()"><lw-icon name="x" /></button>
          </div>
          <router-link v-for="n in navItems" :key="n.k" :class="['row', { on: onNav === n.k }]" :to="n.to">{{ n.label }}<lw-icon name="arrow" small /></router-link>
          <router-link :to="accountTo" class="row">{{ t('ly.hdr.account', 'Account') }}<lw-icon name="arrow" small /></router-link>
          <button v-if="regionOn" :key="regionKey" aria-controls="langsheet" class="row rs-row" type="button" @click="openLayer('langsheet', $event.currentTarget)">
            <span>{{ t('region.title', 'Language & currency') }}</span><span class="pn-rg-v" dir="ltr">{{ regionShort }}</span>
          </button>
          <router-link :to="contactTo" class="lw-btn pri wide">{{ t('lw.hdr.quote', 'Get a free quote') }}</router-link>
          <div v-if="facts.ready && (facts.phone || facts.email)" class="pn-info">
            <a v-if="facts.phone" :href="tel"><lw-icon name="phone" small /><span dir="ltr">{{ facts.phone }}</span></a>
            <a v-if="facts.email" :href="'mailto:' + facts.email"><lw-icon name="mail" small /><span>{{ facts.email }}</span></a>
          </div>
        </nav>

        <!-- The language & currency sheet (phone). -->
        <div v-if="regionOn" id="langsheet" :aria-label="t('region.title', 'Language & currency')" :class="['ly-sheet', 'rs-sheet', { open: is('langsheet') }]" aria-modal="true" role="dialog">
          <div class="pn-hd">
            <h2 class="pn-t">{{ t("region.title", "Language & currency") }}</h2>
            <button :aria-label="t('ly.hdr.close', 'Close')" class="ibtn x" type="button" @click="closeLayer()"><ly-icon name="close" /></button>
          </div>
          <div class="sh-body">
            <region-chips :key="regionKey" />
            <p v-if="regionNote" class="rgp-note">{{ regionNote }}</p>
            <button class="btn block" type="button" @click="closeLayer()">{{ t("region.done", "Done") }}</button>
          </div>
        </div>

        <div :class="['scrim', { open: scrim }]" @click="closeLayer()"></div>
        <ly-bag-drawer />
      </div>
      <ly-quick-view />
    </teleport>
  </div>
</template>

<script>
import LyLogo from "../LyLogo.vue";
import LyIcon from "../LyIcon.vue";
import LwIcon from "../lw/LwIcon.vue";
import { servicesRoute, workRoute, faqRoute } from "../lw/lw";
import LyBagDrawer from "./LyBagDrawer.vue";
import LyQuickView from "../ui/LyQuickView.vue";
import RegionChips from "../../region-switcher/RegionChips.vue";
import { EventBus } from "@selldone/components-vue/utils/events/EventBus.ts";
import { catalogueRoute, dealsRoute, percentOff } from "../../kalio/kalio-catalog";
import { journalRoute } from "../../kalio/pages/kalio-journal";
import { currencies, currentCurrency, currentLanguage, hasChoice, isRtl, regionState, showLanguages } from "../../region-switcher/region";
import { openLine as openLineOf,
  bySells,
  catOf,
  catTitle,
  catTo,
  closeLayer,
  closeOnRoute,
  ly,
  inCat,
  isModal,
  layer,
  loadDm,
  money,
  openLayer,
  priceView,
  productImage,
  productTo,
  scrollBehavior,
  shopFacts,
  payName,
  toggleLayer,
  unitOf,
  wireLayers,
} from "../ly";
import { t } from "../../kalio/i18n/kalio-i18n";
import { collectionPhoto } from "../ly-photos";

/* Words that say nothing about a pastry, left out of "Popular". */
const STOP = new Set(["and", "with", "the", "of", "a", "an", "in", "on", "mini", "classic", "double", "cake", "cakes"]);

export default {
  name: "LyHeader",
  components: { LyLogo, LyIcon, LwIcon, LyBagDrawer, LyQuickView, RegionChips },
  props: {
    showSearch: { type: Boolean, default: true },
  },
  emits: ["search", "clear"],

  data: () => ({ q: "", cursor: -1, moreOpen: false, rgpPos: {}, layer, ly, region: regionState }),

  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    facts() {
      return shopFacts(this.shop);
    },
    /* the way to pay in the Layout's words (cash on delivery from the gateway's flag) */
    payWord() {
      return payName(this.facts.gateway);
    },
    rtl() {
      void this.region.language;
      return isRtl();
    },
    cats() {
      return this.ly.cats;
    },
    /* The most-ordered collection with its own photo (the Shop menu's feature card); none without a photo. */
    feature() {
      const ranked = this.cats
        .map((c, i) => ({ c, i, sold: inCat(c.id).reduce((s, p) => s + (p.sells || 0), 0) }))
        .filter((x) => x.sold || inCat(x.c.id).length)
        .sort((a, b) => b.sold - a.sold || a.i - b.i);
      const hit = ranked.find((x) => collectionPhoto(x.c));
      return hit ? hit.c : null;
    },
    featurePhoto() {
      return this.feature ? collectionPhoto(this.feature) : null;
    },
    street() {
      const p = this.facts.pickupPoint;
      return p?.address || String(this.facts.address || "").split(",")[0];
    },
    /* "Open every day 8:00–18:00" (the counter's days and hours). */
    openLine() {
      return openLineOf(this.facts);
    },
    tel() {
      return "tel:" + String(this.facts.phone || "").replace(/[^\d+]/g, "");
    },
    /* the Journal link stays lit on a post too (the router marks only the list itself) */
    onJournal() {
      const r = window.$storefront?.routes || {};
      return [r.BLOGS_PAGE, r.SHOP_BLOG_PAGE, r.SHOP_BLOG_PAGE_SLUG].filter(Boolean).includes(this.$route?.name);
    },
    onDeals() {
      return !!this.$route?.query?.filter && /only_has_discount/.test(String(this.$route.query.filter)) && !this.$route?.params?.category_name;
    },
    units() {
      return this.getBaskets().reduce((sum, b) => sum + (b?.items || []).reduce((n, it) => n + (it.count || 0), 0), 0);
    },
    scrim() {
      return !!this.layer.open && isModal(this.layer.open);
    },
    /* The region package reads its words when it draws. */
    regionKey() {
      return t("region.title", "Language & currency") + this.region.words;
    },
    regionOn() {
      void this.shop;
      return hasChoice();
    },
    /* "EN · USD": the language and the currency, also with one of each. */
    regionShort() {
      void this.region.currency;
      void this.region.language;
      void this.shop;
      return `${currentLanguage().toUpperCase()} · ${currentCurrency()}`;
    },
    regionTitle() {
      void this.shop;
      return showLanguages() ? t("region.title", "Language & currency") : t("region.currency", "Currency");
    },
    /* The chips say it themselves with one currency ("Prices and totals are
       in US dollars."); with a choice, that every price follows. */
    regionNote() {
      void this.shop;
      if (currencies().length <= 1 && !showLanguages()) return "";
      return t("region.note", "Prices everywhere change at once: cards, filters, bag and checkout.");
    },
    shopName() {
      const n = this.shop?.title || "";
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    menuCats() {
      return this.cats.length <= 8 || this.moreOpen ? this.cats : this.cats.slice(0, 6);
    },
    menuRest() {
      return this.cats.length <= 8 ? [] : this.cats.slice(6);
    },
    /* "25% off every piece" / "Up to 30% off", from the live deals. */
    dealsLine() {
      const offs = this.ly.products.map((p) => percentOff(this.shop, p)).filter((x) => x > 0);
      if (!offs.length) return t("ly.hdr.everyPastry", "Every pastry");
      const max = Math.max(...offs);
      const every = offs.length === this.ly.products.length && Math.min(...offs) === max;
      return every ? t("ly.hdr.offEvery", "{off}% off every piece", { off: max }) : t("ly.hdr.offUpTo", "Up to {off}% off", { off: max });
    },
    /* "Popular": the words most products share (flavours), from the live catalogue. */
    popular() {
      const count = new Map();
      const catWords = new Set(this.cats.flatMap((c) => catTitle(c).toLowerCase().split(/\s+/)).concat(this.cats.flatMap((c) => catTitle(c).toLowerCase().replace(/s$/, "").split(/\s+/))));
      for (const p of this.ly.products) {
        const seen = new Set();
        for (const w of String(p.title || "").split(/[^\p{L}]+/u)) {
          const k = w.toLowerCase();
          if (k.length < 4 || STOP.has(k) || catWords.has(k) || catWords.has(k + "s") || seen.has(k)) continue;
          seen.add(k);
          count.set(k, (count.get(k) || 0) + 1);
        }
      }
      return [...count.entries()]
        .filter(([, n]) => n >= 2)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 4)
        .map(([w]) => w.charAt(0).toUpperCase() + w.slice(1));
    },
    /* "Search croissants, tarts, flavours…" from the shop's own collections. */
    searchPlaceholder() {
      const names = this.cats.slice(0, 2).map((c) => catTitle(c).toLowerCase());
      return names.length ? t("ly.hdr.searchPh", "Search {examples}, flavours…", { examples: names.join(", ") }) : t("ly.hdr.searchPh0", "Search the bakery…");
    },
    query() {
      return this.q.trim();
    },
    hits() {
      const q = this.query.toLowerCase();
      if (!q) return [];
      const words = q.split(/\s+/).filter(Boolean);
      const score = (p) => {
        const title = String(p.title || "").toLowerCase();
        const hay = (title + " " + catTitle(catOf(p.category_id)) + " " + Object.values(p.spec || {}).flat().join(" ")).toLowerCase();
        let s = 0;
        for (const w of words) {
          if (title.includes(w)) s += 3;
          else if (hay.includes(w)) s += 1;
          else return 0;
        }
        return s;
      };
      return this.ly.products
        .map((p) => ({ p, s: score(p) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || (b.p.sells || 0) - (a.p.sells || 0))
        .slice(0, 6)
        .map((x) => x.p);
    },
    r() {
      return window.$storefront.routes;
    },
    dealsTo() {
      return dealsRoute();
    },
    blogTo() {
      return journalRoute();
    },
    aboutTo() {
      return { name: this.r.SHOP_PROFILE_PAGE_ABOUT_US };
    },
    contactTo() {
      return { name: this.r.SHOP_CONTACT_US };
    },
    accountTo() {
      return { name: "KalioAccountHome" };
    },
    /* Launchwell's top nav: Services, Work, Blog, About, FAQ, Terms, Contact (Privacy is in the footer) */
    navItems() {
      return [
        { k: "services", label: t("lw.nav.services", "Services"), to: servicesRoute() },
        { k: "work", label: t("lw.nav.work", "Work"), to: workRoute() },
        { k: "blog", label: t("lw.nav.blog", "Blog"), to: this.blogTo },
        { k: "about", label: t("lw.nav.about", "About"), to: this.aboutTo },
        { k: "faq", label: t("lw.nav.faq", "FAQ"), to: faqRoute() },
        { k: "terms", label: t("lw.nav.terms", "Terms"), to: { name: this.r.SHOP_PROFILE_PAGE_TERMS } },
        { k: "contact", label: t("lw.nav.contact", "Contact"), to: this.contactTo },
      ];
    },
    /* which nav item the page belongs to (a service and an area belong to Services, a post to Blog) */
    onNav() {
      const n = String(this.$route?.name || "");
      const r = this.r;
      if (n === "LwServices" || n === r.PRODUCT_PAGE || n === r.SHOP_CATEGORY_PAGE) return "services";
      if (n === "LwWork") return "work";
      if (this.onJournal) return "blog";
      if (n === r.SHOP_PROFILE_PAGE_ABOUT_US) return "about";
      if (n === "ShopFAQ") return "faq";
      if (n === r.SHOP_PROFILE_PAGE_TERMS) return "terms";
      if (n === r.SHOP_CONTACT_US) return "contact";
      return "";
    },
    orderHref() {
      return "#selection";
    },
  },

  watch: {
    "layer.open"(id) {
      if (id === "srch") this.$nextTick(() => setTimeout(() => this.$refs.q?.focus({ preventScroll: true }), 60));
      if (id === "rgp") this.$nextTick(() => this.place());
      if (id !== "menu" && id !== "langsheet") this.moreOpen = false;
    },
    query() {
      this.cursor = -1;
    },
  },

  created() {
    loadDm();
    wireLayers();
    closeOnRoute(this.$router);
  },

  mounted() {
    this.onResize = () => {
      if (this.layer.open === "rgp") this.place();
    };
    window.addEventListener("resize", this.onResize, { passive: true });
    /* Any part of the page can open the bag. */
    this.openBag = () => openLayer("drawer");
    EventBus.$on("bakini:open-cart", this.openBag);
    EventBus.$on("ly:open-bag", this.openBag);
  },

  beforeUnmount() {
    window.removeEventListener("resize", this.onResize);
    EventBus.$off("bakini:open-cart", this.openBag);
    EventBus.$off("ly:open-bag", this.openBag);
  },

  methods: {
    t,
    money,
    priceView,
    catTitle,
    catTo,
    catOf,
    unitOf,
    productTo,
    openLayer,
    closeLayer,
    is(id) {
      return this.layer.open === id;
    },
    toggle(id, e) {
      toggleLayer(id, e?.currentTarget || null);
    },
    /* The collection's best seller, as its thumbnail. */
    topImg(c) {
      const top = bySells(inCat(c.id))[0];
      return top ? productImage(top, 128) : null;
    },
    /* The collection's lowest price now, in the visitor's currency. */
    fromPrice(c) {
      void this.region.currency;
      const list = inCat(c.id);
      if (!list.length) return "";
      return money(Math.min(...list.map((p) => priceView(this.shop, p).now)));
    },
    thumb(p) {
      return productImage(p, 128);
    },
    /* Under the pill, its right edge on the pill's, never within 12px of an edge. */
    place() {
      const btn = document.querySelector('[aria-controls="rgp"]');
      const el = this.$refs.rgp;
      if (!btn || !el) return;
      const r = btn.getBoundingClientRect();
      const w = el.offsetWidth || 300;
      const left = Math.max(12, Math.min(window.innerWidth - w - 12, r.right - w));
      this.rgpPos = { top: `${r.bottom + 8}px`, left: `${left}px` };
    },
    move(d) {
      const n = this.hits.length;
      if (!n) return;
      this.cursor = (this.cursor + d + n) % n;
    },
    setQuery(w) {
      this.q = w;
      this.$nextTick(() => this.$refs.q?.focus({ preventScroll: true }));
    },
    searchTo(q) {
      return { name: this.r.SHOP_PAGE, query: { search: q } };
    },
    submit() {
      if (this.cursor >= 0 && this.hits[this.cursor]) {
        this.$router.push(productTo(this.hits[this.cursor]));
        return;
      }
      const text = this.query;
      closeLayer(true);
      if (!text) return this.$emit("clear");
      this.$emit("search", { search: text, search_type: null });
    },
    /* "Order now": today's selection on the home. */
    orderNow() {
      closeLayer(true);
      const go = () => {
        const el = document.getElementById("selection");
        if (el) el.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      };
      if (document.getElementById("selection")) return go();
      this.$router.push({ path: "/" }).then(() => setTimeout(go, 400)).catch(() => {});
    },
    skip() {
      const m = document.getElementById("main") || document.querySelector("main");
      if (m) {
        m.setAttribute("tabindex", "-1");
        m.focus();
      }
    },
    catalogueRoute,
  },
};
</script>
