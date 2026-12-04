<!--
  Terms and Privacy (lead-gen.html #p-terms, #p-privacy): the shop's own page text (Selldone › Shop › Profile)
  in one reading column, with "On this page" built from its headings (a sticky index on desktop). Without a page
  of its own, an honest empty state that points to Contact.
-->
<template>
  <main class="ly lw-page lw-legal-page">
    <div class="lw-wrap lw-ph">
      <nav :aria-label="t('lw.crumbs', 'Breadcrumb')" class="lw-crumbs">
        <router-link to="/">{{ t("lw.home", "Home") }}</router-link><span>/</span><span>{{ crumb }}</span>
      </nav>
      <h1>{{ title }}</h1>
      <p class="lw-lead">{{ lead }}</p>
    </div>
    <section class="lw-sec" style="padding-top: 40px">
      <div v-if="html" :class="['lw-wrap', index.length > 1 ? 'lw-legal' : '']">
        <aside v-if="index.length > 1" class="lw-toc">
          <b>{{ t("lw.legal.onPage", "On this page") }}</b>
          <a v-for="h in index" :key="h.id" :href="'#' + h.id" @click.prevent="jump(h.id)">{{ h.title }}</a>
        </aside>
        <article :class="['lw-prose', { 'lw-readcol': index.length <= 1 }]" data-shop-text style="max-width: 760px" v-html="html"></article>
      </div>
      <div v-else-if="loaded" class="lw-wrap">
        <div class="lw-box lw-empty">
          <div class="ei"><lw-icon name="file" /></div>
          <h3>{{ t("lw.legal.none", "This page is not published yet") }}</h3>
          <p>{{ t("lw.legal.noneP", "Ask us anything about it and we answer by email.") }}</p>
          <router-link :to="contactTo" class="lw-btn pri">{{ t("lw.nav.contact", "Contact") }}</router-link>
        </div>
      </div>
    </section>
  </main>
</template>

<script>
import LwIcon from "../LwIcon.vue";
import { ownText, shopProfile } from "../../read/rd";
import { contactRoute } from "../lw";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwLegalPage",
  components: { LwIcon },
  props: { kind: { type: String, default: "terms" } },
  data: () => ({ profile: null, loaded: false }),
  computed: {
    shopName() {
      const n = this.$store.getters.getShop?.title || "";
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    title() {
      return this.kind === "privacy" ? t("lw.legal.privacyH", "Privacy policy") : t("lw.legal.termsH", "Terms of service");
    },
    crumb() {
      return this.kind === "privacy" ? t("lw.ftr.privacy", "Privacy") : t("lw.nav.terms", "Terms");
    },
    lead() {
      return this.kind === "privacy"
        ? t("lw.legal.privacyLead", "What personal data {shop} collects, why, and what rights you have.", { shop: this.shopName })
        : t("lw.legal.termsLead", "How {shop} provides its services.", { shop: this.shopName });
    },
    /* the shop's text with an id on every heading (the index jumps to them) */
    html() {
      const body = this.profile?.body;
      if (!ownText(body)) return "";
      let i = 0;
      return String(body)
        .replace(/\scontenteditable="[^"]*"/g, "")
        .replace(/<h2(\s[^>]*)?>/gi, () => `<h2 id="lw-h${i++}">`);
    },
    index() {
      const out = [];
      const re = /<h2 id="(lw-h\d+)">([\s\S]*?)<\/h2>/gi;
      let m;
      while ((m = re.exec(this.html))) out.push({ id: m[1], title: m[2].replace(/<[^>]*>/g, "").replace(/^\s*\d+\.\s*/, "").trim() });
      return out;
    },
    contactTo() {
      return contactRoute();
    },
  },
  created() {
    this.setPageTitle?.(this.title);
    shopProfile(window.$storefront.name, this.kind).then((p) => {
      this.profile = p;
      this.loaded = true;
    });
  },
  methods: {
    t,
    jump(id) {
      const h = document.getElementById(id);
      if (h) window.scrollTo({ top: h.getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" });
    },
  },
};
</script>
