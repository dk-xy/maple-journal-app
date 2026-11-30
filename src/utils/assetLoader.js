// Eagerly resolve asset paths at compile time with Vite's import.meta.glob
const symbolAssets = import.meta.glob('../assets/images/symbols/*.webp', { eager: true, import: 'default' })
const questAssets = import.meta.glob('../assets/images/quests/*.{webp,png}', { eager: true, import: 'default' })
const bossAssets = import.meta.glob('../assets/images/resizedBosses/*.webp', { eager: true, import: 'default' })
const serverIconAssets = import.meta.glob('../assets/icons/servers/*.png', { eager: true, import: 'default' })
const etcAssets = import.meta.glob('../assets/images/etc/*.{webp,png}', { eager: true, import: 'default' })
const classIconAssets = import.meta.glob('../assets/images/classes/*.gif', { eager: true, import: 'default' })

const CLASS_BRANCH_FALLBACK = {
  hero: 'warrior',
  paladin: 'warrior',
  'dark knight': 'warrior',
  'dawn warrior': 'warrior',
  adele: 'warrior',
  ren: 'warrior',
  'fire/poison mage': 'magician',
  'ice/lightning mage': 'magician',
  bishop: 'magician',
  'blaze wizard': 'magician',
  illium: 'magician',
  lynn: 'magician',
  bowmaster: 'bowman',
  marksman: 'bowman',
  'wind archer': 'bowman',
  'night lord': 'thief',
  shadower: 'thief',
  'night walker': 'thief',
  khali: 'thief',
  buccaneer: 'pirate',
  corsair: 'pirate',
  cannoneer: 'pirate',
  'thunder breaker': 'pirate',
  ark: 'pirate',
  'mo xuan': 'pirate'
}

export function getClassIcon(className) {
  if (!className || typeof className !== 'string') return ''
  const normalized = className.trim().toLowerCase()
  const slug = normalized.replace(/\s+/g, '_')
  const directPath = `../assets/images/classes/icon-job-${slug}.gif`
  if (classIconAssets[directPath]) {
    return classIconAssets[directPath]
  }
  const branch = CLASS_BRANCH_FALLBACK[normalized]
  if (branch) {
    return classIconAssets[`../assets/images/classes/icon-job-${branch}.gif`] || ''
  }
  return ''
}

export function getSymbolImage(key) {
  if (!key) return ''
  const path = `../assets/images/symbols/${key}.webp`
  return symbolAssets[path] || `/src/assets/images/symbols/${key}.webp`
}

export function getQuestImage(key) {
  if (!key) return ''
  const pngPath = `../assets/images/quests/${key}.png`
  const webpPath = `../assets/images/quests/${key}.webp`
  return questAssets[pngPath] || questAssets[webpPath] || `/src/assets/images/quests/${key}.webp`
}

export function getBossImage(key) {
  if (!key) return ''
  const path = `../assets/images/resizedBosses/${key}.webp`
  return bossAssets[path] || `/src/assets/images/resizedBosses/${key}.webp`
}

export function getServerIcon(name) {
  if (!name) return ''
  const path = `../assets/icons/servers/${name}.png`
  return serverIconAssets[path] || ''
}

export function getEtcImage(name) {
  if (!name) return ''
  const pngPath = `../assets/images/etc/${name}.png`
  const webpPath = `../assets/images/etc/${name}.webp`
  return etcAssets[pngPath] || etcAssets[webpPath] || ''
}

/**
 * Preloads all static assets into browser cache in the background.
 * Running this once on app mount guarantees that when the user navigates
 * to any page/tab, images are already cached and display instantly with zero delay.
 */
let hasPreloaded = false
export function preloadAllAssets() {
  if (hasPreloaded) return
  hasPreloaded = true

  const allUrls = [
    ...Object.values(symbolAssets),
    ...Object.values(questAssets),
    ...Object.values(bossAssets),
    ...Object.values(serverIconAssets),
    ...Object.values(etcAssets),
    ...Object.values(classIconAssets)
  ]

  const runPreload = () => {
    allUrls.forEach(url => {
      if (url && typeof url === 'string') {
        const img = new Image()
        img.decoding = 'async'
        img.src = url
      }
    })
  }

  if (typeof window !== 'undefined') {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(runPreload)
    } else {
      setTimeout(runPreload, 200)
    }
  }
}

