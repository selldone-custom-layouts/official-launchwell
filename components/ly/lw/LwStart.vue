<!--
  "Start project": the real add to cart (the base's buy queue, kalio-basket). Once the service is in the cart the
  button reads "In your cart" and opens the cart; a service with packages to choose opens its page; a fully booked
  one says so. A short notice "<service> added to cart · View cart" answers the click (the mockup's toast).
-->
<template>
  <button v-if="soldOut && !q" class="lw-btn" disabled type="button">{{ t("lw.card.booked", "Fully booked") }}</button>
  <router-link v-else-if="choose" :class="['lw-btn', 'pri', { sm }]" :to="productTo">{{ t("lw.card.choose", "Choose a package") }}</router-link>
  <router-link v-else-if="q" :class="['lw-btn', 'in', { sm }]" :to="cartTo"><lw-icon name="check" small />{{ t("lw.card.inCart", "In your cart") }}</router-link>
  <button v-else :aria-label="t('lw.card.startAria', 'Start {name}: add it to the cart', { name: product.title })" :class="['lw-btn', 'pri', { sm }]" type="button" @click.prevent.stop="start">
    {{ label || t("lw.card.start", "Start project") }}
  </button>
</template>

<script>
import BuyMixin from "../../bakini/bakini-buy";
import LwIcon from "./LwIcon.vue";
import { toast } from "./lw";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LwStart",
  components: { LwIcon },
  mixins: [BuyMixin],
  props: {
    product: { type: Object, required: true },
    label: { type: String, default: "" },
    sm: { type: Boolean, default: false },
  },
  computed: {
    q() {
      return this.choose ? 0 : this.shown || 0;
    },
    cartTo() {
      return { name: window.$storefront.routes.BASKET_PAGE, params: { type: this.product.type || "SERVICE" } };
    },
  },
  methods: {
    t,
    start() {
      this.add();
      toast(t("lw.toast.added", "{name} added to cart", { name: this.product.title }));
    },
  },
};
</script>
