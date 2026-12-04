<!--
  Atelier: a service order's progress in service words (Received · Confirmed · In progress · Done), drawn from
  Selldone's own order state (basket.delivery_state), in place of the delivery bar (Review · Confirmation ·
  Preparation · Delivered) that a service order has no use for. A cancelled order says so instead.
-->
<template>
  <div class="ly at-steps-wrap">
    <p v-if="cancelled" class="at-steps-off" role="status">{{ t("at.os.cancelled", "This order was cancelled.") }}</p>
    <ol v-else :aria-label="t('at.os.aria', 'Order progress')" class="at-steps">
      <li v-for="(s, i) in steps" :key="s.k" :aria-current="i === now ? 'step' : undefined" :class="['at-step', { done: i < now, cur: i === now }]">
        <span aria-hidden="true" class="at-step-dot"><ly-icon v-if="i < now" name="check" /><template v-else>{{ i + 1 }}</template></span>
        <span class="at-step-t">{{ s.t }}</span>
      </li>
    </ol>
  </div>
</template>

<script>
import LyIcon from "../LyIcon.vue";
import { t } from "../../kalio/i18n/kalio-i18n";

const AT = { CheckQueue: 0, OrderConfirm: 1, PreparingOrder: 2, SentOrder: 2, ToCustomer: 3 };

export default {
  name: "AtServiceSteps",
  components: { LyIcon },
  props: { basket: { type: Object, required: true } },
  computed: {
    cancelled() {
      return this.basket?.status === "Canceled";
    },
    steps() {
      return [
        { k: "r", t: t("at.os.received", "Received") },
        { k: "c", t: t("at.os.confirmed", "Confirmed") },
        { k: "p", t: t("at.os.progress", "In progress") },
        { k: "d", t: t("at.os.done", "Done") },
      ];
    },
    now() {
      const s = AT[this.basket?.delivery_state];
      return s == null ? 0 : s;
    },
  },
  methods: { t },
};
</script>
