<!--
  A section's head (lead-gen.html .sec-h): the eyebrow, the heading, an optional lead, and the "more" pill link
  to the section's own page.
-->
<template>
  <div class="lw-sech">
    <div>
      <span v-if="eyebrow" class="lw-eyebrow">{{ eyebrow }}</span>
      <h2 :id="hid">{{ title }}</h2>
      <p v-if="lead" class="lw-lead">{{ lead }}</p>
    </div>
    <router-link v-if="to && more" :to="to" class="lw-more">{{ more }}<lw-icon name="arrow" small /></router-link>
  </div>
</template>

<script>
import LwIcon from "./LwIcon.vue";

export default {
  name: "LwSecHead",
  components: { LwIcon },
  props: {
    eyebrow: { type: String, default: "" },
    title: { type: String, required: true },
    lead: { type: String, default: "" },
    more: { type: String, default: "" },
    to: { type: [Object, String], default: null },
    hid: { type: String, default: undefined },
  },
};
</script>
