<!--
  The shop's own FAQ (Selldone's FAQ, its tag as the topic) as details rows (lead-gen.html .faq), the first one
  open. `limit` shows the first n (the home); `tabs` adds the topic tabs (the FAQ page). Nothing shows when the
  shop has no questions (the caller hides its section: `@loaded`).
-->
<template>
  <div class="lw-faqbox">
    <div v-if="tabs && topics.length > 1" :aria-label="t('lw.faq.filter', 'Filter questions')" class="lw-tabs" role="group">
      <button v-for="tp in tabList" :key="tp.k" :aria-pressed="topic === tp.k ? 'true' : 'false'" class="lw-tab" type="button" @click="topic = tp.k">
        <span data-shop-text>{{ tp.label }}</span><span class="n">{{ tp.n }}</span>
      </button>
    </div>
    <div class="lw-faq">
      <details v-for="(q, i) in shown" :key="q.id" :open="i === 0">
        <summary
          ><span><span v-if="q.tag" class="tag" data-shop-text>{{ q.tag }}</span><span data-shop-text>{{ q.q }}</span></span
          ><span class="lw-pm"><lw-icon name="chev" small /></span
        ></summary>
        <div class="ans" data-shop-text v-html="q.a"></div>
      </details>
    </div>
  </div>
</template>

<script>
import LwIcon from "./LwIcon.vue";
import { t } from "../../kalio/i18n/kalio-i18n";

let read = null;
function faqs() {
  if (!read)
    read = window.axios
      .get(window.XAPI.GET_FAQ(window.$storefront.name), { params: { offset: 0, limit: 60 } })
      .then(({ data }) =>
        (data?.faqs || [])
          .filter((x) => x && x.question)
          .map((x) => ({
            id: x.id,
            tag: String(x.tag || (Array.isArray(x.tags) && x.tags[0]) || "").trim(),
            q: x.question,
            a: /<[a-z][\s\S]*>/i.test(String(x.answer || "")) ? String(x.answer).replace(/\scontenteditable="[^"]*"/g, "") : `<p>${String(x.answer || "").replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c])}</p>`,
          })),
      )
      .catch(() => {
        read = null;
        return [];
      });
  return read;
}

export default {
  name: "LwFaq",
  components: { LwIcon },
  props: {
    limit: { type: Number, default: 0 },
    tabs: { type: Boolean, default: false },
  },
  emits: ["loaded"],
  data: () => ({ list: [], topic: "all" }),
  computed: {
    topics() {
      return [...new Set(this.list.map((q) => q.tag).filter(Boolean))];
    },
    tabList() {
      return [{ k: "all", label: t("lw.faq.all", "All"), n: this.list.length }, ...this.topics.map((k) => ({ k, label: k, n: this.list.filter((q) => q.tag === k).length }))];
    },
    shown() {
      const l = this.topic === "all" ? this.list : this.list.filter((q) => q.tag === this.topic);
      return this.limit ? l.slice(0, this.limit) : l;
    },
  },
  created() {
    faqs().then((l) => {
      this.list = l;
      this.$emit("loaded", l.length);
    });
  },
  methods: { t },
};
</script>
