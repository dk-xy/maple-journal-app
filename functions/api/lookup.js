import { lookupCharacter } from '../../api/_nexonLookup.js'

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
    const { status, body } = await lookupCharacter(searchParams.get('name'), searchParams.get('world'))
    return new Response(JSON.stringify(body), { status, headers: CORS_HEADERS })
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Unexpected error', message: err.message }), {
      status: 500,
      headers: CORS_HEADERS
    })
  }
}
