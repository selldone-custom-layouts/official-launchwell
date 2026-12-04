<!--
  FAQ (lead-gen.html #p-faq): the shop's own questions with topic tabs (its FAQ tags), then "Still have a
  question?" to Contact. Without questions, only that box.
-->
<template>
  <main class="ly lw-page lw-faqpage">
    <div class="lw-wrap lw-ph">
      <nav :aria-label="t('lw.crumbs', 'Breadcrumb')" class="lw-crumbs">
        <router-link to="/">{{ t("lw.home", "Home") }}</router-link><span>/</span><span>{{ t("lw.nav.faq", "FAQ") }}</span>
      </nav>
      <h1>{{ t("lw.faq.h", "Frequently asked questions") }}</h1>
      <p class="lw-lead">{{ t("lw.faq.lead", "Ordering, payment, projects and support.") }}</p>
    </div>
    <section class="lw-sec" style="padding-top: 32px">
      <div class="lw-wrap" style="max-width: 960px">
        <lw-faq tabs />
        <div class="lw-box lw-empty" style="margin-top: 28px">
          <div class="ei"><lw-icon name="chat" /></div>
          <h3>{{ t("lw.faq.still", "Still have a question?") }}</h3>
          <p>{{ t("lw.faq.stillP", "Send it with the quote form and we answer by email.") }}</p>
          <router-link :to="contactTo" class="lw-btn pri">{{ t("lw.faq.ask", "Ask us") }}</router-link>
        </div>
      </div>
    </section>
  </main>
</template>

<script>
import LwIcon from "../LwIcon.vue";
import LwFaq from "../LwFaq.vue";
import { contactRoute } from "../lw";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwFaqPage",
  components: { LwIcon, LwFaq },
  computed: {
    contactTo() {
      return contactRoute();
    },
  },
  created() {
    this.setPageTitle?.(t("lw.faq.h", "Frequently asked questions"));
  },
  methods: { t },
};
</script>
