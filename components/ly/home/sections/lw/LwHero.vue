<!--
  Launchwell's hero (sections.json "lw-hero", lead-gen.html .hero): the brand panel over the skin's hero photo
  (a gradient keeps the words readable), the eyebrow, the headline, "Services from $X" (the lowest final price
  among the one-off services, live), the shop's line, three promises, All services and Case studies, and the quote
  form that really sends. Under it the strip of what every service states (the delivery range read from the specs).
-->
<template>
  <div class="lw-hero">
    <div class="lw-wrap">
      <div class="hero-p">
        <div class="bg"><img v-if="photo" :src="photo" alt="" fetchpriority="high" /></div>
        <div class="hero-t">
          <span class="lw-eyebrow">{{ t("lw.hero.eyebrow", "Web studio · fixed-price services") }}</span>
          <h1>
            {{ t("lw.hero.h1", "Websites and web apps that bring you") }} <em>{{ t("lw.hero.hem", "customers") }}</em>{{ t("lw.hero.h2", ", at a price you see first.") }}
          </h1>
          <router-link v-if="from" :to="servicesTo" class="from">{{ t("lw.hero.from", "Services from") }} <b>{{ from }}</b></router-link>
          <p class="lw-lead">{{ lead }}</p>
          <ul class="lw-ticks">
            <li><span class="dot"><lw-icon name="check" /></span>{{ t("lw.hero.t1", "Every service lists its scope, delivery window and revision rounds") }}</li>
            <li><span class="dot"><lw-icon name="check" /></span>{{ t("lw.hero.t2", "A kickoff call confirms the scope before any work starts") }}</li>
            <li><span class="dot"><lw-icon name="check" /></span>{{ t("lw.hero.t3", "Code, design files and accounts are yours after the final payment") }}</li>
          </ul>
          <div class="hero-links">
            <router-link :to="servicesTo" class="lw-btn lite">{{ count ? t("lw.hero.all", "See all {n} services", { n: count }) : t("lw.more.services", "All services") }}</router-link>
            <router-link :to="workTo" class="lw-btn ghost on-dk">{{ t("lw.hero.cases", "Case studies") }}</router-link>
          </div>
        </div>
        <lw-lead-form kind="hero" />
      </div>
      <div class="lw-strip">
        <div>
          <span class="ic"><lw-icon name="tag" /></span><span><b>{{ t("lw.strip.price", "Price on every service") }}</b><small>{{ t("lw.strip.priceP", "Pay at checkout or ask for a quote") }}</small></span>
        </div>
        <div>
          <span class="ic"><lw-icon name="clock" /></span
          ><span
            ><b>{{ t("lw.strip.window", "Delivery window listed") }}</b
            ><small>{{ range ? t("lw.strip.windowP", "From {min} to {max}", range) : t("lw.strip.windowP0", "On every service page") }}</small></span
          >
        </div>
        <div>
          <span class="ic"><lw-icon name="rev" /></span><span><b>{{ t("lw.strip.rev", "Revision rounds stated") }}</b><small>{{ t("lw.strip.revP", "Known before you order") }}</small></span>
        </div>
        <div>
          <span class="ic"><lw-icon name="shield" /></span
          ><span
            ><b>{{ t("lw.strip.support", "Support after launch") }}</b><small>{{ allSupport ? t("lw.strip.supportP", "Included with each service") : t("lw.strip.supportP0", "Listed on each service") }}</small></span
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import LwIcon from "../../../lw/LwIcon.vue";
import LwLeadForm from "../../../lw/LwLeadForm.vue";
import { ly } from "../../../ly";
import { slotPhoto } from "../../../ly-photos";
import { deliveryRange, fromPrice, servicesRoute, spec, workRoute } from "../../../lw/lw";
import { currentCurrency } from "../../../../region-switcher/region";
import { t } from "../../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwHero",
  components: { LwIcon, LwLeadForm },
  props: { variant: { type: String, default: "" }, band: { type: Boolean, default: false } },
  data: () => ({ ly }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    photo() {
      return slotPhoto("hero");
    },
    from() {
      void currentCurrency();
      return this.ly.ready ? fromPrice(this.shop) : "";
    },
    count() {
      return this.ly.products.length;
    },
    shopName() {
      const n = this.shop?.title || "";
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    lead() {
      const d = String(this.shop?.description || "").trim();
      return d || t("lw.hero.lead", "{shop} is a web studio: websites, web apps, online stores, MVPs and integrations, designed, built and cared for by one team.", { shop: this.shopName });
    },
    range() {
      return deliveryRange(this.ly.products);
    },
    allSupport() {
      return this.ly.products.length > 0 && this.ly.products.every((p) => spec(p, "support"));
    },
    servicesTo() {
      return servicesRoute();
    },
    workTo() {
      return workRoute();
    },
  },
  methods: { t },
};
</script>
