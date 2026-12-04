<!--
  A service area (lead-gen.html #p-category): the area's name, its own description, a quote and All services
  beside its photo; its services as cards (the row fits the count); then the blog posts that link to its services.
-->
<template>
  <main class="ly lw-page lw-category">
    <div class="lw-wrap lw-ph">
      <div class="lw-split">
        <div>
          <nav :aria-label="t('lw.crumbs', 'Breadcrumb')" class="lw-crumbs">
            <router-link to="/">{{ t("lw.home", "Home") }}</router-link><span>/</span><router-link :to="servicesTo">{{ t("lw.nav.services", "Services") }}</router-link
            ><span>/</span><span data-shop-text>{{ title }}</span>
          </nav>
          <span class="lw-eyebrow">{{ t("lw.cat.eyebrow", "Service area") }}</span>
          <h1 style="margin-top: 12px" data-shop-text>{{ title }}</h1>
          <p v-if="desc" class="lw-lead" data-shop-text>{{ desc }}</p>
          <div class="hero-links" style="margin-top: 26px">
            <router-link :to="contactTo" class="lw-btn pri">{{ t("lw.cat.quote", "Get a quote") }}</router-link>
            <router-link :to="servicesTo" class="lw-btn ghost">{{ t("lw.more.services", "All services") }}</router-link>
          </div>
        </div>
        <div class="ph-im"><img v-if="img" :alt="title" :src="img" /></div>
      </div>
    </div>
    <section class="lw-sec" style="padding-top: 56px">
      <div class="lw-wrap">
        <div class="lw-sech">
          <div>
            <h2>{{ t("lw.cat.inArea", { one: "{n} service in {area}", other: "{n} services in {area}" }, { n: list.length, area: title }) }}</h2>
          </div>
        </div>
        <lw-fit v-if="list.length" :count="list.length" :max="4" :min="250">
          <lw-service-card v-for="p in list" :key="p.id" :product="p" no-cat />
        </lw-fit>
        <div v-else-if="ly.ready" class="lw-box lw-empty">
          <div class="ei"><lw-icon name="tag" /></div>
          <h3>{{ t("lw.cat.none", "No services in this area yet") }}</h3>
          <p>{{ t("lw.cat.noneP", "Ask for a quote and we tell you what we can do.") }}</p>
          <router-link :to="contactTo" class="lw-btn pri">{{ t("lw.card.quote", "Get a quote") }}</router-link>
        </div>
      </div>
    </section>
    <section v-if="related.length" class="lw-sec pt0">
      <div class="lw-wrap">
        <lw-sec-head :eyebrow="t('lw.cat.blogEyebrow', 'From the blog')" :more="t('lw.cat.allPosts', 'All posts')" :title="t('lw.cat.blogH', 'Read before you start')" :to="blogTo" />
        <lw-fit :count="related.length" :max="3" :min="300">
          <lw-post-card v-for="p in related" :key="p.id" :post="p" />
        </lw-fit>
      </div>
    </section>
  </main>
</template>

<script>
import LwIcon from "../LwIcon.vue";
import LwFit from "../LwFit.vue";
import LwSecHead from "../LwSecHead.vue";
import LwServiceCard from "../LwServiceCard.vue";
import LwPostCard from "../LwPostCard.vue";
import { catImage, catTitle, loadDm, ly } from "../../ly";
import { collectionPhoto } from "../../ly-photos";
import { contactRoute, postFull, posts, serviceIdsIn, servicesIn, servicesRoute } from "../lw";
import { journalRoute } from "../../../kalio/pages/kalio-journal";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwCategoryPage",
  components: { LwIcon, LwFit, LwSecHead, LwServiceCard, LwPostCard },
  props: { categoryName: { type: String, required: true } },
  data: () => ({ ly, related: [] }),
  computed: {
    cat() {
      return this.ly.cats.find((c) => c.name === this.categoryName) || null;
    },
    title() {
      return catTitle(this.cat) || this.categoryName;
    },
    desc() {
      return String(this.cat?.description || "").replace(/<[^>]*>/g, " ").trim();
    },
    img() {
      return this.cat ? collectionPhoto(this.cat) || catImage(this.cat, 900) : null;
    },
    list() {
      return this.cat ? servicesIn(this.cat.id) : [];
    },
    postKey() {
      return (this.cat?.id || "") + "|" + this.ly.ready;
    },
    servicesTo() {
      return servicesRoute();
    },
    contactTo() {
      return contactRoute(this.list.length === 1 ? this.list[0] : null);
    },
    blogTo() {
      return journalRoute();
    },
  },
  watch: {
    postKey: {
      handler() {
        this.readPosts();
      },
      immediate: true,
    },
    title: {
      handler(v) {
        if (v) this.setPageTitle?.(v);
      },
      immediate: true,
    },
  },
  created() {
    loadDm();
  },
  methods: {
    t,
    /* the posts that link to this area's services (up to three, newest first) */
    async readPosts() {
      if (!this.cat || !this.ly.ready) return;
      const ids = new Set(servicesIn(this.cat.id).map((p) => p.id));
      const list = await posts();
      const out = [];
      for (const p of list) {
        const full = await postFull(p);
        if (serviceIdsIn(full?.article?.body || "").some((id) => ids.has(id))) out.push(p);
        if (out.length >= 3) break;
      }
      this.related = out.length === 3 || out.length === 1 ? out : out.slice(0, 2);
    },
  },
};
</script>
