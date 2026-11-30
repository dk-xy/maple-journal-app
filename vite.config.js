import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { lookupCharacter, fetchImageAsBase64 } from './api/_nexonLookup.js'

function sendJson(res, status, data) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(data))
}

function attachApiMiddleware(middlewares) {
  middlewares.use('/api/lookup', async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost')
      const { status, body } = await lookupCharacter(
        url.searchParams.get('name'),
        url.searchParams.get('world')
      )
      sendJson(res, status, body)
    } catch (err) {
      sendJson(res, 500, { error: 'Lookup proxy failed', details: String(err) })
    }
  })

  middlewares.use('/api/image-to-base64', async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost')
      const targetUrl = url.searchParams.get('url')
      if (!targetUrl) {
        return sendJson(res, 400, { error: 'Missing url query parameter' })
      }
      const base64 = await fetchImageAsBase64(targetUrl)
      sendJson(res, 200, { base64 })
    } catch (err) {
      sendJson(res, err.status || 500, { error: err.message })
    }
  })
}

function nexonLookupPlugin() {
  return {
    name: 'nexon-lookup-middleware',
    configureServer(server) {
      attachApiMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      attachApiMiddleware(server.middlewares)
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), nexonLookupPlugin()],
})
