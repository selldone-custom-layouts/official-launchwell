<!--
  A journal post (design/article-b.html, pages-read.js
  article): the title band (Home · Journal · Post; the post's title; the
  date and "<shop> journal"), the cover rising out of the band, then one
  centred reading column: the post's own description as the lead, its text
  (its links are the only underlined words on the site), ONE panel with
  the pastries the post links to (its /product/<id> links, read live; at
  most four, "Add all" in the panel's head), the Share row (Copy link,
  Email, More), the journal's card with the shop's mark, the comments
  (Selldone's; signing in opens the sheet), and "More from the journal".
-->
<template>
  <div class="ly ly-article">
    <!-- Launchwell's article (lead-gen.html #p-article): centred head (crumbs, title, the post's description, the
         author and the date), the wide cover, one reading column with the post, Share; then the services the post
         links to (a case study's "Order the same services") and more posts of the same kind. -->
    <template v-if="article">
      <div class="ly lw-page lw-article">
        <div class="lw-wrap">
          <div class="lw-art-h">
            <nav :aria-label="t('lw.crumbs', 'Breadcrumb')" class="lw-crumbs">
              <router-link to="/">{{ t('lw.home', 'Home') }}</router-link><span>/</span><router-link :to="journalRoute()">{{ t('lw.nav.blog', 'Blog') }}</router-link
              ><template v-if="lwIsCase"><span>/</span><router-link :to="{ name: 'LwWork' }">{{ t('lw.ftr.cases', 'Case studies') }}</router-link></template>
            </nav>
            <h1 data-shop-text>{{ article.title }}</h1>
            <p v-if="article.description" class="lw-lead" data-shop-text>{{ article.description }}</p>
            <div class="byline">
              <span v-if="lwAuthor" class="av">{{ lwInitials }}</span><span
                ><template v-if="lwAuthor"><span data-shop-text>{{ lwAuthor }}</span></template
                ><template v-if="lwAuthor && article.created_at"> · </template
                ><time v-if="article.created_at" :datetime="article.created_at">{{ fmtDate(article.created_at) }}</time></span
              >
            </div>
          </div>
          <div v-if="cover" class="lw-cover"><img :src="cover" alt="" fetchpriority="high" /></div>
          <article :aria-label="article.title" class="lw-readcol lw-prose">
            <div v-if="body" class="art-body" data-shop-text @click="bodyClick" v-html="body"></div>
            <div :aria-label="t('ly.rd.share', 'Share')" class="lw-share" role="group">
              <b style="margin-right: 6px">{{ t('ly.rd.share', 'Share') }}</b>
              <button class="lw-btn ghost sm" type="button" @click="copyLink"><lw-icon :name="copied ? 'check' : 'link'" small />{{ copied ? t('ly.rd.copied', 'Link copied') : t('ly.rd.copy', 'Copy link') }}</button>
              <router-link :to="journalRoute()" class="lw-btn ghost sm">{{ t('lw.art.more', 'More posts') }}</router-link>
            </div>
          </article>
        </div>
        <section v-if="lwServices.length" class="lw-sec" style="padding-top: 56px">
          <div class="lw-wrap">
            <lw-sec-head :eyebrow="lwIsCase ? t('lw.art.svcEyebrow', 'Services in this case study') : t('lw.art.svcEyebrow2', 'Services in this post')" :more="t('lw.more.services', 'All services')" :title="t('lw.art.svcH', 'Order the same services')" :to="{ name: 'LwServices' }" />
            <lw-fit :count="lwServices.length" :max="3" :min="230">
              <lw-service-card v-for="p in lwServices" :key="p.id" :product="p" />
            </lw-fit>
          </div>
        </section>
        <section v-if="lwMore.length" :class="['lw-sec', { pt0: lwServices.length }]" :style="lwServices.length ? '' : 'padding-top: 56px'">
          <div class="lw-wrap">
            <lw-sec-head
              :eyebrow="t('ly.rd.keepReading', 'Keep reading')"
              :more="lwIsCase ? t('lw.wk.all', 'All case studies') : t('lw.cat.allPosts', 'All posts')"
              :title="lwIsCase ? t('lw.art.moreCases', 'More case studies') : t('lw.art.morePosts', 'More from the blog')"
              :to="lwIsCase ? { name: 'LwWork' } : journalRoute()"
            />
            <lw-fit :count="lwMore.length" :max="3" :min="290">
              <lw-post-card v-for="p in lwMore" :key="p.id" :post="p" />
            </lw-fit>
          </div>
        </section>
      </div>
    </template>

    <template v-else-if="busy">
      <ly-pt :crumbs="[{ label: t('ly.rd.journal', 'Journal'), to: journalRoute() }, { label: t('ly.rd.post', 'Post') }]" art="whisk" art2="croissant" cls="art-pt" />
      <div class="artl" role="status">
        <div class="wrap"><div class="art-cov ly-cov-none"></div></div>
      </div>
    </template>

    <template v-else>
      <ly-pt :crumbs="[{ label: t('ly.rd.journal', 'Journal'), to: journalRoute() }, { label: t('ly.rd.post', 'Post') }]" :title="t('ly.rd.goneT', 'We can’t find this post')" art="whisk" art2="croissant" cls="compact" />
      <section class="sec-s">
        <div class="wrap">
          <ly-empty :text="t('ly.rd.goneP', 'The link may be old, or the post has moved. Every other post is in the journal.')" :title="t('ly.rd.goneT', 'We can’t find this post')" cls="boxed" icon="search" tag="h2">
            <template #acts
              ><router-link :to="journalRoute()" class="btn">{{ t("ly.rd.backJournal", "Back to the journal") }}</router-link></template
            >
          </ly-empty>
        </div>
      </section>
    </template>

  </div>
</template>

<script lang="ts">
import SArticleComments from "@selldone/components-vue/article/comment/SArticleComments.vue";
import { EventBus } from "@selldone/components-vue/utils/events/EventBus.ts";
import { StorefrontSeo } from "../../../helpers/StorefrontSeo";
import LyIcon from "@app-storefront/components/ly/LyIcon.vue";
import LwIcon from "@app-storefront/components/ly/lw/LwIcon.vue";
import LwFit from "@app-storefront/components/ly/lw/LwFit.vue";
import LwSecHead from "@app-storefront/components/ly/lw/LwSecHead.vue";
import LwServiceCard from "@app-storefront/components/ly/lw/LwServiceCard.vue";
import LwPostCard from "@app-storefront/components/ly/lw/LwPostCard.vue";
import { isCase as lwCaseOf, posts as lwPosts, serviceIdsIn } from "@app-storefront/components/ly/lw/lw";
import LyArt from "@app-storefront/components/ly/LyArt.vue";
import LyAdd from "@app-storefront/components/ly/LyAdd.vue";
import LyPost from "@app-storefront/components/ly/read/LyPost.vue";
import LyPt from "@app-storefront/components/ly/ui/LyPt.vue";
import LyEmpty from "@app-storefront/components/ly/ui/LyEmpty.vue";
import LyMark from "@app-storefront/components/ly/ui/LyMark.vue";
import LySampleTag from "@app-storefront/components/ly/ui/LySampleTag.vue";
import { ly, fmtDate, loadDm, money, priceView, productImage, productTo, shopFacts } from "@app-storefront/components/ly/ly";
import { plainText, shortAddress } from "@app-storefront/components/ly/read/rd";
import { addCount, basketLine, mayBuy } from "@app-storefront/components/kalio/kalio-basket";
import { dropSrcset, photoSrcset } from "@app-storefront/components/kalio/kalio-catalog";
import { journalPage, journalPost, journalRoute, postRoute, productsIn } from "@app-storefront/components/kalio/pages/kalio-journal";
import { currentCurrency } from "@app-storefront/components/region-switcher/region";
import { t } from "@app-storefront/components/kalio/i18n/kalio-i18n";

/** The product ids a story's text links to, in order, once each. */
function linkedIds(html: string): number[] {
  const ids: number[] = [];
  for (const m of String(html || "").matchAll(/href="[^"]*\/product\/(\d+)[^"]*"/g)) {
    const id = Number(m[1]);
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

export default {
  name: "StorefrontPageBlogsView",
  components: { LwIcon, LwFit, LwSecHead, LwServiceCard, LwPostCard, SArticleComments, LyIcon, LyArt, LyAdd, LyPost, LyPt, LyEmpty, LyMark, LySampleTag },
  inject: ["$shop"],

  data: () => ({
    lwAll: [] as any[],
    article: null as any,
    busy: false,
    more: [] as any[],
    adding: false,
    added: false,
    copied: false,
    ly,
    canShare: typeof navigator !== "undefined" && !!navigator.share,
    seoNavigation: StorefrontSeo.captureNavigation(),
  }),

  computed: {
    lwIsCase() {
      return !!this.article && lwCaseOf(this.article);
    },
    lwAuthor() {
      return this.article?.user?.name || "";
    },
    lwInitials() {
      return this.lwAuthor.split(/\s+/).filter(Boolean).slice(0, 2).map((w: string) => w[0].toUpperCase()).join("");
    },
    /* the services the post links to, in its order (up to three) */
    lwServices() {
      if (!this.article) return [];
      const byId = new Map(this.ly.products.map((p: any) => [p.id, p]));
      const list = serviceIdsIn(this.article.body).map((id) => byId.get(id)).filter(Boolean);
      return list.slice(0, 3);
    },
    /* more posts of the same kind (case studies after a case study), never this one; a full row */
    lwMore() {
      const me = this.article?.parent_id || this.article?.id;
      const others = this.lwAll.filter((p: any) => (p.parent_id || p.id) !== me && p.id !== this.article?.id);
      const same = others.filter((p: any) => lwCaseOf(p) === this.lwIsCase);
      const pool = same.length >= 2 ? same : others;
      const n = pool.length >= 3 ? 3 : pool.length;
      return pool.slice(0, n);
    },
    blogId() {
      return this.$route.params.blog_id;
    },
    shop() {
      return this.$store.getters.getShop;
    },
    /* The shop's text, with the editor's leftovers taken out. */
    body() {
      return String(this.article?.body || "")
        .replace(/\scontenteditable="[^"]*"/g, "")
        .replace(/src="http:/g, 'src="');
    },
    /* The cover, unless the text opens with the same picture. */
    cover() {
      const image = this.article?.image;
      if (!image) return null;
      const file = String(image).split("/").pop()!.split("?")[0].slice(0, 40);
      const first = /<img[^>]+src="([^"]+)"/.exec(this.article.body || "");
      if (first && file && first[1].includes(file)) return null;
      return window.CDN.GET_SHOP_IMAGE_PATH(image, null);
    },
    coverSrcset() {
      return photoSrcset(this.cover);
    },
    /* The description, unless it is only the first words of the text. */
    lede() {
      const d = plainText(this.article?.description);
      if (!d) return "";
      const start = plainText(this.article?.body).slice(0, 40);
      return start && d.startsWith(start) ? "" : d;
    },
    /* The pastries the story links to (else the ones it names), at most four. */
    products() {
      if (!this.article) return [];
      const byId = new Map(this.ly.products.map((p: any) => [p.id, p]));
      const linked = linkedIds(this.article.body)
        .map((id) => byId.get(id))
        .filter(Boolean)
        .slice(0, 4);
      if (linked.length) return linked;
      return productsIn(this.article.body, this.ly.products, 4);
    },
    shopName() {
      const n = String(this.shop?.title || "");
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    crumbs() {
      return [{ label: t("ly.rd.journal", "Journal"), to: journalRoute() }, { label: t("ly.rd.post", "Post") }];
    },
    /* "Notes from the counter at 1 The Embarcadero, San Francisco." */
    counterLine() {
      const at = shortAddress(shopFacts(this.shop));
      return at ? t("ly.rd.notesAt", "Notes from the counter at {place}.", { place: at }) : t("ly.rd.notes", "Notes from the counter.");
    },
    mailto() {
      return `mailto:?subject=${encodeURIComponent(this.article?.title || "")}&body=${encodeURIComponent(location.href)}`;
    },
  },

  watch: {
    blogId() {
      this.load();
    },
    "$route.fullPath"() {
      this.seoNavigation = StorefrontSeo.captureNavigation();
    },
  },

  created() {
    loadDm();
    this.load();
    lwPosts().then((l) => (this.lwAll = l));
  },

  methods: {
    t,
    money,
    fmtDate,
    productImage,
    productTo,
    journalRoute,
    dropSrcset,
    pv(p: any) {
      void currentCurrency();
      return priceView(this.shop, p);
    },
    load() {
      const asked = this.blogId;
      this.busy = true;
      this.article = null;
      this.more = [];
      /* The post's own address is /blog/<slug>-<blog id>. An address that starts with a number (/blog/<id>-<slug>, an
         article id or a blog id) still opens the post: the number is tried as the blog id, then looked up among the
         journal's posts as an article id; the address then becomes the post's own (Toy Fair d20c173, Storybook 98b73d5). */
      const lead = /^(\d+)(?:-|$)/.exec(String(asked || ""));
      const num = lead ? lead[1] : asked;
      journalPost(num)
        .catch((err: any) => {
          if (!lead) throw err;
          return journalPage({ page: 1, limit: 60 }).then(({ articles }: any) => {
            const hit = (articles || []).find((a: any) => String(a.id) === num || String(a.parent_id) === num);
            if (!hit) throw err;
            return journalPost(hit.parent_id || hit.id);
          });
        })
        .then((data: any) => {
          if (asked !== this.blogId) return;
          if (lead && data?.article) this.$router.replace(postRoute(data.article)).catch(() => {});
          this.article = data.article;
          this.setPageTitle?.(data.article.title);
          StorefrontSeo.updateArticle(data.article, this.$store.getters.getShop, this.seoNavigation);
          journalPage({ page: 1, limit: 4 })
            .then(({ articles }: any) => {
              if (asked === this.blogId) this.more = (articles || []).filter((a: any) => a.id !== data.article.id).slice(0, 3);
            })
            .catch(() => {});
        })
        .catch(() => {})
        .finally(() => {
          if (asked === this.blogId) this.busy = false;
        });
    },
    /* A link inside the story to this shop opens in the app. */
    bodyClick(e: MouseEvent) {
      const a = (e.target as HTMLElement)?.closest?.("a") as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
      let url: URL;
      try {
        url = new URL(a.getAttribute("href") || "", location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin) return;
      const m = /\/product\/(\d+)/.exec(url.pathname);
      e.preventDefault();
      if (m) this.$router.push(productTo({ id: Number(m[1]) }));
      else this.$router.push(url.pathname + url.search + url.hash).catch(() => {});
    },
    async addAll() {
      if (!mayBuy(this)) return;
      this.adding = true;
      try {
        for (const p of this.products) {
          if (!(p.quantity > 0)) continue;
          if (basketLine(this, p)?.count > 0) continue;
          await addCount(this, p, null, 1);
        }
        this.added = true;
        setTimeout(() => (this.added = false), 1500);
      } finally {
        this.adding = false;
      }
    },
    copyLink() {
      const done = () => {
        this.copied = true;
        setTimeout(() => (this.copied = false), 1500);
      };
      try {
        navigator.clipboard?.writeText(location.href).then(done, done);
      } catch {
        done();
      }
    },
    shareMore() {
      navigator.share?.({ title: document.title, url: location.href }).catch(() => {});
    },
    signIn() {
      EventBus.$emit("need-login", true);
    },
  },
};
</script>
