<!--
  The blog (lead-gen.html #p-blog): every post of the shop (Selldone's demo posts left out), newest first, with tabs
  All posts / Case studies / Guides when the blog has both kinds; the row fits the count.
-->
<template>
  <main class="ly lw-page lw-blog">
    <div class="lw-wrap lw-ph">
      <nav :aria-label="t('lw.crumbs', 'Breadcrumb')" class="lw-crumbs">
        <router-link to="/">{{ t("lw.home", "Home") }}</router-link><span>/</span><span>{{ t("lw.nav.blog", "Blog") }}</span>
      </nav>
      <h1>{{ t("lw.blog.h", "Blog") }}</h1>
      <p class="lw-lead">{{ t("lw.blog.lead", "Case studies and plain guides on building websites, stores and web apps.") }}</p>
    </div>
    <section class="lw-sec" style="padding-top: 32px">
      <div class="lw-wrap">
        <div v-if="cases.length && guides.length" :aria-label="t('lw.blog.filter', 'Filter posts')" class="lw-tabs" role="group">
          <button v-for="tb in tabs" :key="tb.k" :aria-pressed="kind === tb.k ? 'true' : 'false'" class="lw-tab" type="button" @click="kind = tb.k">
            {{ tb.label }}<span class="n">{{ tb.n }}</span>
          </button>
        </div>
        <lw-fit v-if="list.length" :key="kind" :count="list.length" :max="3" :min="290">
          <lw-post-card v-for="p in list" :key="p.id" :post="p" />
        </lw-fit>
        <div v-else-if="loaded" class="lw-box lw-empty">
          <div class="ei"><lw-icon name="file" /></div>
          <h3>{{ t("lw.blog.none", "No posts yet") }}</h3>
          <p>{{ t("lw.blog.noneP", "Posts appear here once the studio publishes them.") }}</p>
          <router-link :to="{ name: 'LwServices' }" class="lw-btn pri">{{ t("lw.lf.browse", "Browse services") }}</router-link>
        </div>
      </div>
    </section>
  </main>
</template>

<script>
import LwIcon from "../LwIcon.vue";
import LwFit from "../LwFit.vue";
import LwPostCard from "../LwPostCard.vue";
import { isCase, posts } from "../lw";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwBlogPage",
  components: { LwIcon, LwFit, LwPostCard },
  data: () => ({ all: [], loaded: false, kind: "all" }),
  computed: {
    cases() {
      return this.all.filter(isCase);
    },
    guides() {
      return this.all.filter((p) => !isCase(p));
    },
    tabs() {
      return [
        { k: "all", label: t("lw.blog.all", "All posts"), n: this.all.length },
        { k: "case", label: t("lw.ftr.cases", "Case studies"), n: this.cases.length },
        { k: "guide", label: t("lw.blog.guides", "Guides"), n: this.guides.length },
      ];
    },
    list() {
      return this.kind === "case" ? this.cases : this.kind === "guide" ? this.guides : this.all;
    },
  },
  created() {
    this.setPageTitle?.(t("lw.blog.h", "Blog"));
    posts().then((l) => {
      this.all = l;
      this.loaded = true;
    });
  },
  methods: { t },
};
</script>
