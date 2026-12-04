<!--
  Search results (the header's search, ?search=…): the live services whose name, area or specs hold every word,
  as service cards in a row that fits the count, with the search field to try again. Nothing found: an honest
  empty state with Every service and a quote.
-->
<template>
  <main class="ly lw-page lw-search">
    <div class="lw-wrap lw-ph">
      <nav :aria-label="t('lw.crumbs', 'Breadcrumb')" class="lw-crumbs">
        <router-link to="/">{{ t("lw.home", "Home") }}</router-link><span>/</span><span>{{ t("lw.sr.crumb", "Search") }}</span>
      </nav>
      <h1>{{ t("lw.sr.h", "Results for “{q}”", { q: query }) }}</h1>
      <form class="lw-srch" role="search" @submit.prevent="go">
        <lw-icon name="search" />
        <input v-model="q" :aria-label="t('lw.sr.label', 'Search the services')" :placeholder="t('lw.sr.ph', 'Search the services…')" enterkeyhint="search" type="search" />
        <button class="lw-btn pri sm" type="submit">{{ t("lw.sr.go", "Search") }}</button>
      </form>
    </div>
    <section class="lw-sec" style="padding-top: 32px">
      <div class="lw-wrap">
        <p v-if="ly.ready && hits.length" class="lw-count">{{ t("lw.sr.n", { one: "{n} service found", other: "{n} services found" }, { n: hits.length }) }}</p>
        <lw-fit v-if="hits.length" :key="query" :count="hits.length" :max="4" :min="250">
          <lw-service-card v-for="p in hits" :key="p.id" :product="p" />
        </lw-fit>
        <div v-else-if="ly.ready" class="lw-box lw-empty">
          <div class="ei"><lw-icon name="search" /></div>
          <h3>{{ t("lw.sr.none", "No service matches “{q}”", { q: query }) }}</h3>
          <p>{{ t("lw.sr.noneP", "Try another word, browse every service, or tell us what you need and we quote it.") }}</p>
          <div class="lw-empty-a">
            <router-link :to="servicesTo" class="lw-btn pri">{{ t("lw.more.services", "All services") }}</router-link>
            <router-link :to="contactTo" class="lw-btn ghost">{{ t("lw.card.quote", "Get a quote") }}</router-link>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<script>
import LwIcon from "../LwIcon.vue";
import LwFit from "../LwFit.vue";
import LwServiceCard from "../LwServiceCard.vue";
import { catTitle, catOf, loadDm, ly } from "../../ly";
import { contactRoute, services, servicesRoute } from "../lw";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwSearchPage",
  components: { LwIcon, LwFit, LwServiceCard },
  props: { search: { type: String, default: "" } },
  data: () => ({ ly, q: "" }),
  computed: {
    query() {
      return this.search.trim();
    },
    hits() {
      void this.ly.products;
      const words = this.query.toLowerCase().split(/\s+/).filter(Boolean);
      if (!words.length) return services();
      const score = (p) => {
        const title = String(p.title || "").toLowerCase();
        const hay = (title + " " + catTitle(catOf(p.category_id)) + " " + Object.entries(p.spec || {}).flat(2).join(" ")).toLowerCase();
        let s = 0;
        for (const w of words) {
          if (title.includes(w)) s += 3;
          else if (hay.includes(w)) s += 1;
          else return 0;
        }
        return s;
      };
      return services()
        .map((p) => ({ p, s: score(p) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .map((x) => x.p);
    },
    servicesTo() {
      return servicesRoute();
    },
    contactTo() {
      return contactRoute();
    },
  },
  watch: {
    query: {
      handler(v) {
        this.q = v;
        this.setPageTitle?.(t("lw.sr.h", "Results for “{q}”", { q: v }));
      },
      immediate: true,
    },
  },
  created() {
    loadDm();
  },
  methods: {
    t,
    go() {
      const v = this.q.trim();
      this.$router.push(v ? { name: window.$storefront.routes.SHOP_PAGE, query: { search: v } } : servicesRoute());
    },
  },
};
</script>
