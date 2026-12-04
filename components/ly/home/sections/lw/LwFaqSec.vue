<!-- Launchwell "Questions before you order" (sections.json "lw-faq"): the shop's first four questions; hidden without any. -->
<template>
  <section v-show="has" aria-labelledby="lw-fq-h" class="lw-sec pt0">
    <div class="lw-wrap lw-faq-wrap">
      <div>
        <span class="lw-eyebrow">{{ t("lw.fq.eyebrow", "FAQ") }}</span>
        <h2 id="lw-fq-h">{{ t("lw.fq.h", "Questions before you order") }}</h2>
        <p class="lw-lead">{{ t("lw.fq.lead", "Short answers about ordering, payment and projects.") }}</p>
        <router-link :to="faqTo" class="lw-more">{{ t("lw.fq.all", "All questions") }}<lw-icon name="arrow" small /></router-link>
      </div>
      <lw-faq :limit="4" @loaded="has = $event > 0" />
    </div>
  </section>
</template>

<script>
import LwIcon from "../../../lw/LwIcon.vue";
import LwFaq from "../../../lw/LwFaq.vue";
import { faqRoute } from "../../../lw/lw";
import { t } from "../../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwFaqSec",
  components: { LwIcon, LwFaq },
  props: { variant: { type: String, default: "" }, band: { type: Boolean, default: false } },
  data: () => ({ has: false }),
  computed: {
    faqTo() {
      return faqRoute();
    },
  },
  methods: { t },
};
</script>
