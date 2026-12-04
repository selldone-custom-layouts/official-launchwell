<!--
  A post as a card. kind="case" (lead-gen.html .case): the cover, "Case study" and the services the post links
  to (read from its body), the client's name from the title, the post's own description. kind="post" (.post):
  the cover, "Case study · <author>" or "Guide · <author>", the title and the description.
-->
<template>
  <router-link :class="kind === 'case' ? 'lw-case' : 'lw-post'" :to="to">
    <span class="im"><img v-if="post.image" :src="post.image" alt="" loading="lazy" /></span>
    <span v-if="kind === 'case'" class="tx">
      <span class="tags"
        ><span class="lw-chip br">{{ t("lw.post.case", "Case study") }}</span
        ><span v-for="s in used.slice(0, 2)" :key="s.id" class="lw-chip" data-shop-text>{{ short(s.title) }}</span></span
      >
      <h3 data-shop-text>{{ client }}</h3>
      <p v-if="line" data-shop-text>{{ line }}</p>
    </span>
    <span v-else class="tx">
      <small>{{ kindWord }}<template v-if="author"> · <span data-shop-text>{{ author }}</span></template></small>
      <h3 data-shop-text>{{ post.title }}</h3>
      <p v-if="post.description" data-shop-text>{{ post.description }}</p>
    </span>
  </router-link>
</template>

<script>
import { postRoute } from "../../kalio/pages/kalio-journal";
import { cardLine, clientOf, isCase, postFull, serviceIdsIn } from "./lw";
import { ly } from "../ly";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LwPostCard",
  props: {
    post: { type: Object, required: true },
    kind: { type: String, default: "post" },
  },
  data: () => ({ ids: [], ly }),
  computed: {
    to() {
      return postRoute(this.post);
    },
    client() {
      return clientOf(this.post.title);
    },
    line() {
      return cardLine(this.post.description);
    },
    used() {
      return this.ids.map((id) => this.ly.products.find((p) => p.id === id)).filter(Boolean);
    },
    kindWord() {
      return isCase(this.post) ? t("lw.post.case", "Case study") : t("lw.post.guide", "Guide");
    },
    author() {
      return this.post.user?.name || "";
    },
  },
  mounted() {
    if (this.kind === "case") postFull(this.post).then((d) => (this.ids = serviceIdsIn(d?.article?.body || "")));
  },
  methods: {
    t,
    short(title) {
      return String(title || "").replace(/\s*\(.*\)\s*$/, "");
    },
  },
};
</script>
