<!--
  Client reviews (lead-gen.html #revSec): real Selldone reviews written on the services (the comment, the
  reviewer's first name, the rating, the service). The whole section is hidden while there are none.
-->
<template>
  <section v-if="list.length" aria-labelledby="lw-rev-h" class="lw-sec pt0">
    <div class="lw-wrap">
      <lw-sec-head :eyebrow="t('lw.rev.eyebrow', 'Client reviews')" :lead="t('lw.rev.lead', 'Ratings and reviews left on our services by clients who ordered them.')" :more="t('lw.more.services', 'All services')" :title="t('lw.rev.h', 'What clients say after a project')" :to="servicesTo" hid="lw-rev-h" />
      <lw-fit :count="list.length" :max="3" :min="280">
        <figure v-for="r in list" :key="r.id" class="lw-rvc">
          <span :aria-label="t('lw.rev.stars', '{n} out of 5', { n: r.rate })" class="stars" role="img"><lw-icon v-for="i in 5" :key="i" :class="{ on: i <= r.rate }" name="star" /></span>
          <q data-shop-text>{{ r.body }}</q>
          <figcaption class="who">
            <span class="av">{{ (r.name || "?").charAt(0) }}</span>
            <span
              ><b data-shop-text>{{ r.name }}</b>{{ t("lw.rev.of", "Review of") }} <router-link :to="productTo(r.product)" data-shop-text>{{ r.product.title }}</router-link></span
            >
          </figcaption>
        </figure>
      </lw-fit>
    </div>
  </section>
</template>

<script>
import LwIcon from "./LwIcon.vue";
import LwFit from "./LwFit.vue";
import LwSecHead from "./LwSecHead.vue";
import { ly, productTo } from "../ly";
import { reviews, servicesRoute } from "./lw";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LwReviews",
  components: { LwIcon, LwFit, LwSecHead },
  data: () => ({ ly, list: [] }),
  computed: {
    servicesTo() {
      return servicesRoute();
    },
  },
  watch: {
    "ly.ready": {
      handler(v) {
        if (v) reviews(3).then((l) => (this.list = l));
      },
      immediate: true,
    },
  },
  methods: { t, productTo },
};
</script>
