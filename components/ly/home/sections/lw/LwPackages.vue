<!--
  Launchwell "Packages" (sections.json "lw-packages"): a tab per live service area and its services as cards
  (price, saving, unit, delivery, revisions, slots, Start project / Get a quote). The row fits the count.
-->
<template>
  <section v-if="cats.length" aria-labelledby="lw-pk-h" class="lw-sec pt0">
    <div class="lw-wrap">
      <lw-sec-head
        :eyebrow="t('lw.pk.eyebrow', 'Packages')"
        :lead="t('lw.pk.lead', 'Order online like any store, or ask for a quote and we confirm the scope with you first.')"
        :more="t('lw.pk.all', 'All {n} services', { n: ly.products.length })"
        :title="t('lw.pk.h', 'Pick a service, see the price, start today.')"
        :to="servicesTo"
        hid="lw-pk-h"
      />
      <div :aria-label="t('lw.pk.area', 'Service area')" class="lw-tabs" role="group">
        <button v-for="c in cats" :key="c.id" :aria-pressed="cur === c.id ? 'true' : 'false'" class="lw-tab" type="button" @click="pick = c.id">
          <span data-shop-text>{{ catTitle(c) }}</span>
        </button>
      </div>
      <lw-fit :key="cur" :count="list.length" :max="4" :min="250">
        <lw-service-card v-for="p in list" :key="p.id" :product="p" />
      </lw-fit>
    </div>
  </section>
</template>

<script>
import LwFit from "../../../lw/LwFit.vue";
import LwSecHead from "../../../lw/LwSecHead.vue";
import LwServiceCard from "../../../lw/LwServiceCard.vue";
import { catTitle, ly } from "../../../ly";
import { areas, servicesIn, servicesRoute } from "../../../lw/lw";
import { t } from "../../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwPackages",
  components: { LwFit, LwSecHead, LwServiceCard },
  props: { variant: { type: String, default: "" }, band: { type: Boolean, default: false } },
  data: () => ({ ly, pick: null }),
  computed: {
    cats() {
      void this.ly.products;
      return areas();
    },
    cur() {
      return this.cats.some((c) => c.id === this.pick) ? this.pick : this.cats[0]?.id;
    },
    list() {
      return this.cur ? servicesIn(this.cur) : [];
    },
    servicesTo() {
      return servicesRoute();
    },
  },
  methods: { t, catTitle },
};
</script>
