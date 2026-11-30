export const WORLD_MAP = {
  Solis: 46,
  Luna: 30,
  Bera: 1,
  Scania: 19,
  Kronos: 45,
  Chronos: 45,
  Hyperion: 70
}

const NEXON_HEADERS = {
  Referer: 'https://www.nexon.com/',
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*'
}

function arrayBufferToBase64(buffer) {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(buffer).toString('base64')
  }
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

export function isAllowedImageUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false
    }
    const host = parsed.hostname.toLowerCase()
    return host.endsWith('.nexon.net') || host.endsWith('.nexon.com') || host === 'nexon.com'
  } catch {
    return false
  }
}

export async function fetchImageAsBase64(url) {
  if (!url || !isAllowedImageUrl(url)) {
    throw new Error('Invalid or disallowed image URL')
  }

  const imgResp = await fetch(url, {
    headers: {
      Referer: NEXON_HEADERS.Referer,
      'User-Agent': NEXON_HEADERS['User-Agent']
    }
  })

  if (!imgResp.ok) {
    const err = new Error(`Failed to fetch image from remote host (HTTP ${imgResp.status})`)
    err.status = imgResp.status
    throw err
  }

  const buffer = await imgResp.arrayBuffer()
  const base64 = arrayBufferToBase64(buffer)
  const contentType = imgResp.headers.get('content-type') || 'image/png'
  return `data:${contentType};base64,${base64}`
}

export async function lookupCharacter(name, world) {
  if (!name || !world) {
    return {
      status: 400,
      body: { error: 'Missing required parameters: name and world' }
    }
  }

  const region = ['Solis', 'Luna'].includes(world) ? 'eu' : 'na'
  const worldId = /^[0-9]+$/.test(String(world)) ? String(world) : WORLD_MAP[world]

  if (!worldId) {
    return {
      status: 400,
      body: {
        error: `Invalid world: ${world}. Must be one of: ${Object.keys(WORLD_MAP).join(', ')}`
      }
    }
  }

  const apiUrl = `https://www.nexon.com/api/maplestory/ranking/v1/no-auth/${region}/world?id=${encodeURIComponent(
    worldId
  )}&page_index=1&character_name=${encodeURIComponent(name)}`

  const resp = await fetch(apiUrl, {
    method: 'GET',
    headers: NEXON_HEADERS
  })

  const text = await resp.text()
  if (!resp.ok) {
    return {
      status: resp.status,
      body: {
        error: `Nexon API returned status ${resp.status}`,
        details: text
      }
    }
  }

  let json
  try {
    json = JSON.parse(text)
  } catch {
    return {
      status: 502,
      body: { error: 'Invalid JSON returned from Nexon API', raw: text }
    }
  }

  const rankList = json?.ranks || json?.rankingList || []
  const firstRank = rankList[0]

  if (!firstRank) {
    return {
      status: 200,
      body: { ...json, ranks: [] }
    }
  }

  const avatarUrl =
    firstRank.characterImgURL || firstRank.avatar_url || firstRank.character_image || ''
  let avatarBase64 = ''

  if (avatarUrl && typeof avatarUrl === 'string') {
    try {
      avatarBase64 = await fetchImageAsBase64(avatarUrl)
    } catch (imgErr) {
      console.error('Failed to convert character image to base64:', imgErr)
    }
  }

  return {
    status: 200,
    body: {
      ...json,
      ranks: [
        {
          ...firstRank,
          characterName: firstRank.characterName || firstRank.character_name || name,
          characterImgURL: avatarUrl,
          avatarImgUrl: avatarUrl,
          avatarBase64,
          level: firstRank.level || firstRank.lv || 0,
          jobName: firstRank.jobName || firstRank.job_name || firstRank.job || 'Unknown',
          worldName: world
        }
      ]
    }
  }
}
