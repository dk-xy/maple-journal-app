import { fetchImageAsBase64 } from './_nexonLookup.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  try {
    const { url } = req.query
    if (!url) {
      return res.status(400).json({ error: 'Missing url query parameter' })
    }
    const base64 = await fetchImageAsBase64(url)
    return res.status(200).json({ base64 })
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message })
  }
}
