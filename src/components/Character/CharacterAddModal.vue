<template>
  <div v-if="show" class="modal-overlay" @click.self="close">
    <div class="modal">
      <h2>Character Lookup</h2>
      <div class="character-lookup-content">
        <form @submit.prevent="fetchCharacter">
          <div class="form-group">
            <h3>Character Name</h3>
            <input id="charName" v-model="characterName" type="text" required />
          </div>

          <div class="form-group">
            <h3>Server</h3>
            <h4>Heroic</h4>

            <div class="server-selection-grid">
              <div v-for="server in servers.filter(s => ['Kronos', 'Hyperion', 'Solis'].includes(s.name))"
                :key="server.name" class="server-button" :class="{
                  active: selectedServer && selectedServer.name === server.name,
                }" @click="selectServer(server)">
                <div class="server-content">
                  <img v-if="serverIcon(server.name)" :src="serverIcon(server.name)" :alt="server.name + ' icon'"
                    class="server-icon" loading="lazy" decoding="async" />
                  <span class="server-name">{{ server.name }}</span>
                </div>
              </div>
            </div>
            <!-- separate grid for scania bera and luna -->
            <h4>Interactive</h4>
            <div class="server-selection-grid" style="margin-bottom:12px;">
              <div v-for="server in servers.filter(s => ['Scania', 'Bera', 'Luna'].includes(s.name))" :key="server.name"
                class="server-button" :class="{
                  active: selectedServer && selectedServer.name === server.name,
                }" @click="selectServer(server)">
                <div class="server-content">
                  <img v-if="serverIcon(server.name)" :src="serverIcon(server.name)" :alt="server.name + ' icon'"
                    class="server-icon" loading="lazy" decoding="async" />
                  <span class="server-name">{{ server.name }}</span>
                </div>
              </div>
            </div>

          </div>
          <div class="form-button-container">
            <button type="submit" :disabled="loading" class="lookup-button">
              {{ loading ? 'Searching...' : 'Get Character' }}
            </button>
            <button class="lookup-button legion-button disabled" @click="addCharToLegion">Add to Legion</button>
          </div>
        </form>

        <div v-if="loading" class="loading-spinner">
          <p>Loading...</p>
        </div>

        <div v-if="errorMsg" class="error-message">
          <p>{{ errorMsg }}</p>
        </div>

        <div v-if="charData" class="character-result">
          <h3>{{ charData.characterName }}</h3>
          <p>Level {{ charData.level }} {{ charData.jobName }}</p>
          <p>({{ charData.worldName }})</p>
          <img :src="charData.avatarBase64 || charData.avatarImgUrl || charData.characterImgURL" alt="Character Avatar" loading="lazy" decoding="async" />
          <!-- <div style="margin-top:12px;">
            <button class="lookup-button" @click="addCharToLegion">Add to Legion</button>
          </div> -->
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { addCharacter } from '../../localStorageService'
import { emptyCharacter } from '../../dataStructure'
import { getServerIcon } from '../../utils/assetLoader'
import { urlToBase64 } from '../../utils/imageUtils'

// --- Modal Props & Emits ---
const props = defineProps({
  show: Boolean,
})

const emit = defineEmits(['close'])

// --- State ---
const characterName = ref('')
const selectedServer = ref(null) // This will hold the { name, region, world_type } object

// Response state
const loading = ref(false)
const errorMsg = ref(null)
const charData = ref(null)

// --- Job mapping (jobID -> display string) ---
const JOB_MAP = {
  0: 'Beginner',
  1: 'Warrior',
  2: 'Magician',
  3: 'Bowman',
  4: 'Thief',
  5: 'Pirate',
  11: 'Dawn Warrior',
  12: 'Blaze Wizard',
  13: 'Wind Archer',
  14: 'Night Walker',
  15: 'Thunder Breaker',
  202: 'Mihile',
  30: 'Citizen',
  31: 'Demon Slayer',
  32: 'Battle Mage',
  33: 'Wild Hunter',
  35: 'Mechanic',
  208: 'Xenon',
  209: 'Demon Avenger',
  215: 'Blaster',
  20: 'Legend',
  21: 'Aran',
  22: 'Evan',
  23: 'Mercedes',
  24: 'Phantom',
  203: 'Luminous',
  212: 'Shade',
  204: 'Kaiser',
  205: 'Angelic Buster',
  216: 'Cadena',
  222: 'Kain',
  217: 'Illium',
  218: 'Ark',
  221: 'Adele',
  224: 'Khali',
  206: 'Hayato',
  207: 'Kanna',
  223: 'Lara',
  220: 'Hoyoung',
  225: 'Lynn',
  226: 'Mo Xuan'
}

function mapJob(jobId) {
  return JOB_MAP[jobId] || 'Unknown'
}

// --- Server List with IDs ---
const servers = ref([
  // EU Servers
  { name: 'Solis', id: 46, region: 'eu' },
  { name: 'Luna', id: 30, region: 'eu' },
  // NA Servers
  { name: 'Bera', id: 1, region: 'na' },
  { name: 'Scania', id: 19, region: 'na' },
  { name: 'Kronos', id: 45, region: 'na' },
  { name: 'Hyperion', id: 70, region: 'na' },
])

function serverIcon(name) {
  return getServerIcon(name)
}

// --- Methods ---

function selectServer(server) {
  selectedServer.value = server
  errorMsg.value = null // Clear error on new selection
}

const fetchCharacter = async () => {
  if (!selectedServer.value) {
    errorMsg.value = 'Please select a server first'
    return
  }

  loading.value = true
  errorMsg.value = null
  charData.value = null

  try {
    const params = new URLSearchParams({
      name: characterName.value,
      world: selectedServer.value.name
    });

    const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
    const url = `${apiBase}/api/lookup?${params}`;
    console.log('Fetching URL:', url);

    const response = await fetch(url);
    console.log('Response status:', response.status);

    const raw = await response.text();
    console.log('Response raw text:', raw);

    let parsed = null
    try {
      parsed = JSON.parse(raw)
    } catch (e) {
      // not JSON
    }

    if (!response.ok) {
      if (response.status === 404 && !parsed) {
        throw new Error('Lookup endpoint (/api/lookup) not found. Deploy with Vercel/Cloudflare Pages functions or set VITE_API_BASE_URL.')
      }
      const errMsg = parsed?.error || parsed || raw || `HTTP ${response.status}`
      throw new Error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg))
    }

    const data = parsed || raw
    console.log('API Response:', data)

    if (parsed && typeof parsed === 'object') {
      const rankList = parsed.ranks || parsed.rankingList
      if (Array.isArray(rankList) && rankList.length > 0) {
        charData.value = {
          ...rankList[0],
          worldName: selectedServer.value.name,
          jobName: rankList[0].jobName || rankList[0].job_name || 'Unknown',
          avatarBase64: rankList[0].avatarBase64 || ''
        }

        const legionButton = document.querySelector('.legion-button');
        if (legionButton) {
          legionButton.classList.remove('disabled');
        }
      } else {
        errorMsg.value = 'Character not found on this server.'
      }
    } else {
      errorMsg.value = 'Received non-JSON response; check console for details.'
    }

  } catch (err) {
    console.error('API Error:', err);
    errorMsg.value = err.message;
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  characterName.value = ''
  selectedServer.value = null
  loading.value = false
  errorMsg.value = null
  charData.value = null
}

async function addCharToLegion() {
  if (!charData.value) return

  const newChar = JSON.parse(JSON.stringify(emptyCharacter))
  newChar.Name = characterName.value || charData.value.characterName || 'Character'
  newChar.Class = charData.value.jobName
  newChar.Level = charData.value.level || 1

  // Convert avatar to base64 so it is stored directly in localStorage with no network loading on revisit
  let rawImage = charData.value.avatarBase64 || charData.value.characterImgURL || charData.value.avatarImgUrl || ''
  if (rawImage && typeof rawImage === 'string' && !rawImage.startsWith('data:')) {
    try {
      rawImage = await urlToBase64(rawImage)
    } catch (e) {
      console.warn('Could not convert avatar to base64, saving URL:', e)
    }
  }
  newChar.Image = rawImage

  console.log('Adding character to Legion with cached Image:', newChar)
  addCharacter(newChar)

  const legionButton = document.querySelector('.legion-button');
  if (legionButton) {
    legionButton.classList.add('disabled');
  }

  resetForm()
  emit('close')
}

function close() {
  resetForm()
  emit('close')
}
</script>

<style scoped>
/* --- Modal Styles --- */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 200;
  text-align: left;
}

.modal {
  background: var(--elev-0, #fff);
  padding: 2em;
  border-radius: 8px;
  max-width: 500px;
  width: 100%;
}

/* --- Content & Form Styles --- */
.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
}

.form-group input[type='text'] {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
  border: 1px solid #ccc;
  border-radius: 4px;
}

/* --- Server Button Styles --- */
.server-selection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
}

.server-button {
  border: 1px solid var(--elev-1);
  padding: 12px;
  border-radius: 4px;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease;
  font-size: 0.9em;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--elev-1-a);
}

.server-button:hover {
  background-color: var(--elev-2);
}

.server-button.active {
  background-color: var(--blue-accent);
  color: white;
  font-weight: bold;
}

.server-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 16px;
}

.server-name {
  flex: 1 1 auto;
  text-align: left;
  width: 20%;
}

.server-icon {
  width: 24px;
  height: 24px;
  object-fit: contain;
  margin-left: 8px;
}

/* --- Action/Result Styles --- */
.lookup-button {
  width: 100%;
  padding: 10px 15px;
  background-color: var(--blue-accent);
  color: #eee;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1em;
  margin-top: 10px;
  transition: background-color 0.2s ease;
}

.lookup-button:hover {
  background-color: var(--blue-accent-deep);
}

.lookup-button.disabled {
  background-color: #ccc !important;
}

#charName {
  background-color: var(--elev-2);
  border: solid 1px var(--elev-1);
  transition: border-color 0.2s ease;
  color: var(--dark-text);
}

.character-result {
  margin-top: 20px;
  text-align: center;
  border-top: 1px solid #eee;
  padding-top: 20px;
}

.character-result img {
  display: block;
  margin: 10px auto 0;
  max-width: 120px;
  height: auto;
}

.character-result p {
  margin: 4px 0;
}

.error-message {
  color: red;
  margin-top: 15px;
  text-align: center;
}

.loading-spinner {
  margin-top: 15px;
  text-align: center;
}
</style>
