<!--
  A service's page (lead-gen.html #p-service): the gallery (the service's photos); the area and brand chips, the
  name, the first paragraph of its article, the final price with the price before and the unit, the open slots,
  the facts (delivery, revisions, support: only those the shop states), its packages when it has variants, Start
  project (the real add to cart) and Get a quote (Contact with the service preselected), its pros and cons. Then the
  article and the specifications with the reviews (Selldone's own reviews box once it has any, else an honest empty
  state), and "Often ordered together": the shop's own cross-sells for it, else other services of the same area.
-->
<template>
  <div class="ly lw-page lw-product">
    <div class="lw-wrap" style="padding-top: 28px">
      <nav :aria-label="t('lw.crumbs', 'Breadcrumb')" class="lw-crumbs">
        <router-link to="/">{{ t("lw.home", "Home") }}</router-link><span>/</span><router-link :to="servicesTo">{{ t("lw.nav.services", "Services") }}</router-link
        ><template v-if="area"><span>/</span><router-link :to="areaTo" data-shop-text>{{ area }}</router-link></template><span>/</span><span data-shop-text>{{ product.title }}</span>
      </nav>
      <div class="lw-pd">
        <div class="lw-gal">
          <div class="main"><img v-if="photo" :alt="photoAlt" :src="photo" /></div>
          <div v-if="photos.length > 1" class="lw-thumbs">
            <button v-for="(ph, i) in photos" :key="ph.src" :aria-label="t('lw.pd.photo', 'Photo {n}', { n: i + 1 })" :aria-pressed="cur === i ? 'true' : 'false'" type="button" @click="cur = i">
              <img :src="ph.src" alt="" loading="lazy" />
            </button>
          </div>
        </div>
        <div class="lw-pinfo">
          <div class="chips">
            <router-link v-if="area" :to="areaTo" class="lw-chip br" data-shop-text>{{ area }}</router-link>
            <span v-if="product.brand" class="lw-chip" data-shop-text>{{ product.brand }}</span>
            <span v-if="badge" class="lw-chip ac" data-shop-text>{{ badge }}</span>
          </div>
          <h1 data-shop-text>{{ product.title }}</h1>
          <p v-if="lead" class="lw-lead" data-shop-text>{{ lead }}</p>
          <div class="lw-price">
            <b>{{ money(pv.now) }}</b><s v-if="pv.save > 0">{{ money(pv.was) }}</s><small v-if="unit" data-shop-text>{{ unit }}</small>
          </div>
          <span :class="['lw-slots', { out: soldOut }]">{{ slots }}</span>
          <div v-if="facts.length" :style="{ '--n': facts.length }" class="lw-facts">
            <div v-for="f in facts" :key="f.k">
              <small>{{ f.k }}</small><b data-shop-text>{{ f.v }}</b>
            </div>
          </div>
          <div v-if="variants.length" :aria-label="t('lw.pd.packages', 'Packages')" class="lw-vars" role="radiogroup">
            <button v-for="v in variants" :key="v.id" :aria-checked="pick === v.id ? 'true' : 'false'" :disabled="!(v.quantity > 0)" class="lw-tab" role="radio" type="button" @click="pick = v.id">
              <span data-shop-text>{{ variantName(v) }}</span>
            </button>
          </div>
          <div class="lw-acts">
            <button v-if="variants.length" :disabled="!chosen || !(chosen.quantity > 0)" class="lw-btn pri" type="button" @click="addChosen">{{ t("lw.card.start", "Start project") }}</button>
            <lw-start v-else :product="product" />
            <router-link :to="quoteTo" class="lw-btn ghost">{{ t("lw.card.quote", "Get a quote") }}</router-link>
          </div>
          <ul v-if="pros.length || cons.length" class="lw-pros">
            <li v-for="p in pros" :key="'p' + p[0]">
              <span class="dot"><lw-icon name="check" /></span><span><b data-shop-text>{{ p[0] }}</b><span data-shop-text>{{ p[1] }}</span></span>
            </li>
            <li v-for="c in cons" :key="'c' + c[0]" class="con">
              <span class="dot"><lw-icon name="minus" /></span><span><b data-shop-text>{{ c[0] }}</b><span data-shop-text>{{ c[1] }}</span></span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <section class="lw-sec" style="padding-top: 64px">
      <div :class="['lw-wrap', article ? 'lw-two' : '']">
        <div v-if="article" class="lw-box lw-prose sm" data-shop-text v-html="article"></div>
        <div class="lw-col">
          <div v-if="spec.length" class="lw-box">
            <h3>{{ t("lw.pd.spec", "Specifications") }}</h3>
            <table class="lw-spec">
              <tbody>
                <tr v-for="r in spec" :key="r[0]">
                  <th data-shop-text>{{ r[0] }}</th>
                  <td data-shop-text>{{ r[1] }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="rated" class="lw-box lw-revbox"><kalio-reviews /></div>
          <div v-else class="lw-box lw-empty">
            <div class="ei"><lw-icon name="star" /></div>
            <h3>{{ t("lw.pd.noRev", "No reviews yet") }}</h3>
            <p>{{ t("lw.pd.noRevP", "Reviews appear here after clients who ordered this service rate it.") }}</p>
          </div>
        </div>
      </div>
    </section>

    <section v-if="together.length" class="lw-sec pt0">
      <div class="lw-wrap">
        <lw-sec-head :eyebrow="t('lw.pd.withEyebrow', 'Works well with')" :more="t('lw.more.services', 'All services')" :title="t('lw.pd.withH', 'Often ordered together')" :to="servicesTo" />
        <lw-fit :count="together.length" :max="3" :min="230">
          <lw-service-card v-for="p in together" :key="p.id" :product="p" />
        </lw-fit>
      </div>
    </section>
  </div>
</template>

<script>
import LwIcon from "../LwIcon.vue";
import LwFit from "../LwFit.vue";
import LwSecHead from "../LwSecHead.vue";
import LwStart from "../LwStart.vue";
import LwServiceCard from "../LwServiceCard.vue";
import KalioReviews from "../../../kalio/product/KalioReviews.vue";
import { ly, priceView, productImage, prosOf, specGroups } from "../../ly";
import { addVariant } from "../../../kalio/kalio-basket";
import { areaName, areaTo, badgeOf, cash as money, contactRoute, servicesIn, servicesRoute, slotsLine, soldOut, spec as specOf, toast, unitLabel } from "../lw";
import { currentCurrency } from "../../../region-switcher/region";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwProduct",
  components: { LwIcon, LwFit, LwSecHead, LwStart, LwServiceCard, KalioReviews },
  props: { product: { type: Object, required: true } },
  data: () => ({ ly, cur: 0, pick: null, cross: [] }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    pv() {
      void currentCurrency();
      return priceView(this.shop, this.product, this.chosen);
    },
    area() {
      void this.ly.cats;
      return areaName(this.product);
    },
    areaTo() {
      return areaTo(this.product);
    },
    servicesTo() {
      return servicesRoute();
    },
    quoteTo() {
      return contactRoute(this.product);
    },
    badge() {
      return badgeOf(this.product);
    },
    unit() {
      return unitLabel(this.product);
    },
    soldOut() {
      return soldOut(this.product);
    },
    slots() {
      return slotsLine(this.product);
    },
    photos() {
      const out = [];
      const seen = new Set();
      const push = (path, alt) => {
        if (!path || seen.has(path)) return;
        seen.add(path);
        out.push({ src: window.CDN.GET_SHOP_IMAGE_PATH(path), alt: alt || "" });
      };
      push(this.product.icon, this.product.title);
      for (const im of [...(this.product.images || [])].sort((a, b) => (a.order || 0) - (b.order || 0))) push(im.path, im.alt);
      return out;
    },
    photo() {
      return this.photos[this.cur]?.src || productImage(this.product);
    },
    photoAlt() {
      return this.photos[this.cur]?.alt || this.product.title;
    },
    articleHtml() {
      const body = this.product?.article_pack?.article?.body;
      return body && String(body).replace(/<[^>]*>/g, "").trim() ? String(body).replace(/\scontenteditable="[^"]*"/g, "") : "";
    },
    article() {
      return this.articleHtml;
    },
    /* the article's first paragraph, as the lead under the name */
    lead() {
      const m = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(this.articleHtml);
      const text = (m ? m[1] : "").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();
      return text.length > 260 ? text.slice(0, text.lastIndexOf(" ", 250)) + "…" : text;
    },
    facts() {
      const out = [];
      const d = specOf(this.product, "delivery");
      const r = specOf(this.product, "revisions");
      const s = specOf(this.product, "support");
      if (d) out.push({ k: t("lw.pd.delivery", "Delivery"), v: d });
      if (r) out.push({ k: t("lw.pd.revisions", "Revisions"), v: r });
      if (s) out.push({ k: t("lw.pd.support", "Support"), v: s });
      return out;
    },
    spec() {
      return specGroups(this.product).flatMap((g) => g.rows);
    },
    pros() {
      return prosOf(this.product).filter((p) => p[0]);
    },
    cons() {
      return prosOf({ pros: this.product.cons }).filter((p) => p[0]);
    },
    rated() {
      return Number(this.product.rate_count) > 0;
    },
    variants() {
      return (this.product.product_variants || []).filter((v) => v.enable !== false);
    },
    chosen() {
      return this.variants.find((v) => v.id === this.pick) || null;
    },
    /* the shop's own cross-sells for this service, else other services of its area (never this one) */
    together() {
      const byId = (id) => this.ly.products.find((p) => p.id === id);
      const list = this.cross.map(byId).filter(Boolean);
      if (list.length) return list.slice(0, 3);
      const same = servicesIn(this.product.category_id).filter((p) => p.id !== this.product.id);
      return same.slice(0, same.length >= 3 ? 3 : same.length);
    },
  },
  watch: {
    "product.id": {
      handler() {
        this.cur = 0;
        this.pick = (this.variants.find((v) => v.quantity > 0) || this.variants[0] || {}).id || null;
        this.cross = [];
        window.axios
          .get(window.XAPI.GET_PRODUCT_INFO(window.$storefront.name, this.product.id), { params: { "augmented-cross-sells": true } })
          .then(({ data }) => (this.cross = (data?.product?.cross_sells || []).map((c) => c.target_id || c.target?.id).filter(Boolean)))
          .catch(() => (this.cross = []));
      },
      immediate: true,
    },
  },
  methods: {
    t,
    money,
    variantName(v) {
      return [v.pack, v.style, v.type, v.volume, v.weight, v.color].filter(Boolean).join(" · ") || v.sku || String(v.id);
    },
    addChosen() {
      if (!this.chosen) return;
      addVariant(this, this.product, this.chosen);
      toast(t("lw.toast.added", "{name} added to cart", { name: this.product.title }));
    },
  },
};
</script>
