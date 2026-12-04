<!--
  A row of cards that fits the live count (the kit's rule: no empty column): as many columns as fit at `min`
  wide, at most `max`, and only a count that divides the cards (or is the count itself). One card on a wide row
  gets the wide layout (class "one"). The children are the cards; `count` is how many are drawn.
-->
<template>
  <div ref="el" :class="['lw-fit', { one: wide1 }]" :style="{ '--cols': cols }">
    <slot />
  </div>
</template>

<script>
import { fitCols } from "./lw";

export default {
  name: "LwFit",
  props: {
    count: { type: Number, required: true },
    min: { type: Number, default: 260 },
    max: { type: Number, default: 4 },
    /** a lone card stays a card (never the wide layout) */
    noWide: { type: Boolean, default: false },
  },
  data: () => ({ width: 1200 }),
  computed: {
    cols() {
      return fitCols(this.count, this.width, this.min, this.max);
    },
    wide1() {
      return !this.noWide && this.cols === 1 && this.width >= 700;
    },
  },
  mounted() {
    this.measure();
    if ("ResizeObserver" in window) {
      this.ro = new ResizeObserver(() => this.measure());
      this.ro.observe(this.$refs.el);
    }
  },
  beforeUnmount() {
    this.ro?.disconnect();
  },
  methods: {
    measure() {
      const w = this.$refs.el?.clientWidth;
      if (w) this.width = w;
    },
  },
};
</script>
