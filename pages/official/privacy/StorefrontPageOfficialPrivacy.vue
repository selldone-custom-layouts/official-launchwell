<!--
  The shop's privacy page (LyLegal: the shop's own text when it has
  written one, else sample copy from its facts, labelled as sample).
-->
<template>
  <!-- Launchwell (lead-gen.html) -->
  <lw-legal-page kind="privacy" />
</template>

<script lang="ts">
import LwLegalPage from "@app-storefront/components/ly/lw/pages/LwLegalPage.vue";
import LyLegal from "@app-storefront/components/ly/read/LyLegal.vue";

export default {
  name: "StorefrontPageOfficialPrivacy",
  components: { LwLegalPage, LyLegal },
};
</script>
