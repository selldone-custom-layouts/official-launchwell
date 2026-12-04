<!--
  The footer (design/src/shell.js footer(); set A "Classic"): the family dark band over
  the slot ly-footer (a dark linen texture under a family scrim, so it takes the palette's hue;
  without the photo, the plain family dark). Four columns: the shop's name set large with one line that
  says how orders reach the buyer (from the shop's own ways); Visit (the counter's address, days and
  hours); Shop (the collections, from the live catalogue); Contact (the email, the phone set large, the
  Journal, About and Contact pages). Then the Theme band (the owner's rule of 10 November 2026: palettes,
  a custom colour and Light / Dark, in a band of its own above the legal row; the kit's
  ThemeSwitcherRow, only on the showcase shop). Then the legal row: Privacy, Terms, FAQ, Selldone's
  cookie settings, the copyright and city, the shop's social links and a small "made with" credit. A
  shop with custom footer code keeps Selldone's footer (StorefrontLayout).
-->
<template>
  <div class="ly ly-ftrwrap">
    <!-- Launchwell's footer (lead-gen.html .ft): the studio mark and the shop's line with Get a free quote; the live
         service areas; the studio's pages; the legal pages and the cart. Then the Theme row (the owner's rule: in the
         footer, only on the showcase shop) and the legal row. -->
    <footer class="ftr lw-ftr">
      <div class="lw-wrap">
        <div class="lw-g">
          <div>
            <router-link class="lw-logo" to="/"><span class="lw-mark"><lw-icon name="rocket" /></span><bdi>{{ shopName }}</bdi></router-link>
            <p data-shop-text>{{ line }}</p>
            <router-link :to="contactTo" class="lw-btn pri sm ft-q">{{ t('lw.hdr.quote', 'Get a free quote') }}</router-link>
          </div>
          <div v-if="cats.length">
            <h4>{{ t('lw.ftr.services', 'Services') }}</h4>
            <router-link v-for="c in cats" :key="c.id" :to="catTo(c)" class="l"><bdi>{{ catTitle(c) }}</bdi></router-link>
          </div>
          <div>
            <h4>{{ t('lw.ftr.studio', 'Studio') }}</h4>
            <router-link :to="{ name: r.SHOP_PROFILE_PAGE_ABOUT_US }" class="l">{{ t('lw.nav.about', 'About') }}</router-link>
            <router-link :to="workTo" class="l">{{ t('lw.ftr.cases', 'Case studies') }}</router-link>
            <router-link :to="blogTo" class="l">{{ t('lw.nav.blog', 'Blog') }}</router-link>
            <router-link :to="faqTo" class="l">{{ t('lw.nav.faq', 'FAQ') }}</router-link>
            <router-link :to="contactTo" class="l">{{ t('lw.nav.contact', 'Contact') }}</router-link>
          </div>
          <div>
            <h4>{{ t('lw.ftr.legal', 'Legal') }}</h4>
            <router-link :to="{ name: r.SHOP_PROFILE_PAGE_TERMS }" class="l">{{ t('lw.nav.terms', 'Terms') }}</router-link>
            <router-link :to="{ name: r.SHOP_PROFILE_PAGE_PRIVACY }" class="l">{{ t('lw.ftr.privacy', 'Privacy') }}</router-link>
            <router-link :to="cartTo" class="l">{{ t('lw.ftr.cart', 'Cart') }}</router-link>
            <a v-if="facts.ready && facts.email" :href="'mailto:' + facts.email" class="l">{{ facts.email }}</a>
            <a v-if="facts.ready && facts.phone" :href="'tel:' + facts.phone.replace(/[^\d+]/g, '')" class="l" dir="ltr">{{ facts.phone }}</a>
          </div>
        </div>

        <div v-if="theme.enabled" class="dts-row"><theme-switcher-row /></div>

        <div class="lw-bt">
          <span>© {{ year }} <bdi>{{ shopName }}</bdi></span>
          <nav :aria-label="t('ly.ftr.legal', 'Legal')">
            <router-link :to="{ name: r.SHOP_PROFILE_PAGE_TERMS }">{{ t('lw.nav.terms', 'Terms') }}</router-link>
            <router-link :to="{ name: r.SHOP_PROFILE_PAGE_PRIVACY }">{{ t('lw.ftr.privacy', 'Privacy') }}</router-link>
            <s-footer-section-gdpr class="ly-gdpr"></s-footer-section-gdpr>
            <s-storefront-social-buttons class="ly-social"></s-storefront-social-buttons>
            <s-footer-section-selldone class="ly-made"></s-footer-section-selldone>
          </nav>
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
import LyPhoto from "../LyPhoto.vue";
import LwIcon from "../lw/LwIcon.vue";
import { areas, contactRoute, workRoute } from "../lw/lw";
import ThemeSwitcherRow from "../../theme-switcher/ThemeSwitcherRow.vue";
import { themeState } from "../../theme-switcher/theme-switcher";
import SStorefrontSocialButtons from "@selldone/components-vue/storefront/social/SStorefrontSocialButtons.vue";
import SFooterSectionGdpr from "@selldone/components-vue/storefront/footer/section/gdpr/SFooterSectionGdpr.vue";
import SFooterSectionSelldone from "@selldone/components-vue/storefront/footer/section/selldone/SFooterSectionSelldone.vue";
import { catTitle, catTo, loadDm, openLine as openLineOf, ly, shopFacts } from "../ly";
import { journalRoute } from "../../kalio/pages/kalio-journal";
import { t } from "../../kalio/i18n/kalio-i18n";

/* A US state's two letters for the address line ("CA"). */
const US = { California: "CA", "New York": "NY", Texas: "TX", Washington: "WA", Illinois: "IL", Florida: "FL", Massachusetts: "MA", Oregon: "OR" };

export default {
  name: "LyFooter",
  components: { LyPhoto, LwIcon, ThemeSwitcherRow, SStorefrontSocialButtons, SFooterSectionGdpr, SFooterSectionSelldone },
  data: () => ({ theme: themeState, ly }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    r() {
      return window.$storefront.routes;
    },
    facts() {
      return shopFacts(this.shop);
    },
    shopName() {
      const n = this.shop?.title || "";
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    year() {
      return new Date().getFullYear();
    },
    cats() {
      void this.ly.products;
      return areas();
    },
    contactTo() {
      return contactRoute();
    },
    workTo() {
      return workRoute();
    },
    cartTo() {
      return { name: this.r.BASKET_PAGE, params: { type: "SERVICE" } };
    },
    blogTo() {
      return journalRoute();
    },
    faqTo() {
      return this.$router.hasRoute("ShopFAQ") ? { name: "ShopFAQ" } : { name: this.r.SHOP_CONTACT_US };
    },
    /* "Come to the counter, or let the courier come to you." From the shop's ways. */
    /* the shop's own description, else the Layout's line */
    line() {
      const d = String(this.shop?.description || "").trim();
      return d || t("lw.ftr.line", "Websites, web apps, online stores, MVPs and integrations, designed, built and cared for by one team.");
    },
    /* The street; city, state and postcode; the country. */
    addressLines() {
      const f = this.facts;
      const p = f.pickupPoint;
      const street = p?.address || String(f.address || "").split(",")[0];
      const region = US[f.region] || f.region || "";
      const cityLine = [f.city, [region, f.postal].filter(Boolean).join(" ")].filter(Boolean).join(", ");
      return [street, cityLine, f.country].filter(Boolean);
    },
    openLine() {
      return openLineOf(this.facts);
    },
  },
  created() {
    loadDm();
  },
  methods: { t, catTitle, catTo },
};
</script>
