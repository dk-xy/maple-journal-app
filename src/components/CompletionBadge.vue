<template>
  <span
    class="completion-badge"
    :class="[
      completed ? 'is-completed' : 'is-incomplete',
      `variant-${variant}`
    ]"
    aria-hidden="true"
  >
    <svg v-if="completed" viewBox="0 0 20 20" class="badge-svg">
      <path
        d="M5.2 10.4L8.4 13.6L14.8 6.8"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <svg v-else viewBox="0 0 20 20" class="badge-svg">
      <line
        x1="6"
        y1="10"
        x2="14"
        y2="10"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
      />
    </svg>
  </span>
</template>

<script setup>
defineProps({
  completed: {
    type: Boolean,
    default: false
  },
  variant: {
    type: String,
    default: 'dark' // 'dark' for dark pills, 'light' for light progression cards
  }
})
</script>

<style scoped>
.completion-badge {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-sizing: border-box;
  transition: all 0.15s ease-in-out;
}

.badge-svg {
  width: 14px;
  height: 14px;
  display: block;
}

/* Incomplete ("-") state */
.completion-badge.is-incomplete.variant-dark {
  background: rgba(255, 255, 255, 0.12);
  border: 1.5px solid rgba(255, 255, 255, 0.4);
  color: rgba(255, 255, 255, 0.75);
}

.completion-badge.is-incomplete.variant-symbol {
  background: rgba(45, 45, 45, 0.08);
  border: 1.5px solid rgba(45, 45, 45, 0.4);
  color: rgba(45, 45, 45, 0.7);
}

.completion-badge.is-incomplete.variant-light {
  background: rgba(110, 71, 50, 0.08);
  border: 1.5px solid rgba(110, 71, 50, 0.35);
  color: rgba(110, 71, 50, 0.65);
}

/* Completed (transparent circle matching section color) */
.completion-badge.is-completed.variant-dark {
  background: transparent;
  border: 1.5px solid #ffffff;
  color: #ffffff;
}

.completion-badge.is-completed.variant-symbol {
  background: transparent;
  border: 1.5px solid var(--dark-text, #2D2D2D);
  color: var(--dark-text, #2D2D2D);
}

.completion-badge.is-completed.variant-light {
  background: transparent;
  border: 1.5px solid var(--dark-brown, #6E4732);
  color: var(--dark-brown, #6E4732);
}
</style>
