<!--
  The journal (design/blog-b.html, pages-read.js blog,
  nicdark's classic list): the title band ("The <shop> journal" and a
  line), the newest post as a wide featured card ("Newest post", its date,
  title and description, "Read the post"), then "Every post" with a search
  field (Selldone's own search, by the address's ?search=) and the others
  in a grid of journal cards. Whatever posts the shop has, newest first;
  "More posts" reads the next page. A topic, tag, author or search narrows
  the list and says so in the band. No posts: the mockup's empty card.
-->
<template>
  <!-- Launchwell: the blog (lead-gen.html #p-blog) -->
  <lw-blog-page />
</template>

<script lang="ts">
import LyIcon from "@app-storefront/components/ly/LyIcon.vue";
import LwBlogPage from "@app-storefront/components/ly/lw/pages/LwBlogPage.vue";
import LyArt from "@app-storefront/components/ly/LyArt.vue";
import LyPost from "@app-storefront/components/ly/read/LyPost.vue";
import LyPt from "@app-storefront/components/ly/ui/LyPt.vue";
import LyEmpty from "@app-storefront/components/ly/ui/LyEmpty.vue";
import { fmtDate } from "@app-storefront/components/ly/ly";
import { dropSrcset, photoSrcset } from "@app-storefront/components/kalio/kalio-catalog";
import { journalExtra, journalPage, journalRoute, postRoute } from "@app-storefront/components/kalio/pages/kalio-journal";
import { t } from "@app-storefront/components/kalio/i18n/kalio-i18n";

/* One featured story and a grid of three across: 1 + 12 on the first page. */
const FIRST = 13;

export default {
  name: "StorefrontPageBlogsList",
  components: { LwBlogPage, LyIcon, LyArt, LyPost, LyPt, LyEmpty },
  inject: ["$shop"],

  data: () => ({ articles: [] as any[], total: 0, busy: false, page: 1, categories: [] as any[], q: "" }),

  computed: {
    current_category() {
      return this.$route.query.category || null;
    },
    current_tag() {
      return this.$route.query.tags || null;
    },
    current_search() {
      return this.$route.query.search || "";
    },
    current_author() {
      return this.$route.params.author || null;
    },
    current_author_id() {
      return this.$route.params.author_id || null;
    },
    filtered() {
      return !!(this.current_category || this.current_tag || this.current_search || this.current_author_id);
    },
    category() {
      return this.categories.find((it: any) => String(it.id) === String(this.current_category)) || null;
    },
    shopName() {
      const n = String(this.$shop?.title || "");
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    heading() {
      if (!this.filtered) return t("ly.rd.jrTitle", "The {shop} journal", { shop: this.shopName });
      if (this.current_category) return this.category?.title || this.category?.name || t("ly.rd.topic", "Topic");
      if (this.current_author_id) return this.articles[0]?.user?.name || this.current_author || t("ly.rd.author", "Author");
      if (this.current_tag) return `#${this.current_tag}`;
      return t("ly.rd.searchFor", "“{q}”", { q: String(this.current_search) });
    },
    crumbs() {
      const j = { label: t("ly.rd.journal", "Journal") };
      return this.filtered ? [{ ...j, to: journalRoute() }, { label: this.heading }] : [j];
    },
    lede() {
      if (this.current_category) return this.category?.description || t("ly.rd.ledeTopic", "Every post on this topic, newest first.");
      if (this.filtered) return t("ly.rd.ledeMatch", "The posts that match, newest first.");
      return t("ly.rd.jrLede", "Guides to the collections, and plain answers about delivery, pickup and ordering for a group.");
    },
    feature() {
      return this.filtered ? null : this.articles[0] || null;
    },
    rest() {
      return this.feature ? this.articles.slice(1) : this.articles;
    },
  },

  watch: {
    "$route.fullPath"() {
      this.load();
    },
    current_search: {
      handler(v: any) {
        if (document.activeElement?.id !== "bl-q") this.q = String(v || "");
      },
      immediate: true,
    },
  },

  created() {
    this.setPageTitle?.(t("bakini.n.rd.journal", "Journal"));
    this.load();
    journalExtra()
      .then(({ categories }: any) => (this.categories = categories || []))
      .catch(() => {});
  },

  beforeUnmount() {
    clearTimeout(this.timer);
  },

  methods: {
    t,
    fmtDate,
    /* The search field writes Selldone's ?search= (a pause after typing). */
    searchSoon() {
      clearTimeout(this.timer);
      this.timer = setTimeout(this.search, 450);
    },
    search() {
      clearTimeout(this.timer);
      const v = this.q.trim();
      if (v === String(this.current_search || "")) return;
      this.$router.replace({ query: { ...this.$route.query, search: v || undefined } });
    },
    postRoute,
    journalRoute,
    dropSrcset,
    image(a: any) {
      return a?.image ? window.CDN.GET_SHOP_IMAGE_PATH(a.image, null) : null;
    },
    srcset(a: any) {
      return photoSrcset(this.image(a));
    },
    query(offsetPage: number, limit: number) {
      return {
        page: offsetPage,
        limit,
        category: this.current_category,
        author: this.current_author,
        author_id: this.current_author_id,
        tag: this.current_tag,
        search: this.current_search,
      };
    },
    load() {
      const asked = this.$route.fullPath;
      this.busy = true;
      this.page = 1;
      journalPage(this.query(1, FIRST))
        .then(({ articles, total }: any) => {
          if (asked !== this.$route.fullPath) return;
          this.articles = articles || [];
          this.total = total || this.articles.length;
        })
        .catch(() => {
          this.articles = [];
          this.total = 0;
        })
        .finally(() => (this.busy = false));
    },
    /* The next thirteen. */
    loadMore() {
      if (this.busy) return;
      this.busy = true;
      this.page = (this.page || 1) + 1;
      journalPage(this.query(this.page, FIRST))
        .then(({ articles }: any) => {
          const seen = new Set(this.articles.map((a: any) => a.id));
          const fresh = (articles || []).filter((a: any) => !seen.has(a.id));
          this.articles = this.articles.concat(fresh);
          if (!fresh.length) this.total = this.articles.length;
        })
        .catch(() => {})
        .finally(() => (this.busy = false));
    },
  },
};
</script>
