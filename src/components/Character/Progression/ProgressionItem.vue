<template>
    <!-- ARCANE RIVER -->
    <div :class="'progression-item__symbols ' + item.RegionName" v-if="type === 'region' && code === 'arcaneRiver'">
        <img :src="getSymbolImageSrc(item.key)" :alt="item.RegionName" class="progression-item__background-image" loading="lazy" decoding="async" />
        {{ item.RegionName }}
        <div class="completion_container">
            <div
                class="progression-item__symbols__completion"
                :class="item.RegionDailyCompletion ? 'is-completed' : 'is-incomplete'"
                role="button"
                tabindex="0"
                :aria-pressed="item.RegionDailyCompletion"
                @click="toggleRegion('RegionDailyCompletion')"
                @keydown.space.prevent="toggleRegion('RegionDailyCompletion')"
                @keydown.enter.prevent="toggleRegion('RegionDailyCompletion')"
            >
                <div>Daily</div>
                <CompletionBadge :completed="item.RegionDailyCompletion" variant="symbol" />
            </div>
            <div
                class="progression-item__symbols__completion"
                :class="item.RegionWeeklyCompletion ? 'is-completed' : 'is-incomplete'"
                role="button"
                tabindex="0"
                :aria-pressed="item.RegionWeeklyCompletion"
                @click="toggleRegion('RegionWeeklyCompletion')"
                @keydown.space.prevent="toggleRegion('RegionWeeklyCompletion')"
                @keydown.enter.prevent="toggleRegion('RegionWeeklyCompletion')"
            >
                <div>Weekly</div>
                <CompletionBadge :completed="item.RegionWeeklyCompletion" variant="symbol" />
            </div>
        </div>
    </div>

    <!-- GRANDIS -->
    <div :class="'progression-item__symbols ' + item.RegionName" v-else-if="type === 'region' && code === 'grandis'">
        <img :src="getSymbolImageSrc(item.key)" :alt="item.RegionName" class="progression-item__background-image" loading="lazy" decoding="async" />
        {{ item.RegionName }}
        <div class="completion_container">
            <div
                class="progression-item__symbols__completion"
                :class="item.RegionDailyCompletion ? 'is-completed' : 'is-incomplete'"
                role="button"
                tabindex="0"
                :aria-pressed="item.RegionDailyCompletion"
                @click="toggleRegion('RegionDailyCompletion')"
                @keydown.space.prevent="toggleRegion('RegionDailyCompletion')"
                @keydown.enter.prevent="toggleRegion('RegionDailyCompletion')"
            >
                <div>Daily</div>
                <CompletionBadge :completed="item.RegionDailyCompletion" variant="symbol" />
            </div>
        </div>
    </div>

    <!-- DAILIES & WEEKLIES -->
    <div
        class="progression-item__activity"
        :class="item.CompletionStatus ? 'is-completed' : 'is-incomplete'"
        v-else-if="type === 'daily' || type === 'weekly'"
        role="button"
        tabindex="0"
        :aria-pressed="item.CompletionStatus"
        @click="toggleActivity"
        @keydown.space.prevent="toggleActivity"
        @keydown.enter.prevent="toggleActivity"
    >
        <img :src="getImageSrc(item.key)" :alt="item.Name" class="progression-item__image" loading="lazy" decoding="async" />
        <div class="progression-item-name">
            {{ item.Name }}
        </div>
        <CompletionBadge :completed="item.CompletionStatus" variant="light" />
    </div>
</template>

<script setup>
import { getSymbolImage, getQuestImage } from '../../../utils/assetLoader'
import CompletionBadge from '../../CompletionBadge.vue'

const props = defineProps({
    item: {
        type: Object,
        required: true
    },
    type: {
        type: String,
        required: true
    },
    code: {
        type: String,
        required: false
    }
})

const emit = defineEmits(['saveProgression'])

function toggleRegion(completionKey) {
    props.item[completionKey] = !props.item[completionKey]
    saveProgression(completionKey)
}

function toggleActivity() {
    props.item.CompletionStatus = !props.item.CompletionStatus
    saveProgression('CompletionStatus')
}

function saveProgression(completionKey) {
    const now = new Date().toISOString()

    if (props.type === 'region') {
        if (completionKey === 'RegionDailyCompletion') {
            props.item.DailyCompletionDate = props.item.RegionDailyCompletion ? now : ''
        } else if (completionKey === 'RegionWeeklyCompletion') {
            props.item.WeeklyCompletionDate = props.item.RegionWeeklyCompletion ? now : ''
        } else {
            if (props.item.RegionDailyCompletion) props.item.DailyCompletionDate = now
            if (props.item.RegionWeeklyCompletion) props.item.WeeklyCompletionDate = now
        }
        // Shared CompletionDate for backwards compatibility
        if (props.item.RegionDailyCompletion || props.item.RegionWeeklyCompletion) {
            props.item.CompletionDate = now
        } else {
            props.item.CompletionDate = ''
        }
    } else {
        // Activities (daily/weekly) use CompletionStatus
        if (props.item.CompletionStatus) {
            props.item.CompletionDate = now
        } else {
            props.item.CompletionDate = ''
        }
    }

    emit('saveProgression')
}

function getImageSrc(key) {
    return getQuestImage(key)
}

function getSymbolImageSrc(key) {
    return getSymbolImage(key)
}
</script>

<style scoped>
.progression-item__symbols {
    position: relative;
    display: flex;
    padding: 8px;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    justify-content: flex-start;
    max-width: 300px;
    overflow: hidden;
    border-radius: 4px;
    color: var(--dark-text);
}

.progression-item__activity {
    display: flex;
    align-items: center;
    justify-content: space-between;
    text-align: left;
    line-height: 99%;
    gap: 8px;
    background-color: var(--elev-2);
    color: var(--dark-brown);
    padding: 12px;
    border-radius: 8px;
    min-width: 200px;
    cursor: pointer;
    user-select: none;
    box-sizing: border-box;
    transition: all 0.15s ease-in-out;
}

.progression-item__activity.is-incomplete {
    opacity: 0.55;
    filter: grayscale(70%);
    background: rgba(255, 255, 255, 0.12);
    border: 1px dashed rgba(255, 255, 255, 0.45);
    box-shadow: none;
}

.progression-item__activity.is-incomplete:hover {
    opacity: 0.78;
    filter: grayscale(30%);
    border-color: rgba(255, 255, 255, 0.7);
}

.progression-item__activity.is-completed {
    opacity: 1;
    filter: grayscale(0%);
    border: 1.5px solid #ffffff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
}

.progression-item__activity.is-completed:hover {
    transform: translateY(-1px);
}

.progression-item__image {
    width: 24px;
    height: 24px;
    object-fit: cover;
    border-radius: 4px;
}

.progression-item-name {
    flex: 1;
    min-width: 100px;
    font-weight: 600;
}

.completion_container {
    width: 100%;
    display: grid;
    grid-template-rows: 1fr 1fr;
    gap: 8px;
}

.progression-item__symbols__completion {
    display: flex;
    justify-content: space-between;
    align-items: center;
    text-align: left;
    padding: 5px 8px;
    border-radius: 8px;
    cursor: pointer;
    user-select: none;
    box-sizing: border-box;
    transition: all 0.15s ease-in-out;
    z-index: 2;
}

.progression-item__symbols__completion.is-incomplete {
    opacity: 0.65;
    filter: grayscale(50%);
    background: rgba(255, 255, 255, 0.25);
    border: 1px dashed rgba(255, 255, 255, 0.55);
}

.progression-item__symbols__completion.is-incomplete:hover {
    opacity: 0.85;
    filter: grayscale(20%);
    border-color: rgba(255, 255, 255, 0.85);
}

.progression-item__symbols__completion.is-completed {
    opacity: 1;
    filter: grayscale(0%);
    background: linear-gradient(0deg, rgba(218, 218, 218, 0.45) 0%, rgba(153, 153, 153, 0.28) 100%), linear-gradient(124deg, rgba(255, 255, 255, 0.65) 30.91%, rgba(255, 255, 255, 0.85) 97.62%);
    border: 1.5px solid #ffffff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

.progression-item__symbols__completion.is-completed:hover {
    transform: translateY(-1px);
}

.progression-item__background-image {
    position: absolute;
    top: 0;
    right: -15px;
    width: 45px;
    height: auto;
    object-fit: contain;
    opacity: 0.2;
    z-index: 1;
}
</style>
