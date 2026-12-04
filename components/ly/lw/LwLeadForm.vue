<!--
  The quote form (lead-gen.html form.lf). It really sends: Selldone's storefront contact call (POST_CONTACT_US_FORM,
  as the shop's own Contact page does), with the chosen service area, the service (when preselected or picked) and
  the budget written into the message. Missing fields are named under the field; a failed send says so and keeps
  what was typed; a sent request shows the success state.
    kind="hero"     name, email, phone, the service area, the budget (the home's hero)
    kind="cta"      the same, two to a row (the closing band)
    kind="contact"  name, company, email, phone, the service (grouped by area), the budget and the project text;
                    ?s=<service id> preselects the service (Get a quote on a card)
-->
<template>
  <form ref="form" :class="['lw-lf', kind, { sent }]" novalidate @submit.prevent="send">
    <div v-if="!sent" class="fbody">
      <h3>{{ kind === "contact" ? t("lw.lf.project", "Your project") : t("lw.lf.title", "Get a free quote") }}</h3>
      <p v-if="kind === 'hero'" class="sub">{{ t("lw.lf.sub", "Tell us what you need. We reply by email with next steps.") }}</p>
      <div v-if="kind === 'contact' && picked" class="pre">
        <span>{{ t("lw.lf.selected", "Selected: {name}", { name: picked.title }) }}</span>
        <button :aria-label="t('lw.lf.clear', 'Clear the selected service')" class="lw-icb" type="button" @click="form.service = ''"><lw-icon name="x" small /></button>
      </div>
      <div class="fgrid">
        <label :class="['lw-fld', kind === 'contact' ? '' : 'full', { bad: errs.name }]"
          ><span>{{ t("lw.lf.name", "Your name") }}</span
          ><input v-model.trim="form.name" autocomplete="name" class="in" name="name" :placeholder="t('lw.lf.namePh', 'Alex Morgan')" required /><em v-if="errs.name" class="err">{{ errs.name }}</em></label
        >
        <label v-if="kind === 'contact'" class="lw-fld"
          ><span>{{ t("lw.lf.company", "Company") }}</span><input v-model.trim="form.company" autocomplete="organization" class="in" name="company" :placeholder="t('lw.lf.optional', 'Optional')"
        /></label>
        <label :class="['lw-fld', { bad: errs.email }]"
          ><span>{{ t("lw.lf.email", "Email") }}</span
          ><input v-model.trim="form.email" autocomplete="email" class="in" name="email" :placeholder="t('lw.lf.emailPh', 'you@company.com')" required type="email" /><em v-if="errs.email" class="err">{{
            errs.email
          }}</em></label
        >
        <label class="lw-fld"
          ><span>{{ t("lw.lf.phone", "Phone") }}</span><input v-model.trim="form.phone" autocomplete="tel" class="in" name="phone" :placeholder="t('lw.lf.optional', 'Optional')" type="tel"
        /></label>
        <label v-if="kind !== 'contact'" :class="['lw-fld', { full: kind === 'hero' }]"
          ><span>{{ t("lw.lf.need", "What do you need?") }}</span
          ><select v-model="form.area" class="in" name="need">
            <option value="">{{ t("lw.lf.chooseArea", "Choose a service area") }}</option>
            <option v-for="c in cats" :key="c.id" :value="catTitle(c)">{{ catTitle(c) }}</option>
            <option :value="t('lw.budget.unsure', 'Not sure yet')">{{ t("lw.budget.unsure", "Not sure yet") }}</option>
          </select></label
        >
        <label v-else class="lw-fld full"
          ><span>{{ t("lw.lf.service", "Service") }}</span
          ><select v-model="form.service" class="in" name="service">
            <option value="">{{ t("lw.budget.unsure", "Not sure yet") }}</option>
            <optgroup v-for="g in groups" :key="g.id" :label="g.title">
              <option v-for="p in g.list" :key="p.id" :value="String(p.id)">{{ optionLine(p) }}</option>
            </optgroup>
          </select></label
        >
        <label :class="['lw-fld', { full: kind !== 'cta' }]"
          ><span>{{ t("lw.lf.budget", "Budget") }}</span
          ><select v-model="form.budget" class="in" name="budget">
            <option v-for="b in budgets" :key="b" :value="b">{{ b }}</option>
          </select></label
        >
        <label v-if="kind === 'contact'" class="lw-fld full"
          ><span>{{ t("lw.lf.about", "About the project") }}</span
          ><textarea v-model="form.message" class="in" name="msg" :placeholder="t('lw.lf.aboutPh', 'Goals, pages or features, deadline, links to your current site…')" rows="5"></textarea
        ></label>
      </div>
      <p v-if="failed" class="lw-fail" role="alert"><lw-icon name="info" small />{{ failed }}</p>
      <button :aria-disabled="busy ? 'true' : undefined" class="lw-btn pri wide" type="submit">
        {{ busy ? t("lw.lf.sending", "Sending…") : t("lw.lf.send", "Send my request") }}<lw-icon v-if="!busy" name="arrow" small />
      </button>
      <p v-if="kind !== 'cta'" class="fnote">
        {{ kind === "contact" ? t("lw.lf.noteInbox", "Sent to the shop's contact inbox.") : t("lw.lf.note", "Your details are only used to answer you.") }}
        <router-link :to="privacyTo">{{ t("lw.lf.privacy", "Privacy policy") }}</router-link>
      </p>
    </div>
    <div v-else class="done" role="status">
      <div class="ok"><lw-icon name="check" /></div>
      <h3>{{ t("lw.lf.sentT", "Thanks, request sent") }}</h3>
      <p>{{ t("lw.lf.sentP", "Your request went to the {shop} team. We will reply by email to book a short kickoff call.", { shop: shopName }) }}</p>
      <div class="done-a">
        <router-link :to="servicesTo" class="lw-btn ghost">{{ t("lw.lf.browse", "Browse services") }}</router-link>
        <button class="lw-btn ghost" type="button" @click="again">{{ t("lw.lf.another", "Send another") }}</button>
      </div>
    </div>
  </form>
</template>

<script>
import LwIcon from "./LwIcon.vue";
import { catTitle, ly, priceView } from "../ly";
import { areas, budgets, sendLead, servicesIn, servicesRoute, unitLabel, unwatchForm, watchForm , cash as money } from "./lw";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LwLeadForm",
  components: { LwIcon },
  props: {
    kind: { type: String, default: "hero" },
    /** the service to preselect (Contact reads ?s=) */
    preselect: { type: [String, Number], default: "" },
  },
  data: () => ({
    ly,
    form: { name: "", email: "", phone: "", company: "", area: "", service: "", budget: "", message: "" },
    errs: { name: "", email: "" },
    busy: false,
    sent: false,
    failed: "",
  }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    shopName() {
      const n = this.shop?.title || "";
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    cats() {
      return areas();
    },
    groups() {
      return this.cats.map((c) => ({ id: c.id, title: catTitle(c), list: servicesIn(c.id) })).filter((g) => g.list.length);
    },
    budgets() {
      return budgets();
    },
    picked() {
      return this.form.service ? this.ly.products.find((p) => String(p.id) === String(this.form.service)) || null : null;
    },
    privacyTo() {
      return { name: window.$storefront.routes.SHOP_PROFILE_PAGE_PRIVACY };
    },
    servicesTo() {
      return servicesRoute();
    },
  },
  watch: {
    preselect: {
      handler(v) {
        if (v) this.form.service = String(v);
      },
      immediate: true,
    },
  },
  created() {
    this.form.budget = budgets()[0];
    const u = this.$store.getters.getUser;
    if (u) {
      this.form.name = u.name || "";
      this.form.email = u.email || "";
    }
  },
  mounted() {
    watchForm(this.$refs.form);
  },
  beforeUnmount() {
    unwatchForm(this.$refs.form);
  },
  methods: {
    t,
    catTitle,
    optionLine(p) {
      return `${p.title} · ${money(priceView(this.shop, p).now)} ${unitLabel(p)}`.trim();
    },
    check() {
      const f = this.form;
      this.errs = {
        name: f.name.length > 1 ? "" : t("lw.lf.errName", "Add your name"),
        email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email) ? "" : t("lw.lf.errEmail", "Add a valid email address"),
      };
      const first = ["name", "email"].find((k) => this.errs[k]);
      if (first) this.$refs.form.querySelector(`[name="${first}"]`)?.focus();
      return !first;
    },
    send() {
      if (this.busy) return;
      this.failed = "";
      if (!this.check()) return;
      this.busy = true;
      const p = this.picked;
      const area = this.kind === "contact" ? (p ? catTitle(this.cats.find((c) => c.id === p.category_id)) : "") : this.form.area;
      const where = { hero: t("lw.lead.srcHero", "the home page quote form"), cta: t("lw.lead.srcCta", "the closing quote form"), contact: t("lw.lead.srcContact", "the Contact page") }[this.kind];
      sendLead({
        name: this.form.name,
        email: this.form.email,
        phone: this.form.phone,
        company: this.form.company,
        area,
        service: p ? `${p.title} (#${p.id})` : "",
        budget: this.form.budget,
        message: this.form.message || (this.kind === "contact" ? "" : t("lw.lead.quote", "Quote request")),
        source: `${where} · ${window.location.href}`,
      })
        .then(() => {
          this.sent = true;
          this.$nextTick(() => this.$refs.form?.querySelector(".done h3")?.scrollIntoView?.({ block: "nearest" }));
        })
        .catch(() => (this.failed = t("lw.lf.failed", "Your request did not go through. Please check your connection and try again.")))
        .finally(() => (this.busy = false));
    },
    again() {
      this.sent = false;
      this.form.message = "";
    },
  },
};
</script>
