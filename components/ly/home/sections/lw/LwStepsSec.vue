<!-- Launchwell "How it works" (sections.json "lw-steps"): the four steps and About <shop>. -->
<template>
  <section aria-labelledby="lw-st-h" class="lw-sec pt0">
    <div class="lw-wrap">
      <lw-sec-head :eyebrow="t('lw.st.eyebrow', 'How it works')" :more="t('lw.st.about', 'About {shop}', { shop: shopName })" :title="t('lw.st.h', 'Four steps, the same for every project.')" :to="aboutTo" hid="lw-st-h" />
      <lw-steps />
    </div>
  </section>
</template>

<script>
import LwSecHead from "../../../lw/LwSecHead.vue";
import LwSteps from "../../../lw/LwSteps.vue";
import { t } from "../../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwStepsSec",
  components: { LwSecHead, LwSteps },
  props: { variant: { type: String, default: "" }, band: { type: Boolean, default: false } },
  computed: {
    shopName() {
      const n = this.$store.getters.getShop?.title || "";
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    aboutTo() {
      return { name: window.$storefront.routes.SHOP_PROFILE_PAGE_ABOUT_US };
    },
  },
  methods: { t },
};
</script>
