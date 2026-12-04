<!--
  Work (route /work, lead-gen.html #p-work): the blog's case-study posts as cards, each with the services it
  links to. Without any, a plain empty state that points to the blog.
-->
<template>
  <main class="ly lw-page lw-work">
    <div class="lw-wrap lw-ph">
      <nav :aria-label="t('lw.crumbs', 'Breadcrumb')" class="lw-crumbs">
        <router-link to="/">{{ t("lw.home", "Home") }}</router-link><span>/</span><span>{{ t("lw.nav.work", "Work") }}</span>
      </nav>
      <h1>{{ t("lw.wk.pageH", "Case studies") }}</h1>
      <p class="lw-lead">{{ t("lw.wk.pageLead", "Projects that show how we combine our services. Each case study is written in the blog and links to the services it used.") }}</p>
    </div>
    <section class="lw-sec" style="padding-top: 40px">
      <div class="lw-wrap">
        <lw-fit v-if="cases.length" :count="cases.length" :max="2" :min="340">
          <lw-post-card v-for="p in cases" :key="p.id" :post="p" kind="case" />
        </lw-fit>
        <div v-else-if="loaded" class="lw-box lw-empty">
          <div class="ei"><lw-icon name="file" /></div>
          <h3>{{ t("lw.wk.none", "No case studies yet") }}</h3>
          <p>{{ t("lw.wk.noneP", "Case studies appear here once they are published in the blog.") }}</p>
          <router-link :to="blogTo" class="lw-btn pri">{{ t("lw.wk.toBlog", "Read the blog") }}</router-link>
        </div>
      </div>
    </section>
  </main>
</template>

<script>
import LwIcon from "../LwIcon.vue";
import LwFit from "../LwFit.vue";
import LwPostCard from "../LwPostCard.vue";
import { loadDm } from "../../ly";
import { isCase, posts } from "../lw";
import { journalRoute } from "../../../kalio/pages/kalio-journal";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwWorkPage",
  components: { LwIcon, LwFit, LwPostCard },
  data: () => ({ cases: [], loaded: false }),
  computed: {
    blogTo() {
      return journalRoute();
    },
  },
  created() {
    loadDm();
    this.setPageTitle?.(t("lw.wk.pageH", "Case studies"));
    posts().then((l) => {
      this.cases = l.filter(isCase);
      this.loaded = true;
    });
  },
  methods: { t },
};
</script>
