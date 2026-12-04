<!--
  Launchwell's closing band (sections.json "lw-cta"): the brand panel, "Tell us about your project", two promises
  (the second from the shop's live way to pay) and the quote form.
-->
<template>
  <section class="lw-sec pt0">
    <div class="lw-wrap">
      <lw-cta-panel />
    </div>
  </section>
</template>

<script>
import LwCtaPanel from "../../../lw/LwCtaPanel.vue";

export default {
  name: "LwCta",
  components: { LwCtaPanel },
  props: { variant: { type: String, default: "" }, band: { type: Boolean, default: false } },
};
</script>
