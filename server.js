import express from 'express'
import cors from 'cors'
import { lookupCharacter, fetchImageAsBase64 } from './api/_nexonLookup.js'

const app = express()
app.use(cors())

app.get('/api/image-to-base64', async (req, res) => {
  try {
    const { url } = req.query
    if (!url) {
      return res.status(400).json({ error: 'Missing url query parameter' })
    }
    const base64 = await fetchImageAsBase64(url)
    return res.json({ base64 })
  } catch (err) {
    console.error('Image proxy error:', err)
    return res.status(err.status || 500).json({ error: 'Image proxy failed', details: String(err) })
  }
})

app.get('/api/lookup', async (req, res) => {
  try {
    const { name, world } = req.query
    const { status, body } = await lookupCharacter(name, world)
    return res.status(status).json(body)
  } catch (err) {
    console.error('Proxy error:', err)
    return res.status(500).json({ error: 'Proxy failed', details: String(err) })
  }
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Lookup proxy server listening on port ${PORT}`)
})
