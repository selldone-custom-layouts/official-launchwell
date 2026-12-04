<!--
  Care plans (lead-gen.html #care): the services billed every period (subscriptions, monthly units), each with its
  price, what it includes (its Deliverables spec), Start plan and Ask a question.
  The Monthly / Annually toggle is drawn ONLY when every plan has a real Selldone subscription price for both
  Monthly and Yearly (product.subscription_prices); "Save X%" is computed from those two prices. Without them the
  plans show their normal price and no toggle. Hidden when the shop has no recurring service.
  Dev only: ?lwMockSubs=1 gives the plans made-up Monthly and Yearly prices to check the toggle (never in a build).
-->
<template>
  <section v-if="plans.length" id="care" aria-labelledby="lw-care-h" class="lw-sec pt0">
    <div class="lw-wrap">
      <div class="lw-care">
        <span class="lw-eyebrow">{{ t("lw.care.eyebrow", "Care plans") }}</span>
        <h2 id="lw-care-h">{{ t("lw.care.h", "Keep your live site looked after") }}</h2>
        <p class="lw-lead">{{ t("lw.care.lead", "Ongoing help once a project's support period ends, billed every period and cancelled at any time.") }}</p>
        <div v-if="toggle" class="lw-bill">
          <div :aria-label="t('lw.care.period', 'Billing period')" class="lw-seg" role="radiogroup">
            <button :aria-checked="period === 'm' ? 'true' : 'false'" role="radio" type="button" @click="period = 'm'">{{ t("lw.care.monthly", "Monthly") }}</button>
            <button :aria-checked="period === 'y' ? 'true' : 'false'" role="radio" type="button" @click="period = 'y'">
              {{ t("lw.care.annually", "Annually") }}<span v-if="saveMax > 0" class="lw-save">{{ t("lw.care.saveUpTo", "Save up to {n}%", { n: saveMax }) }}</span>
            </button>
          </div>
        </div>
        <lw-fit :count="cards.length" :max="3" :min="240" class="plans">
          <div v-for="c in cards" :key="c.p.id" :class="['lw-plan', { hl: c.badge }]">
            <span v-if="c.badge" class="lw-chip ac" data-shop-text>{{ c.badge }}</span>
            <div class="pl-a">
              <h3 data-shop-text>{{ c.p.title }}</h3>
              <p v-if="c.ideal" class="mut" data-shop-text>{{ c.ideal }}</p>
              <div>
                <span class="amt">{{ money(c.amount) }}</span><span class="per" data-shop-text>{{ c.per }}</span>
              </div>
              <div class="lw-pnote">{{ c.note }}</div>
            </div>
            <div class="pl-b">
              <ul v-if="c.inc.length">
                <li v-for="x in c.inc" :key="x"><lw-icon name="check" small /><span data-shop-text>{{ x }}</span></li>
              </ul>
              <div class="lw-acts">
                <button v-if="toggle" :disabled="c.out" class="lw-btn pri" type="button" @click="startSub(c)">
                  {{ c.out ? t("lw.card.booked", "Fully booked") : t("lw.care.start", "Start plan") }}
                </button>
                <lw-start v-else :label="t('lw.care.start', 'Start plan')" :product="c.p" />
                <router-link :to="contactTo(c.p)" class="lw-btn ghost">{{ t("lw.care.ask", "Ask a question") }}</router-link>
              </div>
            </div>
          </div>
        </lw-fit>
      </div>
    </div>
  </section>
</template>

<script>
import LwIcon from "./LwIcon.vue";
import LwFit from "./LwFit.vue";
import LwStart from "./LwStart.vue";
import { ly, priceView } from "../ly";
import { badgeOf, carePlans, contactRoute, soldOut, spec, subOf, toast, unitLabel , cash as money } from "./lw";
import { currentCurrency } from "../../region-switcher/region";
import { t } from "../../kalio/i18n/kalio-i18n";

const MOCK = import.meta.env.DEV && typeof location !== "undefined" && new URLSearchParams(location.search).has("lwMockSubs");

/** "Updates, daily backups and support hours" -> ["Updates", "Daily backups", "Support hours"]. */
function items(text) {
  return String(text || "")
    .split(/,\s*|\s+and\s+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => x.charAt(0).toUpperCase() + x.slice(1));
}

export default {
  name: "LwCarePlans",
  components: { LwIcon, LwFit, LwStart },
  data: () => ({ ly, period: "m" }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    plans() {
      void this.ly.products;
      const list = carePlans();
      if (!MOCK) return list;
      /* dev check of the toggle: made-up Monthly and Yearly prices (the yearly at ten months) */
      return list.map((p) => ({
        ...p,
        subscription_prices: [
          { id: -1, title: "Monthly", period: "Monthly", price: p.price, currency: p.currency, enable: true },
          { id: -2, title: "Yearly", period: "Yearly", price: p.price * 10, currency: p.currency, enable: true },
        ],
      }));
    },
    toggle() {
      return this.plans.length > 0 && this.plans.every((p) => subOf(p, "Monthly") && subOf(p, "Yearly"));
    },
    saveMax() {
      return this.toggle ? Math.max(...this.plans.map((p) => this.save(p))) : 0;
    },
    cards() {
      void currentCurrency();
      return this.plans.map((p) => {
        const base = {
          p,
          badge: badgeOf(p),
          ideal: spec(p, "Ideal for"),
          inc: items(spec(p, "deliverables")).slice(0, 7),
          out: soldOut(p),
        };
        if (!this.toggle) {
          return { ...base, amount: priceView(this.shop, p).now, per: unitLabel(p), note: "" };
        }
        const m = subOf(p, "Monthly");
        const y = subOf(p, "Yearly");
        const yearly = this.period === "y";
        const s = this.save(p);
        return {
          ...base,
          sub: yearly ? y : m,
          amount: Number(yearly ? y.price : m.price),
          per: yearly ? t("lw.care.perYear", "/ year") : t("lw.care.perMonth", "/ month"),
          note: yearly
            ? t("lw.care.billedYearly", "{monthly} a month, billed yearly", { monthly: money(Number(y.price) / 12) }) + (s > 0 ? " · " + t("lw.care.save", "Save {n}%", { n: s }) : "")
            : t("lw.care.orYear", "or {yearly} a year", { yearly: money(Number(y.price)) }),
        };
      });
    },
  },
  methods: {
    t,
    money,
    contactTo: contactRoute,
    save(p) {
      const m = Number(subOf(p, "Monthly")?.price) || 0;
      const y = Number(subOf(p, "Yearly")?.price) || 0;
      return m > 0 && y > 0 ? Math.max(0, Math.round((1 - y / (m * 12)) * 100)) : 0;
    },
    /* a subscription plan goes to the cart with the chosen period's real price */
    startSub(c) {
      if (MOCK || !c.sub) {
        toast(t("lw.care.mockNote", "Dev check: the toggle works; mocked prices are never added to the cart."));
        return;
      }
      new Promise((resolve, reject) => this.AddToBasket(this.shop.name, c.p, null, 1, reject, resolve, null, null, c.sub)).then(() =>
        toast(t("lw.toast.added", "{name} added to cart", { name: c.p.title })),
      );
    },
  },
};
</script>
