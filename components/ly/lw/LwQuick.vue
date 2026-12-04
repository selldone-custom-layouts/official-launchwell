<!--
  The quick contact (lead-gen.html .qc): a floating pill on desktop, a sticky bar on phones: Get a quote (the
  home's hero form, else Contact) and Call when the shop has a phone. It steps aside while any quote form is on
  screen (it would cover the form's Send button) and is hidden on the cart, checkout and Contact. Then the toast
  that answers "Start project" (<service> added to cart · View cart).
-->
<template>
  <div class="ly lw-float">
    <div v-if="show" :class="['lw-qc', { off: lw.formsOnScreen > 0 || !!layer.open, solo: !phone }]" :aria-label="t('lw.qc.aria', 'Quick contact')" role="region">
      <a :href="quoteHref" class="lw-btn pri" @click.prevent="quote">{{ t("lw.qc.quote", "Get a quote") }}</a>
      <a v-if="phone" :href="tel" class="lw-btn ghost"><lw-icon name="phone" small />{{ t("lw.qc.call", "Call") }}</a>
    </div>
    <div :class="['lw-toast', { show: !!lw.toast }]" aria-live="polite" role="status">
      <span>{{ lw.toast }}</span><router-link :to="cartTo">{{ t("lw.toast.view", "View cart") }}</router-link>
    </div>
  </div>
</template>

<script>
import LwIcon from "./LwIcon.vue";
import { layer, shopFacts } from "../ly";
import { contactRoute, lw } from "./lw";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LwQuick",
  components: { LwIcon },
  data: () => ({ lw, layer }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    phone() {
      const f = shopFacts(this.shop);
      return f.ready ? f.phone : "";
    },
    tel() {
      return "tel:" + String(this.phone || "").replace(/[^\d+]/g, "");
    },
    r() {
      return window.$storefront.routes;
    },
    show() {
      const n = String(this.$route?.name || "");
      return ![this.r.BASKET_PAGE, this.r.SHOP_CONTACT_US].includes(n) && !/basket|order|checkout|User|Account/i.test(n);
    },
    quoteHref() {
      return this.$router.resolve(this.quoteTo).href;
    },
    quoteTo() {
      return contactRoute();
    },
    cartTo() {
      return { name: this.r.BASKET_PAGE, params: { type: "SERVICE" } };
    },
  },
  watch: {
    show: {
      handler(v) {
        document.documentElement.classList.toggle("lw-has-qc", !!v);
      },
      immediate: true,
    },
  },
  methods: {
    t,
    /* on the home, the quote goes to the hero's form (the mockup), elsewhere to Contact */
    quote(e) {
      const f = document.querySelector(".lw-hero form");
      void e;
      if (!f) return this.$router.push(this.quoteTo);
      const top = f.getBoundingClientRect().top + window.scrollY - (window.innerWidth <= 700 ? 80 : 110);
      window.scrollTo({ top, behavior: "auto" });
      setTimeout(() => f.querySelector("input")?.focus({ preventScroll: true }), 300);
    },
  },
};
</script>
