<!--
  Launchwell's custom-quote band (sections.json "lw-band"): in the accent tint, Get a custom quote (the hero's
  form) and Call (only when the shop has a phone).
-->
<template>
  <section class="lw-sec pt0">
    <div class="lw-wrap">
      <div class="lw-band">
        <div>
          <h2>{{ t("lw.band.h", "Not sure which package fits?") }}</h2>
          <p>{{ t("lw.band.p", "Tell us what you need. We suggest the closest service or quote a custom scope, and nothing changes in price without your agreement.") }}</p>
        </div>
        <div class="band-a">
          <a :href="quoteHref" class="lw-btn pri" @click.prevent="quote">{{ t("lw.band.quote", "Get a custom quote") }}<lw-icon name="arrow" small /></a>
          <a v-if="phone" :href="tel" class="lw-btn ghost"><lw-icon name="phone" small /><span dir="ltr">{{ phone }}</span></a>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import LwIcon from "../../../lw/LwIcon.vue";
import { shopFacts } from "../../../ly";
import { contactRoute } from "../../../lw/lw";
import { t } from "../../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwBand",
  components: { LwIcon },
  props: { variant: { type: String, default: "" }, band: { type: Boolean, default: false } },
  computed: {
    phone() {
      const f = shopFacts(this.$store.getters.getShop);
      return f.ready ? f.phone : "";
    },
    tel() {
      return "tel:" + String(this.phone).replace(/[^\d+]/g, "");
    },
    quoteHref() {
      return this.$router.resolve(contactRoute()).href;
    },
  },
  methods: {
    t,
    quote() {
      const f = document.querySelector(".lw-hero form");
      if (!f) return this.$router.push(contactRoute());
      window.scrollTo({ top: f.getBoundingClientRect().top + window.scrollY - (window.innerWidth <= 700 ? 80 : 110), behavior: "auto" });
      setTimeout(() => f.querySelector("input")?.focus({ preventScroll: true }), 300);
    },
  },
};
</script>
