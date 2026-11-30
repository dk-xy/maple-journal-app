import { lookupCharacter } from './_nexonLookup.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  try {
    const { name, world } = req.query
    const { status, body } = await lookupCharacter(name, world)
    return res.status(status).json(body)
  } catch (err) {
    console.error('Lookup handler error:', err)
    return res.status(500).json({ error: 'Unexpected server error', message: err.message })
  }
}
