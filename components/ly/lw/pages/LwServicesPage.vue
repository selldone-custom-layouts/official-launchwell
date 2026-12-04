<!--
  Services and packages (route /services, lead-gen.html #p-services): every live service as a card, filtered by
  area tabs (?area=<category name>), the care plans (with the Monthly / Annually toggle only on real subscription
  prices), and a closing panel for a discovery service when the shop sells one.
-->
<template>
  <main class="ly lw-page lw-services">
    <div class="lw-wrap lw-ph">
      <nav :aria-label="t('lw.crumbs', 'Breadcrumb')" class="lw-crumbs">
        <router-link to="/">{{ t("lw.home", "Home") }}</router-link><span>/</span><span>{{ t("lw.nav.services", "Services") }}</span>
      </nav>
      <h1>{{ t("lw.sv.h", "Services and packages") }}</h1>
      <p class="lw-lead">{{ lead }}</p>
    </div>
    <section class="lw-sec" style="padding-top: 32px">
      <div class="lw-wrap">
        <div :aria-label="t('lw.sv.filter', 'Filter by service area')" class="lw-tabs" role="group">
          <button :aria-pressed="cur === 'all' ? 'true' : 'false'" class="lw-tab" type="button" @click="pickArea('all')">
            {{ t("lw.sv.all", "All services") }}<span class="n">{{ all.length }}</span>
          </button>
          <button v-for="c in cats" :key="c.id" :aria-pressed="cur === c.name ? 'true' : 'false'" class="lw-tab" type="button" @click="pickArea(c.name)">
            <span data-shop-text>{{ catTitle(c) }}</span><span class="n">{{ count(c) }}</span>
          </button>
        </div>
        <lw-fit :key="cur" :count="list.length" :max="4" :min="250">
          <lw-service-card v-for="p in list" :key="p.id" :product="p" />
        </lw-fit>
        <div v-if="ly.ready && !all.length" class="lw-box lw-empty">
          <div class="ei"><lw-icon name="tag" /></div>
          <h3>{{ t("lw.sv.none", "No services yet") }}</h3>
          <p>{{ t("lw.sv.noneP", "Services appear here as soon as the studio publishes them. Ask for a quote meanwhile.") }}</p>
          <router-link :to="contactTo" class="lw-btn pri">{{ t("lw.card.quote", "Get a quote") }}</router-link>
        </div>
      </div>
    </section>

    <lw-care-plans />

    <section v-if="discovery" class="lw-sec pt0">
      <div class="lw-wrap">
        <div class="lw-cta c2">
          <div>
            <span class="lw-eyebrow on-dk">{{ t("lw.sv.startEyebrow", "Not sure where to start?") }}</span>
            <h2>{{ t("lw.sv.startH", "Start with {name}.", { name: discovery.title }) }}</h2>
            <p v-if="disDeliverables" class="lw-lead" data-shop-text>{{ disDeliverables }}</p>
          </div>
          <div class="cta-a">
            <router-link :to="productTo(discovery)" class="lw-btn lite wide">{{ t("lw.sv.see", "See {name}", { name: discovery.title }) }}</router-link>
            <router-link :to="contactTo" class="lw-btn ghost on-dk wide">{{ t("lw.sv.ask", "Ask a question") }}</router-link>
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
import LwCarePlans from "../LwCarePlans.vue";
import { catTitle, loadDm, ly, productTo } from "../../ly";
import { areas, contactRoute, countWord, services, servicesIn, spec } from "../lw";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "LwServicesPage",
  components: { LwIcon, LwFit, LwServiceCard, LwCarePlans },
  data: () => ({ ly }),
  computed: {
    cats() {
      void this.ly.products;
      return areas();
    },
    all() {
      void this.ly.products;
      return services();
    },
    cur() {
      const a = String(this.$route.query.area || "");
      return this.cats.some((c) => c.name === a) ? a : "all";
    },
    list() {
      if (this.cur === "all") return this.all;
      const c = this.cats.find((x) => x.name === this.cur);
      return c ? servicesIn(c.id) : [];
    },
    lead() {
      const n = this.all.length;
      const a = this.cats.length;
      if (!n) return t("lw.sv.lead0", "Each service shows its price, delivery window and what is included.");
      return t("lw.sv.lead", "{n} services in {areas}. Each one shows its price, delivery window and what is included. Order online, or ask for a quote first.", {
        n,
        areas: a === 1 ? t("lw.sv.oneArea", "one area") : t("lw.sv.areas", "{w} areas", { w: countWord(a, false) }),
      });
    },
    discovery() {
      return this.all.find((p) => /discovery/i.test(p.title) && p.quantity > 0) || null;
    },
    disDeliverables() {
      return this.discovery ? spec(this.discovery, "deliverables") : "";
    },
    contactTo() {
      return contactRoute();
    },
  },
  created() {
    loadDm();
    this.setPageTitle?.(t("lw.sv.h", "Services and packages"));
  },
  methods: {
    t,
    catTitle,
    productTo,
    count(c) {
      return servicesIn(c.id).length;
    },
    pickArea(name) {
      this.$router.replace({ query: name === "all" ? {} : { area: name } });
    },
  },
};
</script>
