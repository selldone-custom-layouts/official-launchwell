<!--
  Contact (design/contact-b.html, pages-read.js contact):
  the title band ("Contact <shop>"); three cards on the band colour — Visit
  (the address and the pickup counter's words), Call or write (the phone
  large, the email), Hours (the open line and the open days as pills);
  then "Send <shop> a message": the counter on a real map (the shop's own
  location; LyMap) with its address under it, beside the form (name,
  email, message, Send, "Or call …"), sent with Selldone's own contact
  call; missing fields are named under each field before sending. Last,
  "Before you write" with links to the answers. Only what the shop has:
  no phone, no card line; no location, the map's calm colour and the pin.
  When the shop has written its own "Contact us" page, its text shows above
  the form.
-->
<template>
  <!-- Launchwell: Contact with the quote form (lead-gen.html #p-contact) -->
  <lw-contact-page />
</template>

<script lang="ts">
import LyIcon from "@app-storefront/components/ly/LyIcon.vue";
import LyArt from "@app-storefront/components/ly/LyArt.vue";
import LyPt from "@app-storefront/components/ly/ui/LyPt.vue";
import LyMap from "@app-storefront/components/ly/read/LyMap.vue";
import LwContactPage from "@app-storefront/components/ly/lw/pages/LwContactPage.vue";
import { openLine as openWords, shopFacts } from "@app-storefront/components/ly/ly";
import { cityLine, ownText, shopName, shopProfile, streetOf } from "@app-storefront/components/ly/read/rd";
import { t } from "@app-storefront/components/kalio/i18n/kalio-i18n";

export default {
  name: "StorefrontPageOfficialContactUs",
  components: { LwContactPage, LyIcon, LyArt, LyPt, LyMap },
  inject: ["$shop"],

  data: () => ({
    profile: null as any,
    form: { name: "", email: "", message: "" },
    errs: { name: "", email: "", message: "" } as Record<string, string>,
    busy: false,
    sent: false,
    failed: "",
  }),

  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    f() {
      return shopFacts(this.shop);
    },
    name() {
      return shopName(this.shop);
    },
    street() {
      return streetOf(this.f);
    },
    cityLine() {
      return [cityLine(this.f), this.f.country].filter(Boolean).join(", ");
    },
    open() {
      return openWords(this.f);
    },
    tel() {
      return "tel:" + String(this.f.phone || "").replace(/[^\d+]/g, "");
    },
    capNote() {
      return this.f.pickupNote ? this.f.pickupNote.split(".")[0] : "";
    },
    lede() {
      return t("ly.rd.ctLede", "Come to the counter, call, or write — the bakery answers every message.");
    },
    topics() {
      const f = this.f;
      const out: string[] = [];
      if (f.courier) out.push(f.courier.windows.length ? t("ly.rd.qWindows", "Delivery windows") : t("ly.rd.qDelivery", "Delivery"));
      else if (f.shipping) out.push(t("ly.rd.qShipping", "Shipping"));
      if (f.pickup) out.push(t("ly.rd.qPickup", "Pickup at the counter"));
      out.push(f.gateway?.cod ? t("ly.rd.qCod", "Cash on delivery") : t("ly.rd.qPay", "Payment"));
      out.push(t("ly.rd.qAllergens", "Allergens"));
      return out;
    },
    faqTo() {
      return this.$router.hasRoute("ShopFAQ") ? { name: "ShopFAQ" } : { name: window.$storefront.routes.SHOP_CONTACT_US };
    },
    own() {
      return ownText(this.profile?.body);
    },
    ownHtml() {
      return String(this.profile?.body || "").replace(/\scontenteditable="[^"]*"/g, "");
    },
  },

  created() {
    this.setPageTitle?.(t("ly.rd.contact", "Contact"));
    shopProfile(this.$shop.name, "contact-us").then((p) => (this.profile = p));
    const u = this.USER?.();
    if (u) {
      this.form.name = u.name || "";
      this.form.email = u.email || "";
    }
  },

  methods: {
    t,
    /* "Mon", in the page's language (Selldone keeps the days in English). */
    dayShort(day: string) {
      const i = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].indexOf(day);
      if (i < 0) return day.slice(0, 3);
      try {
        return new Date(Date.UTC(2023, 0, 1 + i)).toLocaleDateString(document.documentElement.lang || "en", { weekday: "short", timeZone: "UTC" });
      } catch {
        return day.slice(0, 3);
      }
    },
    check() {
      const f = this.form;
      this.errs = {
        name: f.name.length > 1 ? "" : t("ly.rd.errName", "Add your name"),
        email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email) ? "" : t("ly.rd.errEmail", "Add a valid email address"),
        message: f.message.trim().length > 3 ? "" : t("ly.rd.errMessage", "Write a message"),
      };
      const first = ["name", "email", "message"].find((k) => this.errs[k]);
      if (first) (this.$el.querySelector(`[name="${first}"]`) as HTMLElement | null)?.focus();
      return !first;
    },
    send() {
      if (this.busy) return;
      this.failed = "";
      if (!this.check()) return;
      this.busy = true;
      window.axios
        .post(window.XAPI.POST_CONTACT_US_FORM(this.$shop.name), {
          name: this.form.name,
          email: this.form.email,
          phone: this.USER?.()?.phone || null,
          message: this.form.message.trim(),
          category: "Contact",
          url: window.location.href,
        })
        .then(({ data }: any) => {
          if (data?.error) {
            this.failed = t("ly.rd.failed", "That did not go through. Please try again.");
            return;
          }
          this.form.message = "";
          this.sent = true;
        })
        .catch(() => (this.failed = t("ly.rd.failedLater", "That did not go through. Please try again in a moment.")))
        .finally(() => (this.busy = false));
    },
  },
};
</script>
