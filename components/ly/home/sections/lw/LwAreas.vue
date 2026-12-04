<!-- Launchwell "What we do" (sections.json "lw-areas"): the live service areas as cards; the row fits the count. -->
<template>
  <section v-if="cats.length" aria-labelledby="lw-areas-h" class="lw-sec">
    <div class="lw-wrap">
      <lw-sec-head :eyebrow="t('lw.areas.eyebrow', 'What we do')" :more="t('lw.more.services', 'All services')" :title="title" :to="servicesTo" hid="lw-areas-h" />
      <lw-fit :count="cats.length" :max="3" :min="300" no-wide>
        <lw-cat-card v-for="c in cats" :key="c.id" :cat="c" />
      </lw-fit>
    </div>
  </section>
</template>

<script>
import LwFit from "../../../lw/LwFit.vue";
import LwSecHead from "../../../lw/LwSecHead.vue";
import LwCatCard from "../../../lw/LwCatCard.vue";
import { ly } from "../../../ly";
import { areas, countWord, servicesRoute } from "../../../lw/lw";
import { t } from "../../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwAreas",
  components: { LwFit, LwSecHead, LwCatCard },
  props: { variant: { type: String, default: "" }, band: { type: Boolean, default: false } },
  data: () => ({ ly }),
  computed: {
    cats() {
      void this.ly.products;
      return areas();
    },
    title() {
      const n = this.cats.length;
      return n === 1 ? t("lw.areas.h1", "One service area, one team.") : t("lw.areas.h", "{w} service areas, one team.", { w: countWord(n) });
    },
    servicesTo() {
      return servicesRoute();
    },
  },
  methods: { t },
};
</script>
