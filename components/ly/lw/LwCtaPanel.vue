<!-- The closing brand panel with the quote form (lead-gen.html .cta). -->
<template>
  <div class="lw-cta">
    <div>
      <span class="lw-eyebrow on-dk">{{ t("lw.cta.eyebrow", "Ready when you are") }}</span>
      <h2>{{ t("lw.cta.h", "Tell us about your project.") }}</h2>
      <p class="lw-lead">{{ t("lw.cta.lead", "Not sure which service fits? Send the form. We suggest the closest one, and nothing changes in price without your agreement.") }}</p>
      <ul class="lw-ticks">
        <li><span class="dot"><lw-icon name="check" /></span>{{ t("lw.cta.t1", "We reply by email to book a short kickoff call") }}</li>
        <li v-if="pay"><span class="dot"><lw-icon name="check" /></span>{{ pay }}</li>
      </ul>
    </div>
    <lw-lead-form kind="cta" />
  </div>
</template>

<script>
import LwIcon from "./LwIcon.vue";
import LwLeadForm from "./LwLeadForm.vue";
import { payLine } from "./lw";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LwCtaPanel",
  components: { LwIcon, LwLeadForm },
  computed: {
    pay() {
      return payLine(this.$store.getters.getShop);
    },
  },
  methods: { t },
};
</script>
