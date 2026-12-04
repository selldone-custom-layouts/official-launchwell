<!--
  About (lead-gen.html #p-about): the studio's headline and the shop's own line beside the about photo; the shop's
  own About page text when it wrote one; the four steps; the live service areas; and two ways to start (every
  service, or the shop's discovery service when it sells one, else a quote).
-->
<template>
  <main class="ly lw-page lw-about">
    <div class="lw-wrap lw-ph">
      <div class="lw-split">
        <div>
          <nav :aria-label="t('lw.crumbs', 'Breadcrumb')" class="lw-crumbs">
            <router-link to="/">{{ t("lw.home", "Home") }}</router-link><span>/</span><span>{{ t("lw.nav.about", "About") }}</span>
          </nav>
          <span class="lw-eyebrow">{{ t("lw.ab.eyebrow", "About {shop}", { shop: name }) }}</span>
          <h1 style="margin-top: 12px">{{ t("lw.ab.h", "Clear services, weekly progress, everything handed over.") }}</h1>
          <p class="lw-lead" data-shop-text>{{ line }}</p>
        </div>
        <div class="ph-im"><img v-if="photo" :src="photo" alt="" /></div>
      </div>
    </div>
    <section v-if="html" class="lw-sec" style="padding-top: 56px">
      <div class="lw-wrap lw-readcol lw-prose" data-shop-text v-html="html"></div>
    </section>
    <section :class="['lw-sec', { pt0: html }]" :style="html ? '' : 'padding-top: 56px'">
      <div class="lw-wrap">
        <lw-sec-head :eyebrow="t('lw.ab.howEyebrow', 'How we work')" :title="t('lw.ab.howH', 'Every project follows the same four steps')" />
        <lw-steps about />
      </div>
    </section>
    <section v-if="cats.length" class="lw-sec pt0">
      <div class="lw-wrap">
        <lw-sec-head :eyebrow="t('lw.ab.areasEyebrow', 'Our service areas')" :more="t('lw.more.services', 'All services')" :title="t('lw.ab.areasH', 'What you can order')" :to="servicesTo" />
        <lw-fit :count="cats.length" :max="3" :min="300" no-wide>
          <lw-cat-card v-for="c in cats" :key="c.id" :cat="c" />
        </lw-fit>
      </div>
    </section>
    <section class="lw-sec pt0">
      <div class="lw-wrap">
        <lw-sec-head :eyebrow="t('lw.ab.startEyebrow', 'How to start')" :title="t('lw.ab.startH', 'Two easy ways to begin')" />
        <div class="lw-vals">
          <div class="lw-start a">
            <h3>{{ t("lw.ab.orderH", "Order a service") }}</h3>
            <p>{{ t("lw.ab.orderP", "If you already know what you need, pick the service, choose any options and check out. We will contact you to book the kickoff call.") }}</p>
            <router-link :to="servicesTo" class="lw-btn lite">{{ t("lw.lf.browse", "Browse services") }}</router-link>
          </div>
          <div class="lw-start b">
            <template v-if="discovery">
              <h3 data-shop-text>{{ t("lw.ab.disH", "Start with {name}", { name: discovery.title }) }}</h3>
              <p data-shop-text>{{ disLine }}</p>
              <router-link :to="productTo(discovery)" class="lw-btn ink">{{ t("lw.sv.see", "See {name}", { name: discovery.title }) }}</router-link>
            </template>
            <template v-else>
              <h3>{{ t("lw.ab.quoteH", "Ask for a quote") }}</h3>
              <p>{{ t("lw.ab.quoteP", "If you have an idea but not a plan, tell us about it. We suggest the closest service or quote a custom scope.") }}</p>
              <router-link :to="contactTo" class="lw-btn ink">{{ t("lw.hdr.quote", "Get a free quote") }}</router-link>
            </template>
          </div>
        </div>
        <p class="lw-note">{{ t("lw.ab.note", "Not sure which service fits? Order the closest one. We confirm the scope on the kickoff call, and nothing changes in price without your agreement.") }}</p>
      </div>
    </section>
  </main>
</template>

<script>
import LwFit from "../LwFit.vue";
import LwSecHead from "../LwSecHead.vue";
import LwSteps from "../LwSteps.vue";
import LwCatCard from "../LwCatCard.vue";
import { loadDm, ly, productTo } from "../../ly";
import { slotPhoto } from "../../ly-photos";
import { ownText, shopProfile } from "../../read/rd";
import { areas, contactRoute, services, servicesRoute, spec } from "../lw";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwAboutPage",
  components: { LwFit, LwSecHead, LwSteps, LwCatCard },
  data: () => ({ ly, profile: null }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    name() {
      const n = this.shop?.title || "";
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    line() {
      return String(this.shop?.description || "").trim() || t("lw.ftr.line", "Websites, web apps, online stores, MVPs and integrations, designed, built and cared for by one team.");
    },
    photo() {
      return slotPhoto("about");
    },
    html() {
      const b = this.profile?.body;
      return ownText(b) ? String(b).replace(/\scontenteditable="[^"]*"/g, "") : "";
    },
    cats() {
      void this.ly.products;
      return areas();
    },
    discovery() {
      void this.ly.products;
      return services().find((p) => /discovery/i.test(p.title) && p.quantity > 0) || null;
    },
    disLine() {
      return this.discovery ? spec(this.discovery, "deliverables") : "";
    },
    servicesTo() {
      return servicesRoute();
    },
    contactTo() {
      return contactRoute();
    },
  },
  created() {
    loadDm();
    this.setPageTitle?.(t("lw.nav.about", "About"));
    shopProfile(window.$storefront.name, "about-us").then((p) => (this.profile = p));
  },
  methods: { t, productTo },
};
</script>
