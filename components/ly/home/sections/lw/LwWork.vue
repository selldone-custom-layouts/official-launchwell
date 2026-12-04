<!--
  Launchwell "Case studies from the blog" (sections.json "lw-work"): the shop's case-study posts, each with the
  services it links to. Hidden while the blog has none.
-->
<template>
  <section v-if="cases.length" aria-labelledby="lw-wk-h" class="lw-sec pt0">
    <div class="lw-wrap">
      <lw-sec-head
        :eyebrow="t('lw.wk.eyebrow', 'Portfolio')"
        :lead="t('lw.wk.lead', 'Each one links to the services it used, so you can order the same thing.')"
        :more="t('lw.wk.all', 'All case studies')"
        :title="t('lw.wk.h', 'Case studies from the blog')"
        :to="workTo"
        hid="lw-wk-h"
      />
      <lw-fit :count="shown.length" :max="2" :min="340">
        <lw-post-card v-for="p in shown" :key="p.id" :post="p" kind="case" />
      </lw-fit>
    </div>
  </section>
</template>

<script>
import LwFit from "../../../lw/LwFit.vue";
import LwSecHead from "../../../lw/LwSecHead.vue";
import LwPostCard from "../../../lw/LwPostCard.vue";
import { isCase, posts, workRoute } from "../../../lw/lw";
import { t } from "../../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwWork",
  components: { LwFit, LwSecHead, LwPostCard },
  props: { variant: { type: String, default: "" }, band: { type: Boolean, default: false } },
  data: () => ({ cases: [] }),
  computed: {
    /* an even row: four, two or one (three posts are two and one more on the work page) */
    shown() {
      const n = this.cases.length;
      return this.cases.slice(0, n >= 4 ? 4 : n >= 2 ? 2 : n);
    },
    workTo() {
      return workRoute();
    },
  },
  created() {
    posts().then((l) => (this.cases = l.filter(isCase)));
  },
  methods: { t },
};
</script>
