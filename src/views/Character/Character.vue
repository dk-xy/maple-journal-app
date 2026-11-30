<script setup>
import { ref, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getCharacters, deleteCharacter } from '../../localStorageService'
import { getClassIcon } from '../../utils/assetLoader'
import Tabs from '../../components/Menus/Tabs.vue'
import CharacterProgression from './CharacterProgression.vue'
import CharacterBosses from './CharacterBosses.vue'

const route = useRoute()
const router = useRouter()
const allCharacters = ref([])
const character = ref(null)
const switcherBarRef = ref(null)

function loadCharacter() {
  const characters = getCharacters()
  allCharacters.value = characters
  const characterId = parseInt(route.params.id) - 1
  character.value = characters[characterId] || null

  nextTick(() => {
    const activeEl = switcherBarRef.value?.querySelector('.character-switcher-pill.active')
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' })
    }
  })
}

watch(() => route.params.id, loadCharacter, { immediate: true })

function handleSwitcherWheel(event) {
  const el = switcherBarRef.value
  if (!el || el.scrollWidth <= el.clientWidth) return
  if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
    event.preventDefault()
    el.scrollLeft += event.deltaY
  }
}

function handleDelete() {
  const characterId = parseInt(route.params.id) - 1
  deleteCharacter(characterId)
  router.push('/legion')
}

function goToEdit() {
  router.push(`/legion/${route.params.id}/edit`)
}

function hasActiveProgression(character) {
  return character.Progression.ArcaneRiver.Region.some(region => region.isActive) ||
         character.Progression.Grandis.Region.some(region => region.isActive) ||
         character.Progression.Dailies.DailyActivity.some(activity => activity.isActive) ||
         character.Progression.Weeklies.WeeklyActivity.some(activity => activity.isActive)
}

function hasActiveBosses(character) {
  return character.Bosses.BossList.some(boss => boss.Difficulty.some(difficulty => difficulty.isActive))
}
</script>

<template>
  <div class="character-page">
    <!-- Horizontal Scrollable Character Switcher -->
    <div
      v-if="allCharacters.length"
      ref="switcherBarRef"
      class="character-switcher-bar"
      @wheel="handleSwitcherWheel"
    >
      <RouterLink
        v-for="(char, index) in allCharacters"
        :key="`${char.Name}-${index}`"
        :to="`/legion/${index + 1}`"
        class="character-switcher-pill"
        :class="{ active: index + 1 === parseInt(route.params.id) }"
        :title="`${char.Name} - ${char.Class} (Lv. ${char.Level})`"
      >
        <img
          v-if="getClassIcon(char.Class)"
          :src="getClassIcon(char.Class)"
          :alt="char.Class"
          class="switcher-class-icon"
          loading="lazy"
          decoding="async"
        />
        <span class="switcher-char-name">{{ char.Name }}</span>
      </RouterLink>
    </div>

    <div v-if="character">
      <div class="character-sheet">
        <div class="character-sheet-left">
          <div v-if="character.Image" class="character-image-container">
            <img :src="character.Image" :alt="character.Name" class="character-image" loading="lazy" decoding="async" />
          </div>
          <div class="character-sheet-info">
            <h1>{{ character.Name }}</h1>
            <div class="sub-name">
              <div class="character-sheet-class"> {{ character.Class }}</div>
              <div class="character-sheet-level">Lvl. {{ character.Level }}</div>
            </div>
          </div>
        </div>
        <div class="character-buttons">
          <RouterLink :to="`/legion/${route.params.id}/edit`">
            <button class="edit-character character-button">Edit</button>
          </RouterLink>
          <button class="delete-character character-button" @click="handleDelete">Delete</button>
        </div>
      </div>

      <div class="tab-container">
        <Tabs :tabs="['Progression', 'Bosses']">
          <template #Progression>
            <div v-if="hasActiveProgression(character)">
              <CharacterProgression :character="character" />
            </div>
            <div v-else>
              <div class="message-container">
                <p>No progression registered.</p>
                <p>Please edit your character to track it's progression.</p>
              </div>
             
              <button class="edit-cta-button" @click="goToEdit">Edit Character</button>
            </div>
          </template>
          <template #Bosses>
            <div v-if="hasActiveBosses(character)">
              <CharacterBosses :character="character" />
            </div>
            <div v-else>
              <p>No bosses found.</p>
              <button @click="goToEdit">Edit Character</button>
            </div>
          </template>
        </Tabs>
      </div>
    </div>
    <div v-else>
      <p>Character not found.</p>
    </div>
  </div>
</template>

<style scoped>
.character-page {
  width: 100%;
}

/* Horizontal Scrollable Character Switcher */
.character-switcher-bar {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
  max-width: 728px;
  margin: 0.5em auto 0 auto;
  padding: 6px 4px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: rgba(110, 71, 50, 0.35) transparent;
}

.character-switcher-bar::-webkit-scrollbar {
  height: 5px;
}

.character-switcher-bar::-webkit-scrollbar-thumb {
  background: rgba(110, 71, 50, 0.35);
  border-radius: 4px;
}

.character-switcher-bar::-webkit-scrollbar-track {
  background: transparent;
}

.character-switcher-pill {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 6px;
  background-color: var(--elev-1);
  color: var(--dark-text);
  border: 1px solid rgba(255, 255, 255, 0.4);
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
}

.character-switcher-pill:hover {
  background-color: var(--elev-2);
  color: var(--dark-text);
}

.character-switcher-pill.active {
  background-color: var(--elev-2);
  border: 1.5px solid var(--blue-accent);
  box-shadow: 0 2px 6px rgba(51, 170, 187, 0.2);
}

.switcher-class-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
  flex-shrink: 0;
}

.switcher-char-name {
  line-height: 1.2;
}

.character-sheet {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-width: 100px;
  max-width: 728px;
  margin: auto;
  margin-bottom: 1em;
  margin-top: 0.6em;
  background-color: var(--elev-1);
  border-radius: 8px;
  padding: 16px 16px;
}

.character-sheet-class {
  font-size: 1rem;
}

.character-sheet-level {
  font-size: 0.8rem;
}

.character-sheet-left {
  display: flex;
  align-items: center;
  gap: 1em;
}

.character-image-container {
  width: 84px;
  height: 84px;
  min-width: 84px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  overflow: hidden;
}

.character-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.character-sheet-info {
  display: flex;
  flex-direction: column;
  justify-content: left;
  gap: 0.8em;
  text-align: left;
}

.sub-name {
  display: flex;
  flex-direction: column;
  justify-content: left;
  gap: 0.1em;
  text-align: left;
}

.character-sheet-info h1 {
  font-size: 2.441rem;
  margin: 0;
}

.character-buttons {
  display: flex;
  gap: 0.2em;
  flex-direction: column;
}

.character-button {
  width: 64px;
  height: 32px;
  font-size: 0.62rem;
  font-weight: 800;
  text-align: center;
}

.edit-character {
  background-color: var(--blue-accent);
  color: white;
  border: none;
  border-radius: 8px;
}

.delete-character {
  background-color: var(--red-accent);
  color: white;
  border: none;
  border-radius: 8px;
}

.edit-cta-button {
  background-color: var(--blue-accent);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  margin-top: 1em;
}

.edit-cta-button:hover {
  background-color: var(--blue-accent-deep);
}
</style>
