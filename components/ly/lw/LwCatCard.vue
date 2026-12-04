<!--
  A service area card (lead-gen.html .cat): the area's photo (the skin's col-<slug>, else the category's own image),
  its name, its own description, and "<n> services · from $X" from the live services.
-->
<template>
  <router-link :to="to" class="lw-cat">
    <span class="im"><img v-if="img" :src="img" alt="" loading="lazy" /></span>
    <span class="tx">
      <h3 data-shop-text>{{ title }}</h3>
      <p v-if="desc" data-shop-text>{{ desc }}</p>
      <span class="lw-cf">{{ line }}<lw-icon name="arrow" small /></span>
    </span>
  </router-link>
</template>

<script>
import LwIcon from "./LwIcon.vue";
import { catImage, catTitle, catTo, priceView } from "../ly";
import { collectionPhoto } from "../ly-photos";
import { servicesIn , cash as money } from "./lw";
import { currentCurrency } from "../../region-switcher/region";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LwCatCard",
  components: { LwIcon },
  props: { cat: { type: Object, required: true } },
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    to() {
      return catTo(this.cat);
    },
    title() {
      return catTitle(this.cat);
    },
    img() {
      return collectionPhoto(this.cat) || catImage(this.cat, 512);
    },
    desc() {
      return String(this.cat.description || "").replace(/<[^>]*>/g, " ").trim();
    },
    list() {
      return servicesIn(this.cat.id);
    },
    line() {
      void currentCurrency();
      const n = this.list.length;
      const prices = this.list.map((p) => priceView(this.shop, p).now).filter((x) => x > 0);
      const count = t("lw.cat.n", { one: "{n} service", other: "{n} services" }, { n });
      return prices.length ? t("lw.cat.line", "{count} · from {price}", { count, price: money(Math.min(...prices)) }) : count;
    },
  },
};
</script>
