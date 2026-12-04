<!--
  The four steps every project follows (lead-gen.html .steps): the Layout's own words, no numbers about the shop.
  `about` uses the About page's longer lines.
-->
<template>
  <div class="lw-steps">
    <div v-for="(s, i) in steps" :key="s.h" class="lw-step">
      <div class="no">{{ i + 1 }}</div>
      <h3>{{ s.h }}</h3>
      <p>{{ s.p }}</p>
    </div>
  </div>
</template>

<script>
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LwSteps",
  props: { about: { type: Boolean, default: false } },
  computed: {
    steps() {
      return this.about
        ? [
            { h: t("lw.st.h1", "Discover"), p: t("lw.st.a1", "After you order, we book a kickoff call. We confirm goals, scope, content and access, and agree on milestones.") },
            { h: t("lw.st.h2", "Design"), p: t("lw.st.a2", "We design the key screens first, usually for phones and then for larger screens. You review them before we build.") },
            { h: t("lw.st.h3", "Build"), p: t("lw.st.a3", "We build in short cycles and share a staging link so you can see real progress.") },
            { h: t("lw.st.h4", "Launch"), p: t("lw.st.a4", "We test, launch and stay on hand during the support period. When the final payment is made, the code, design files and accounts are yours.") },
          ]
        : [
            { h: t("lw.st.h1", "Discover"), p: t("lw.st.p1", "After you order, we book a kickoff call to confirm goals, scope, content, access and milestones.") },
            { h: t("lw.st.h2", "Design"), p: t("lw.st.p2", "We design the key screens first, for phones and then larger screens. You review and use your revision rounds.") },
            { h: t("lw.st.h3", "Build"), p: t("lw.st.p3", "We build in short cycles and share a staging link, so you see real progress, not just status updates.") },
            { h: t("lw.st.h4", "Launch"), p: t("lw.st.p4", "We test, launch and stay on hand for the support period. After the final payment, everything is yours.") },
          ];
    },
  },
};
</script>
