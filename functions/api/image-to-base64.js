import { fetchImageAsBase64 } from '../../api/_nexonLookup.js'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Content-Type': 'application/json'
}

export async function onRequest({ request }) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: CORS_HEADERS })
  }

  try {
    const { searchParams } = new URL(request.url)
    const url = searchParams.get('url')
    if (!url) {
      return new Response(JSON.stringify({ error: 'Missing url query parameter' }), {
        status: 400,
        headers: CORS_HEADERS
      })
    }
    const base64 = await fetchImageAsBase64(url)
    return new Response(JSON.stringify({ base64 }), { status: 200, headers: CORS_HEADERS })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: err.status || 500,
      headers: CORS_HEADERS
    })
  }
}
