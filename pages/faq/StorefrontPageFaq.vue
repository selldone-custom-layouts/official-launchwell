<!--
  FAQ (design/faq-b.html, pages-read.js faq): the title
  band ("Questions & answers", a line, and the sample label while the shop
  has no FAQ of its own); beside the questions, "Before you order" with the
  topics as chips that jump to them and "Still wondering?" (the shop's
  phone and email, "Contact <shop>"); the questions grouped by topic, each
  group under its icon, each question a details row with a + (the first
  open).

  The questions are the shop's own (Selldone's FAQ, its first tag as the
  topic) when it has some; until then sample questions about ordering
  pieces, delivery windows, pickup, the way to pay and allergens, built from
  the shop's facts and labelled as a sample.
-->
<template>
  <!-- Launchwell (lead-gen.html) -->
  <lw-faq-page />
</template>

<script lang="ts">
import LwFaqPage from "@app-storefront/components/ly/lw/pages/LwFaqPage.vue";
import LyIcon from "@app-storefront/components/ly/LyIcon.vue";
import LyPt from "@app-storefront/components/ly/ui/LyPt.vue";
import LySampleTag from "@app-storefront/components/ly/ui/LySampleTag.vue";
import { guestCheckout, money, openLine as openWords, shopFacts } from "@app-storefront/components/ly/ly";
import { sampleFaq, shopName } from "@app-storefront/components/ly/read/rd";
import { withRetry } from "@app-storefront/components/bakini/bakini";
import { t } from "@app-storefront/components/kalio/i18n/kalio-i18n";

export default {
  name: "StorefrontPageFaq",
  components: { LwFaqPage, LyIcon, LyPt, LySampleTag },
  props: { shop: { type: Object } },

  data: () => ({ faqs: [] as any[], busy: true }),

  computed: {
    theShop() {
      return this.$store.getters.getShop || this.shop;
    },
    f() {
      return shopFacts(this.theShop);
    },
    name() {
      return shopName(this.theShop);
    },
    open() {
      return openWords(this.f);
    },
    own() {
      return this.faqs.length > 0;
    },
    /* The shop's questions (its first tag is the topic), else the sample. */
    items() {
      if (this.own)
        return this.faqs.map((x: any) => ({
          key: "f" + x.id,
          group: String(x.tag || (Array.isArray(x.tags) && x.tags[0]) || "").trim() || t("ly.rd.general", "General"),
          q: x.question,
          a: x.answer || "",
          html: /<[a-z][\s\S]*>/i.test(String(x.answer || "")),
          icon: "chat",
        }));
      const icons = ["bag", "bike", "cash", "info"];
      const sample = sampleFaq(this.theShop, this.f, (n: number) => money(n, true), guestCheckout(this.theShop));
      const names = [...new Set(sample.map((x) => x.group))];
      return sample.map((x, i) => ({ key: "s" + i, group: x.group, q: x.q, a: x.a, html: false, icon: icons[names.indexOf(x.group)] || "info" }));
    },
    groups() {
      const out: { name: string; icon: string; items: any[] }[] = [];
      for (const x of this.items) {
        let g = out.find((y) => y.name === x.group);
        if (!g) out.push((g = { name: x.group, icon: x.icon, items: [] }));
        g.items.push(x);
      }
      return out;
    },
    contactRoute() {
      return window.$storefront.routes.SHOP_CONTACT_US;
    },
  },

  created() {
    this.setPageTitle?.(t("ly.rd.faq", "FAQ"));
    withRetry(() => window.axios.get(window.XAPI.GET_FAQ(this.theShop.name), { params: { offset: 0, limit: 50 } }))
      .then(({ data }: any) => (this.faqs = data?.faqs || []))
      .catch(() => (this.faqs = []))
      .finally(() => (this.busy = false));
  },

  methods: {
    t,
    jump(i: number) {
      const el = document.getElementById("fq" + i);
      el?.scrollIntoView({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth", block: "start" });
      (el?.querySelector("summary") as HTMLElement | null)?.focus({ preventScroll: true });
    },
  },
};
</script>
