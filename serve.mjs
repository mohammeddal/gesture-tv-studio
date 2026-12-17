import { createServer } from 'node:http'
import { readFile, access } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { prepareModel, model } from './model.mjs'

const root = fileURLToPath(new URL('.', import.meta.url))
const assets = new Map()
const asset = (route, file) => assets.set('/' + route, resolve(root, file))
for (const source of [
  'index.html',
  'studio.css',
  'app.mjs',
  'demo.mjs',
  'geography.mjs',
  'stage.mjs',
  'motion.mjs',
  'graphics.mjs',
])
  asset(source, 'web/' + source)
asset('world.json', 'node_modules/world-atlas/countries-110m.json')
for (const weight of [700, 800])
  for (const family of ['arabic', 'latin']) {
    const font = 'almarai-' + family + '-' + weight + '-normal.woff2'
    asset(font, 'node_modules/@fontsource/almarai/files/' + font)
  }
for (const file of [
  'vision_bundle.mjs',
  'wasm/vision_wasm_internal.js',
  'wasm/vision_wasm_internal.wasm',
  'wasm/vision_wasm_nosimd_internal.js',
  'wasm/vision_wasm_nosimd_internal.wasm',
])
  asset('vendor/' + file, 'node_modules/@mediapipe/tasks-vision/' + file)
asset('vendor/hand_landmarker.task', model)
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'text/javascript',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.task': 'application/octet-stream',
  '.wasm': 'application/wasm',
}

export function makeServer() {
  const server = createServer(async (req, res) => {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; media-src 'self' blob:; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'",
    )
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=()')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Cache-Control', 'no-cache')
    if (req.headers.host !== '127.0.0.1:' + server.address().port) {
      res.writeHead(403).end()
      return
    }
    if (!['HEAD', 'GET'].includes(req.method)) {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end()
      return
    }
    const path = req.url.split('?')[0]
    const file = assets.get(path === '/' ? '/index.html' : path)
    if (!file) {
      res.writeHead(404).end()
      return
    }
    try {
      const data = await readFile(file)
      res.writeHead(200, { 'Content-Type': mime[extname(file)], 'Content-Length': data.length })
      res.end(req.method === 'HEAD' ? undefined : data)
    } catch {
      res.writeHead(500).end('Missing asset. Check the installation.')
    }
  })
  return server
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const file of assets.values()) {
    if (file === model) continue
    try {
      await access(file)
    } catch {
      throw Error(
        'Missing studio assets. Run npm ci --ignore-scripts in the project directory first.',
      )
    }
  }
  await prepareModel()
  const server = makeServer()
  const port = Number(process.env.PORT ?? 8787)
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw Error('Invalid PORT')
  server.on('error', (e) => {
    if (e.code === 'EADDRINUSE') {
      server.listen(0, '127.0.0.1')
      return
    }
    throw e
  })
  server.on('listening', () =>
    console.log(
      'Open http://127.0.0.1:' + server.address().port + '/ in Chrome. Press Ctrl+C to stop.',
    ),
  )
  server.listen(port, '127.0.0.1')
}
