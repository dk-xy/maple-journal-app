<template>
  <div class="difficulty-selector">
    <div class="edit-difficulty" v-for="cat in categories" :key="cat.label">
      <div class="difficulty-frequency-label">{{ cat.label }}</div>
      <div class="all-difficulties-container">
        <button
          type="button"
          class="boss-difficulty-selector"
          :class="{ 'is-completed': difficulty.CompletionStatus }"
          v-for="(difficulty, diffIndex) in cat.difficulties"
          :key="`${cat.label}-${diffIndex}`"
          @click="toggleCompletion(difficulty)"
          :aria-pressed="difficulty.CompletionStatus"
        >
          <span :class="['difficulty-capsule', difficulty.CompletionStatus ? difficulty.DifficultyName : 'none-capsule']">
            {{ difficulty.DifficultyName }}
          </span>
          <CompletionBadge :completed="difficulty.CompletionStatus" variant="dark" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import CompletionBadge from '../../CompletionBadge.vue'

const props = defineProps({
  difficulties: {
    type: Array,
    required: true
  },
  handleChange: {
    type: Function,
    required: true
  }
})

const categories = computed(() => {
  const resets = ['Daily', 'Weekly', 'Monthly']
  const groups = []

  for (const reset of resets) {
    const diffs = props.difficulties.filter(d => d.DifficultyReset === reset && d.isActive)
    if (diffs.length > 0) {
      groups.push({ label: reset, difficulties: diffs })
    }
  }

  return groups
})

function toggleCompletion(difficulty) {
  difficulty.CompletionStatus = !difficulty.CompletionStatus
  props.handleChange(difficulty)
}
</script>

<style scoped>
.difficulty-selector {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.edit-difficulty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
  padding: 6px 12px;
}

.difficulty-frequency-label {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--dark-brown);
  opacity: 0.9;
}

.all-difficulties-container {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.boss-difficulty-selector {
  display: flex;
  gap: 6px;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.77);
  box-shadow: 0px 4px 4px 0px rgba(0, 0, 0, 0.25) inset;
  padding: 2px 6px 2px 2px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  cursor: pointer;
  transition: border-color 0.15s ease-in-out, background-color 0.15s ease-in-out;
}

.boss-difficulty-selector:hover {
  border-color: rgba(255, 255, 255, 0.45);
  background-color: rgba(0, 0, 0, 0.88);
}

.difficulty-capsule {
  padding: 2px 10px;
  border-radius: 16px;
  min-width: 58px;
  text-align: center;
  color: white;
  font-size: 0.85rem;
  font-weight: 600;
  text-transform: capitalize;
  display: inline-block;
  user-select: none;
}

.difficulty-capsule.none-capsule {
  background: rgba(255, 255, 255, 0.15);
  border: 1px dashed rgba(255, 255, 255, 0.4);
  color: rgba(255, 255, 255, 0.75);
}
</style>
