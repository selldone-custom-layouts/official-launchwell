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
  <form ref="form" :class="['lw-lf', kind, { sent }]" novalidate @change="readFields" @submit.prevent="send">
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
          ><lw-select v-model="form.area" :options="areaOptions" name="need" /></label
        >
        <label v-else class="lw-fld full"
          ><span>{{ t("lw.lf.service", "Service") }}</span
          ><lw-select v-model="form.service" :lead="[{ value: '', label: t('lw.budget.unsure', 'Not sure yet') }]" :options="serviceGroups" grouped name="service" /></label
        >
        <label :class="['lw-fld', { full: kind !== 'cta' }]"
          ><span>{{ t("lw.lf.budget", "Budget") }}</span
          ><lw-select v-model="form.budget" :options="budgets.map((b) => ({ value: b, label: b }))" name="budget" /></label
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
import LwSelect from "./LwSelect.vue";
import { catTitle, ly, priceView } from "../ly";
import { areas, budgets, sendLead, servicesIn, servicesRoute, unitLabel, unwatchForm, watchForm , cash as money } from "./lw";
import { t } from "../../kalio/i18n/kalio-i18n";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/* the form's field names and the data they fill */
const FIELDS = { name: "name", email: "email", phone: "phone", company: "company", need: "area", service: "service", budget: "budget", msg: "message" };

export default {
  name: "LwLeadForm",
  components: { LwIcon, LwSelect },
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
    areaOptions() {
      const unsure = t("lw.budget.unsure", "Not sure yet");
      return [{ value: "", label: t("lw.lf.chooseArea", "Choose a service area") }, ...this.cats.map((c) => ({ value: catTitle(c), label: catTitle(c) })), { value: unsure, label: unsure }];
    },
    serviceGroups() {
      return this.groups.map((g) => ({ label: g.title, options: g.list.map((p) => ({ value: String(p.id), label: this.optionLine(p) })) }));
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
    /* a field put right clears its note at once (the note does not wait for the next send) */
    "form.name"(v) {
      if (this.errs.name && v.trim().length > 1) this.errs.name = "";
    },
    "form.email"(v) {
      if (this.errs.email && EMAIL.test(v.trim())) this.errs.email = "";
    },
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
    /* Browser autofill can fill a field without an input event (Chrome hands the value to the page only after the
       visitor's first click or key), so v-model may still hold "" while the field shows a name. Read what the fields
       really hold before checking or sending. */
    readFields() {
      const el = this.$refs.form;
      if (!el) return;
      for (const [n, key] of Object.entries(FIELDS)) {
        const f = el.querySelector(`[name="${n}"]`);
        if (!f) continue;
        const v = key === "message" ? f.value : String(f.value || "").trim();
        if (v !== this.form[key]) this.form[key] = v;
      }
    },
    check() {
      this.readFields();
      const f = this.form;
      this.errs = {
        name: f.name.length > 1 ? "" : t("lw.lf.errName", "Add your name"),
        email: EMAIL.test(f.email) ? "" : t("lw.lf.errEmail", "Add a valid email address"),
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
