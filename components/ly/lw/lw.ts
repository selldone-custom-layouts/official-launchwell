/*
 * Launchwell Lead Studio — the shared reads and helpers of the lead-generation Layout (mockups/lead-gen.html).
 *
 * Everything here reads the live shop: the services (Selldone products, type SERVICE), their areas (the root
 * categories), the specs a service states (delivery window, revisions, support), its stock as open slots, its
 * Selldone badges, its real subscription prices, the blog's case studies and the shop's own contact details.
 * Nothing names a service, a price, a phone number or a review: another shop that imports the Layout gets its own.
 */
import { reactive } from "vue";
import { catOf, catTitle, catTo, ly, money, priceView, specValue } from "../ly";
import { t } from "../../kalio/i18n/kalio-i18n";
import { isDemoPost, journalPage, journalPost } from "../../kalio/pages/kalio-journal";

declare const window: any;

/* ━━━━━━━━━━━━ Services ━━━━━━━━━━━━ */

/** The areas in the shop's order: its own sort when it set one, else the order it created them in (Selldone lists
    unsorted categories by name). */
function areaOrder(): any[] {
  return [...ly.cats].sort((a: any, b: any) => (Number(a.order) || 0) - (Number(b.order) || 0) || a.id - b.id);
}

/** The live services in the shop's order: by area, then by id. */
export function services(): any[] {
  const order = new Map(areaOrder().map((c: any, i: number) => [c.id, i]));
  return [...ly.products].sort((a, b) => (order.get(a.category_id) ?? 99) - (order.get(b.category_id) ?? 99) || a.id - b.id);
}

export function servicesIn(catId: number): any[] {
  return services().filter((p) => p.category_id === catId);
}

/** The areas that hold at least one service. */
export function areas(): any[] {
  return areaOrder().filter((c: any) => ly.products.some((p: any) => p.category_id === c.id));
}

/** A spec value by any of its usual names (the shop's specs are its own words). */
const SPEC_KEYS: Record<string, string[]> = {
  delivery: ["Delivery time", "Delivery", "Delivery window", "Timeline", "Duration"],
  revisions: ["Revisions", "Revision rounds"],
  support: ["Support after launch", "Support"],
  engagement: ["Engagement"],
  deliverables: ["Deliverables"],
};
export function spec(p: any, key: keyof typeof SPEC_KEYS | string): string {
  for (const k of SPEC_KEYS[key] || [key]) {
    const v = specValue(p, k);
    if (v) return v;
  }
  return "";
}

/** "/ project": the unit the shop sells the service by. */
export function unitLabel(p: any): string {
  const u = String(p?.unit || "").trim();
  return u ? `/ ${u}` : "";
}

/** The real subscription prices the shop set on a product (enabled, in the visitor's currency when given). */
export function subPrices(p: any): any[] {
  return (p?.subscription_prices || []).filter((s: any) => s && s.enable !== false && Number(s.price) >= 0);
}
export function subOf(p: any, period: "Monthly" | "Yearly"): any {
  return subPrices(p).find((s: any) => s.period === period) || null;
}

/** A service billed again and again (a subscription, a monthly or yearly unit): left out of "Services from". */
export function isRecurring(p: any): boolean {
  if (!p) return false;
  if (p.type === "SUBSCRIPTION" || subPrices(p).length) return true;
  const unit = String(p.unit || "").toLowerCase();
  const eng = spec(p, "engagement").toLowerCase();
  return /^(month|year|week|quarter)/.test(unit) || /^(monthly|yearly|annual)/.test(eng);
}

/** The care plans: the services billed every period (subscriptions, monthly units). */
export function carePlans(): any[] {
  return services().filter(isRecurring);
}

/** The lowest final price among the one-off services ("Services from $X"), in the visitor's currency. */
export function fromPrice(shop: any): string {
  const now = ly.products.filter((p: any) => !isRecurring(p)).map((p: any) => priceView(shop, p).now).filter((n: number) => n > 0);
  return now.length ? cash(Math.min(...now)) : "";
}

/** The open slots from the stock ("8 slots available"), or fully booked. */
export function soldOut(p: any): boolean {
  return !(Number(p?.quantity) > 0);
}
export function slotsLine(p: any): string {
  if (soldOut(p)) return t("lw.slots.none", "Fully booked: no slots open right now");
  const n = Number(p.quantity);
  return t("lw.slots.n", { one: "{n} slot available", other: "{n} slots available" }, { n });
}

/** A Selldone badge or ribbon the shop set on the service ("Most popular"); "" when there is none. */
export function badgeOf(p: any): string {
  const b = p?.badges;
  const list = Array.isArray(b) ? b : b && typeof b === "object" ? Object.values(b) : [];
  for (const x of list) {
    const name = typeof x === "string" ? x : x?.title || x?.name || x?.label;
    if (name) return String(name);
  }
  const r = p?.ribbon;
  if (r && typeof r === "object" && (r.title || r.label) && !r.mode) return String(r.title || r.label);
  return "";
}

export function areaName(p: any): string {
  return catTitle(p?.category || catOf(p?.category_id));
}
export function areaTo(p: any) {
  const c = p?.category || catOf(p?.category_id);
  return c ? catTo(c) : servicesRoute();
}

/* ━━━━━━━━━━━━ Routes ━━━━━━━━━━━━ */

export function servicesRoute(query: Record<string, any> = {}) {
  return { name: "LwServices", query };
}
export function workRoute() {
  return { name: "LwWork" };
}
/** Contact, with a service preselected when given (?s=<id>). */
export function contactRoute(p: any = null) {
  const r = window.$storefront.routes;
  return p ? { name: r.SHOP_CONTACT_US, query: { s: String(p.id || p) } } : { name: r.SHOP_CONTACT_US };
}
export function faqRoute() {
  return { name: "ShopFAQ" };
}

/* ━━━━━━━━━━━━ Rows fit the live count (the kit's rule) ━━━━━━━━━━━━ */

/** Columns for n cards: as many as fit (min width), at most max, and only a count that leaves no empty column
    (n divisible by it, or n itself). */
export function fitCols(n: number, width: number, min: number, max: number, gap = 20): number {
  if (n <= 0) return 1;
  const cap = Math.max(1, Math.min(max, Math.floor((width + gap) / (min + gap))));
  for (let k = Math.min(cap, n); k >= 1; k--) if (n % k === 0 || k === n) return k;
  return 1;
}

/* ━━━━━━━━━━━━ The blog: case studies ━━━━━━━━━━━━ */

const CASE = /case[\s-]?stud/i;
export function isCase(post: any): boolean {
  return CASE.test([post?.title, post?.category?.title, ...(post?.tags || [])].filter((x) => typeof x === "string").join(" "));
}

/** A post from Selldone's shared library (demo content): hidden, as the Atelier and Noir Layouts do. */
export function isDemo(post: any): boolean {
  if (/\/app\/article\/images\//.test(String(post?.image || ""))) return true;
  return isDemoPost(post, window.shop || null);
}

let postsRead: Promise<any[]> | null = null;
/** The shop's own posts, newest first, without Selldone's demo posts. */
export function posts(): Promise<any[]> {
  if (!postsRead) {
    postsRead = journalPage({ page: 1, limit: 48 })
      .then(({ articles }) =>
        (articles || [])
          .filter((a: any) => !isDemo(a))
          .sort((a: any, b: any) => String(b.created_at || "").localeCompare(String(a.created_at || ""))),
      )
      .catch(() => {
        postsRead = null;
        return [];
      });
  }
  return postsRead;
}

/** The services a post links to (/product/<id> in its body), in order, once each. */
export function serviceIdsIn(html: string): number[] {
  const out: number[] = [];
  for (const m of String(html || "").matchAll(/\/product\/(\d+)/g)) {
    const id = Number(m[1]);
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

const bodies = new Map<number, Promise<any>>();
/** One post's full record (its body), read once. */
export function postFull(post: any): Promise<any> {
  const id = post?.parent_id || post?.id;
  if (!bodies.has(id)) bodies.set(id, journalPost(id).catch(() => null));
  return bodies.get(id)!;
}

/** "Sample case study: how …" → "How …" for a card's line (the post's own description). */
export function cardLine(text: string): string {
  const s = String(text || "").replace(/^\s*sample case study:\s*/i, "");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
/** "Case study: Helix Health, a patient …" → "Helix Health". */
export function clientOf(title: string): string {
  const s = String(title || "").replace(/^\s*case study:\s*/i, "");
  return s.split(/[,:]| moves | from /)[0].trim() || s;
}

/* ━━━━━━━━━━━━ Leads ━━━━━━━━━━━━ */

/** The budget ranges a lead can pick (the Layout's words). */
export function budgets(): string[] {
  return [
    t("lw.budget.unsure", "Not sure yet"),
    t("lw.budget.b1", "Under $1,000"),
    t("lw.budget.b2", "$1,000 – $5,000"),
    t("lw.budget.b3", "$5,000 – $15,000"),
    t("lw.budget.b4", "$15,000+"),
  ];
}

export interface Lead {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  area?: string;
  service?: string;
  budget?: string;
  message?: string;
  source: string;
}

/** Send a lead to the shop's inbox through Selldone's own contact form call (the Contact page's call). */
export function sendLead(lead: Lead): Promise<void> {
  const lines = [
    lead.message ? lead.message.trim() : "",
    "",
    lead.area ? `${t("lw.lead.area", "Service area")}: ${lead.area}` : "",
    lead.service ? `${t("lw.lead.service", "Service")}: ${lead.service}` : "",
    lead.budget ? `${t("lw.lead.budget", "Budget")}: ${lead.budget}` : "",
    lead.company ? `${t("lw.lead.company", "Company")}: ${lead.company}` : "",
    lead.phone ? `${t("lw.lead.phone", "Phone")}: ${lead.phone}` : "",
    `${t("lw.lead.from", "Sent from")}: ${lead.source}`,
  ].filter((x, i) => x || i === 1);
  const message = lines.join("\n").replace(/^\n+/, "").trim();
  return window.axios
    .post(window.XAPI.POST_CONTACT_US_FORM(window.$storefront.name), {
      name: lead.name,
      email: lead.email,
      phone: lead.phone || null,
      message,
      /* Selldone accepts only its support categories (SupportCategory: Advisor, Financial, Technical); a quote is advice */
      category: "Advisor",
      url: window.location.href,
    })
    .then(({ data }: any) => {
      if (data?.error) throw new Error(data.error_msg || "error");
    });
}

/* ━━━━━━━━━━━━ The quick contact pill and the toast ━━━━━━━━━━━━ */

/** Lead forms on screen right now (the quick contact pill steps aside while any is). */
export const lw = reactive({ formsOnScreen: 0, toast: "", toastAt: 0 });

let io: IntersectionObserver | null = null;
const seen = new Set<Element>();
export function watchForm(el: Element): void {
  if (!("IntersectionObserver" in window)) return;
  if (!io)
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
        lw.formsOnScreen = seen.size;
      },
      { threshold: 0.15 },
    );
  io.observe(el);
}
export function unwatchForm(el: Element): void {
  io?.unobserve(el);
  seen.delete(el);
  lw.formsOnScreen = seen.size;
}

let toastTimer: any = 0;
export function toast(text: string): void {
  lw.toast = text;
  lw.toastAt = Date.now();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (lw.toast = ""), 3200);
}

/* ━━━━━━━━━━━━ Reviews (real Selldone product reviews) ━━━━━━━━━━━━ */

let reviewsRead: Promise<any[]> | null = null;
/** Up to `count` written reviews on the rated services: the comment, the reviewer's first name, the rating and the
    service. None when no service has a rating (the section is then hidden). */
export function reviews(count = 3): Promise<any[]> {
  if (!reviewsRead) {
    reviewsRead = (async () => {
      const rated = ly.products.filter((p: any) => Number(p.rate_count) > 0).sort((a: any, b: any) => b.rate_count - a.rate_count);
      const out: any[] = [];
      for (const p of rated.slice(0, 6)) {
        if (out.length >= count) break;
        try {
          const { data } = await window.axios.get(window.XAPI.GET_PRODUCT_INFO(window.$storefront.name, p.id));
          const articleId = data?.product?.article_pack?.article?.id;
          if (!articleId) continue;
          const res = await window.axios.get(window.GAPI.GET_COMMENTS(articleId), { params: { offset: 0, limit: 6, product: true } });
          const rates = res.data?.user_rates || [];
          for (const c of res.data?.comments || []) {
            const body = String(c?.body || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
            if (body.length < 8) continue;
            const mine = rates.filter((r: any) => r.user_id === c.user_id);
            const rate = mine.length ? mine.reduce((s: number, r: any) => s + Number(r.rate || 0), 0) / mine.length : Number(p.rate) || 0;
            const name = String(c?.user?.name || c?.name || "").trim().split(/\s+/)[0];
            out.push({ id: c.id, body, name, rate: Math.round(rate), product: p });
            if (out.length >= count) break;
          }
        } catch {
          /* a service without readable reviews is skipped */
        }
      }
      return out;
    })();
  }
  return reviewsRead;
}

/* ━━━━━━━━━━━━ Words from the live data ━━━━━━━━━━━━ */

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
/** "Six" for 6 in English, the digits otherwise (and past twelve). */
export function countWord(n: number, cap = true): string {
  const en = (document.documentElement.lang || "en").startsWith("en");
  if (!en || n > 12 || n < 0) return String(n);
  const w = WORDS[n];
  return cap ? w.charAt(0).toUpperCase() + w.slice(1) : w;
}

/** The shortest and longest delivery windows the services state ("3 days", "12 weeks"), or null. */
export function deliveryRange(list: any[]): { min: string; max: string } | null {
  const DAYS: Record<string, number> = { day: 1, week: 7, month: 30 };
  let lo: { d: number; s: string } | null = null;
  let hi: { d: number; s: string } | null = null;
  for (const p of list) {
    const v = spec(p, "delivery");
    const m = /(\d+)\s*(?:[–-]\s*(\d+))?\s*(day|week|month)s?/i.exec(v);
    if (!m) continue;
    const unit = m[3].toLowerCase();
    const a = Number(m[1]);
    const b = Number(m[2] || m[1]);
    const word = (n: number) => `${n} ${unit}${n === 1 ? "" : "s"}`;
    if (!lo || a * DAYS[unit] < lo.d) lo = { d: a * DAYS[unit], s: word(a) };
    if (!hi || b * DAYS[unit] > hi.d) hi = { d: b * DAYS[unit], s: word(b) };
  }
  return lo && hi && lo.d < hi.d ? { min: lo.s, max: hi.s } : null;
}

/** How the shop takes payment, in the Layout's words (from its first enabled gateway). */
export function payLine(shop: any): string {
  const g = (shop?.gateways || []).find((x: any) => x && x.enable !== false);
  if (!g) return "";
  if (g.cod || g.type === "cod") return t("lw.pay.cod", "Pay after the kickoff call, nothing is charged online");
  if (g.dir || g.type === "dir" || /^dir_/.test(String(g.code || ""))) return t("lw.pay.dir", "Pay by bank transfer once you order");
  return t("lw.pay.online", "Pay securely online at checkout");
}

/** An amount as the mockup writes it: "$550", "$3,900", "$40.83" (cents only when there are any). */
export function cash(n: number): string {
  const v = Number(n) || 0;
  return money(v, Math.round(v * 100) % 100 === 0);
}
