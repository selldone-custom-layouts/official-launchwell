<!--
  The quote form's pick lists (service area, service, budget) in Launchwell's own look: a pill like the other fields
  and a rounded list in the page's colours, instead of the browser's square grey list.
  - A mouse or trackpad gets this list: arrows, Home/End, Enter/Space, Esc, Tab and type-ahead work; the list opens
    up when there is no room below, and sits fixed on screen (at most 360 px tall) so a rounded box around the form cannot clip it.
  - A touch screen keeps the phone's own picker (the wheel or sheet people know), styled as the same pill.
  - The list sits inside the field's <label>: a click in it is prevented, else the label clicks the field and the
    list opens again right after a choice closed it.
  - A hidden field carries the value under `name`, so the form reads it like any other field.
  options: [{ value, label }] or groups [{ label, options: [{ value, label }] }] (with `grouped`).
-->
<template>
  <select v-if="touch" :aria-label="label || undefined" :name="name" :value="modelValue" class="in" @change="pick($event.target.value)">
    <template v-if="grouped">
      <option v-for="o in lead" :key="'l' + o.value" :value="o.value">{{ o.label }}</option>
      <optgroup v-for="g in options" :key="g.label" :label="g.label">
        <option v-for="o in g.options" :key="o.value" :value="o.value">{{ o.label }}</option>
      </optgroup>
    </template>
    <template v-else>
      <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
    </template>
  </select>
  <div v-else :class="['lw-sel', { open }]">
    <input :name="name" :value="modelValue" type="hidden" />
    <button
      ref="btn"
      :aria-activedescendant="open && active >= 0 ? uid + '-' + active : undefined"
      :aria-controls="uid"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-label="label || undefined"
      aria-haspopup="listbox"
      class="in lw-sel-btn"
      role="combobox"
      type="button"
      @click="toggle"
      @keydown="key"
      @blur="onBlur"
    >
      <span class="v">{{ current ? current.label : "" }}</span><lw-icon class="chev" name="chev" small />
    </button>
    <div v-if="open" ref="pop" :class="['lw-sel-pop', { up }]" :style="pos" @click.prevent @mousedown.prevent>
      <ul :id="uid" :aria-label="label || undefined" role="listbox">
        <template v-for="row in rows" :key="row.key">
          <li v-if="row.head" class="gh" role="presentation">{{ row.label }}</li>
          <li
            v-else
            :id="uid + '-' + row.i"
            :aria-selected="row.value === modelValue ? 'true' : 'false'"
            :class="['op', { act: row.i === active, sel: row.value === modelValue }]"
            role="option"
            @click="choose(row.i)"
            @mousemove="active = row.i"
          >
            <span>{{ row.label }}</span><lw-icon v-if="row.value === modelValue" name="check" small />
          </li>
        </template>
      </ul>
    </div>
  </div>
</template>

<script>
import LwIcon from "./LwIcon.vue";

let seq = 0;

export default {
  name: "LwSelect",
  components: { LwIcon },
  props: {
    modelValue: { type: String, default: "" },
    options: { type: Array, default: () => [] },
    /** options is a list of groups; `lead` are the plain options above the groups */
    grouped: { type: Boolean, default: false },
    lead: { type: Array, default: () => [] },
    name: { type: String, default: "" },
    label: { type: String, default: "" },
  },
  emits: ["update:modelValue"],
  data: () => ({
    uid: `lw-sel-${++seq}`,
    touch: typeof window !== "undefined" && !!window.matchMedia?.("(hover: none), (pointer: coarse)").matches,
    open: false,
    up: false,
    active: -1,
    pos: {},
    typed: "",
    typedAt: 0,
  }),
  computed: {
    /** every choosable option, in order */
    flat() {
      return this.grouped ? [...this.lead, ...this.options.flatMap((g) => g.options)] : this.options;
    },
    /** the list's rows: group headings and options (i = the option's place in flat) */
    rows() {
      if (!this.grouped) return this.options.map((o, i) => ({ ...o, i, key: "o" + i }));
      const rows = this.lead.map((o, i) => ({ ...o, i, key: "o" + i }));
      let i = this.lead.length;
      this.options.forEach((g, gi) => {
        rows.push({ head: true, label: g.label, key: "g" + gi });
        g.options.forEach((o) => rows.push({ ...o, i: i, key: "o" + i++ }));
      });
      return rows;
    },
    current() {
      return this.flat.find((o) => o.value === this.modelValue) || null;
    },
  },
  beforeUnmount() {
    this.detach();
  },
  methods: {
    pick(v) {
      this.$emit("update:modelValue", v);
    },
    toggle() {
      this.open ? this.close() : this.show();
    },
    show() {
      if (this.open) return;
      this.active = Math.max(0, this.flat.findIndex((o) => o.value === this.modelValue));
      this.open = true;
      this.place();
      this.$nextTick(() => {
        this.place();
        this.reveal();
      });
      document.addEventListener("pointerdown", this.outside, true);
      window.addEventListener("scroll", this.place, true);
      window.addEventListener("resize", this.place);
    },
    close(focus = false) {
      if (!this.open) return;
      this.open = false;
      this.detach();
      if (focus) this.$refs.btn?.focus();
    },
    detach() {
      document.removeEventListener("pointerdown", this.outside, true);
      window.removeEventListener("scroll", this.place, true);
      window.removeEventListener("resize", this.place);
    },
    outside(e) {
      if (!this.$el.contains(e.target)) this.close();
    },
    onBlur() {
      /* focus left the field (Tab, a click elsewhere): the list closes */
      setTimeout(() => {
        if (document.activeElement !== this.$refs.btn) this.close();
      }, 0);
    },
    /* fixed under the field (over it when there is no room below), as wide as the field */
    place() {
      const b = this.$refs.btn?.getBoundingClientRect();
      if (!b) return;
      const want = Math.min(this.$refs.pop?.scrollHeight || 360, 360);
      const below = window.innerHeight - b.bottom - 12;
      const above = b.top - 12;
      this.up = below < want && above > below;
      const room = Math.max(140, this.up ? above : below);
      this.pos = {
        left: `${b.left}px`,
        width: `${b.width}px`,
        maxHeight: `${Math.min(360, room)}px`,
        ...(this.up ? { bottom: `${window.innerHeight - b.top + 6}px`, top: "auto" } : { top: `${b.bottom + 6}px`, bottom: "auto" }),
      };
    },
    reveal() {
      this.$refs.pop?.querySelector(".op.act")?.scrollIntoView?.({ block: "nearest" });
    },
    choose(i) {
      const o = this.flat[i];
      if (o) this.pick(o.value);
      this.close(true);
    },
    move(i) {
      const n = this.flat.length;
      if (!n) return;
      this.active = Math.min(n - 1, Math.max(0, i));
      this.$nextTick(this.reveal);
    },
    key(e) {
      const k = e.key;
      if (!this.open) {
        if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k)) {
          e.preventDefault();
          this.show();
        } else if (k.length === 1) this.seek(k, true);
        return;
      }
      if (k === "ArrowDown") this.move(this.active + 1);
      else if (k === "ArrowUp") this.move(this.active - 1);
      else if (k === "Home") this.move(0);
      else if (k === "End") this.move(this.flat.length - 1);
      else if (k === "PageDown") this.move(this.active + 6);
      else if (k === "PageUp") this.move(this.active - 6);
      else if (k === "Enter" || k === " ") this.choose(this.active);
      else if (k === "Escape") this.close(true);
      else if (k === "Tab") {
        this.close();
        return;
      } else if (k.length === 1) this.seek(k, false);
      else return;
      e.preventDefault();
    },
    /* type-ahead: the first option starting with what was typed (in the last half second) */
    seek(ch, pickNow) {
      const now = Date.now();
      this.typed = (now - this.typedAt < 500 ? this.typed : "") + ch.toLowerCase();
      this.typedAt = now;
      const from = this.typed.length === 1 ? this.active + 1 : this.active;
      const list = this.flat.map((o, i) => ({ o, i }));
      const hit = [...list.slice(Math.max(0, from)), ...list.slice(0, Math.max(0, from))].find(({ o }) => o.label.toLowerCase().startsWith(this.typed));
      if (!hit) return;
      if (pickNow) this.pick(hit.o.value);
      else this.move(hit.i);
    },
  },
};
</script>
