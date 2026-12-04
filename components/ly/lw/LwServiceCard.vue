<!--
  The service card (lead-gen.html .sc): the service's photo with "Fully booked" or "Save $X" and the shop's own
  badge; the area; the name; its deliverables (spec); delivery window and revisions (spec); the final price, the
  price before and the unit; the open slots (stock); Start project (the real add to cart) and Get a quote (Contact
  with the service preselected). Live data only.
-->
<template>
  <article class="lw-sc" :data-cat="product.category_id">
    <router-link :aria-label="product.title" :to="to" class="im">
      <img v-if="img" :src="img" alt="" loading="lazy" />
      <span v-if="soldOut" class="lw-chip dk">{{ t("lw.card.booked", "Fully booked") }}</span>
      <span v-else-if="pv.save > 0" class="lw-chip ac">{{ t("lw.card.save", "Save {amount}", { amount: money(pv.save) }) }}</span>
      <span v-if="badge" class="lw-chip pop" data-shop-text>{{ badge }}</span>
    </router-link>
    <div class="b">
      <span v-if="!noCat" class="cat-n" data-shop-text>{{ area }}</span>
      <h3><router-link :to="to" data-shop-text>{{ product.title }}</router-link></h3>
      <p v-if="deliverables" class="lw-dl" data-shop-text>{{ deliverables }}</p>
      <div v-if="delivery || revisions" class="lw-meta">
        <span v-if="delivery"><lw-icon name="clock" small /><span data-shop-text>{{ delivery }}</span></span>
        <span v-if="revisions"><lw-icon name="rev" small /><span data-shop-text>{{ revisions }}</span></span>
      </div>
      <div class="lw-price">
        <b>{{ money(pv.now) }}</b><s v-if="pv.save > 0">{{ money(pv.was) }}</s><small v-if="unit" data-shop-text>{{ unit }}</small>
      </div>
      <span :class="['lw-slots', { out: soldOut }]">{{ slots }}</span>
      <div class="lw-acts">
        <lw-start :product="product" />
        <router-link :to="quoteTo" class="lw-btn ghost">{{ t("lw.card.quote", "Get a quote") }}</router-link>
      </div>
    </div>
  </article>
</template>

<script>
import LwIcon from "./LwIcon.vue";
import LwStart from "./LwStart.vue";
import { priceView, productImage, productTo, ly } from "../ly";
import { areaName, badgeOf, contactRoute, slotsLine, soldOut, spec, unitLabel , cash as money } from "./lw";
import { currentCurrency } from "../../region-switcher/region";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LwServiceCard",
  components: { LwIcon, LwStart },
  props: {
    product: { type: Object, required: true },
    noCat: { type: Boolean, default: false },
  },
  data: () => ({ ly }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    pv() {
      void currentCurrency();
      return priceView(this.shop, this.product);
    },
    img() {
      return productImage(this.product);
    },
    to() {
      return productTo(this.product);
    },
    quoteTo() {
      return contactRoute(this.product);
    },
    area() {
      void this.ly.cats;
      return areaName(this.product);
    },
    badge() {
      return badgeOf(this.product);
    },
    soldOut() {
      return soldOut(this.product);
    },
    slots() {
      return slotsLine(this.product);
    },
    unit() {
      return unitLabel(this.product);
    },
    deliverables() {
      return spec(this.product, "deliverables");
    },
    delivery() {
      return spec(this.product, "delivery");
    },
    revisions() {
      return spec(this.product, "revisions");
    },
  },
  methods: { t, money },
};
</script>
