<!-- Launchwell "Client reviews" (sections.json "lw-reviews"): real product reviews; hidden when there are none. -->
<template>
  <lw-reviews />
</template>

<script>
import LwReviews from "../../../lw/LwReviews.vue";

export default {
  name: "LwReviewsSec",
  components: { LwReviews },
  props: { variant: { type: String, default: "" }, band: { type: Boolean, default: false } },
};
</script>
