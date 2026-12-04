<!--
  Contact (lead-gen.html #p-contact): "Get a free quote", the project form that really sends (Selldone's contact
  call; ?s=<service id> preselects the service), and beside it the shop's own details: its name and line, the open
  days, the website, how it replies, and its email, phone and address only when the shop has them; the map only
  with the shop's real location. When the shop wrote its own Contact page, that text shows in the box too.
-->
<template>
  <main class="ly lw-page lw-contact">
    <div class="lw-wrap lw-ph">
      <nav :aria-label="t('lw.crumbs', 'Breadcrumb')" class="lw-crumbs">
        <router-link to="/">{{ t("lw.home", "Home") }}</router-link><span>/</span><span>{{ t("lw.nav.contact", "Contact") }}</span>
      </nav>
      <h1>{{ t("lw.ct.h", "Get a free quote") }}</h1>
      <p class="lw-lead">{{ t("lw.ct.lead", "Tell us about your project. Pick a service if you know which one you need; we confirm the scope with you on a short kickoff call.") }}</p>
    </div>
    <section class="lw-sec" style="padding-top: 36px">
      <div class="lw-wrap lw-ct">
        <lw-lead-form :preselect="pre" kind="contact" />
        <div class="lw-col">
          <div class="lw-box">
            <h3 data-shop-text>{{ name }}</h3>
            <p class="mut" data-shop-text style="margin: 8px 0 18px; font-size: 15px">{{ line }}</p>
            <div v-if="own" class="lw-prose sm" data-shop-text style="margin-bottom: 18px" v-html="ownHtml"></div>
            <div class="lw-info">
              <div v-if="f.email" class="row">
                <span class="ic"><lw-icon name="mail" /></span><span><small>{{ t("lw.ct.email", "Email") }}</small><a :href="'mailto:' + f.email">{{ f.email }}</a></span>
              </div>
              <div v-if="f.phone" class="row">
                <span class="ic"><lw-icon name="phone" /></span><span><small>{{ t("lw.ct.phone", "Phone") }}</small><a :href="tel" dir="ltr">{{ f.phone }}</a></span>
              </div>
              <div v-if="f.address" class="row">
                <span class="ic"><lw-icon name="pin" /></span><span><small>{{ t("lw.ct.address", "Address") }}</small><bdi data-shop-text>{{ f.address }}</bdi></span>
              </div>
              <div v-if="days" class="row">
                <span class="ic"><lw-icon name="cal" /></span><span><small>{{ t("lw.ct.open", "Open") }}</small>{{ days }}</span>
              </div>
              <div class="row">
                <span class="ic"><lw-icon name="globe" /></span><span><small>{{ t("lw.ct.website", "Website") }}</small>{{ host }}</span>
              </div>
              <div class="row">
                <span class="ic"><lw-icon name="chat" /></span><span><small>{{ t("lw.ct.reply", "Reply") }}</small>{{ t("lw.ct.replyP", "By email, to book a kickoff call") }}</span>
              </div>
            </div>
          </div>
          <div v-if="f.location" class="lw-map"><ly-map :line="f.address" :location="f.location" :title="name" /></div>
        </div>
      </div>
    </section>
  </main>
</template>

<script>
import LwIcon from "../LwIcon.vue";
import LwLeadForm from "../LwLeadForm.vue";
import LyMap from "../../read/LyMap.vue";
import { loadDm, shopFacts } from "../../ly";
import { ownText, shopProfile } from "../../read/rd";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwContactPage",
  components: { LwIcon, LwLeadForm, LyMap },
  data: () => ({ profile: null }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    f() {
      return shopFacts(this.shop);
    },
    name() {
      const n = this.shop?.title || "";
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    line() {
      return String(this.shop?.description || "").trim() || t("lw.ftr.line", "Websites, web apps, online stores, MVPs and integrations, designed, built and cared for by one team.");
    },
    pre() {
      return String(this.$route.query.s || "");
    },
    tel() {
      return "tel:" + String(this.f.phone || "").replace(/[^\d+]/g, "");
    },
    days() {
      const d = this.f.days;
      if (!this.f.ready || !d.length) return "";
      if (this.f.everyDay) return t("lw.ct.everyDay", "Every day, Monday to Sunday");
      return d.join(", ");
    },
    host() {
      return window.location.host;
    },
    own() {
      return ownText(this.profile?.body);
    },
    ownHtml() {
      return String(this.profile?.body || "").replace(/\scontenteditable="[^"]*"/g, "");
    },
  },
  created() {
    loadDm();
    this.setPageTitle?.(t("lw.nav.contact", "Contact"));
    shopProfile(window.$storefront.name, "contact-us").then((p) => (this.profile = p));
  },
  methods: { t },
};
</script>
