import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { makeServer } from '../serve.mjs'
import { verified } from '../model.mjs'
test('rejects invalid model bytes', () => assert.equal(verified(Buffer.from('corrupt')), false))
test('loopback service exposes only runtime assets and rejects uploads', async (t) => {
  const server = makeServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port
  const home = await fetch(base)
  assert.equal(home.status, 200)
  assert.match(home.headers.get('content-security-policy'), /connect-src 'self'/)
  assert.match(home.headers.get('permissions-policy'), /microphone=\(\)/)
  assert.equal((await fetch(base, { method: 'POST', body: 'test' })).status, 405)
  for (const path of [
    '/.git/config',
    '/.env',
    '/serve.mjs',
    '/private.mp4',
    '/README.md',
    '/node_modules/world-atlas/package.json',
    '/demo.mjs/extra',
  ]) {
    assert.equal((await fetch(base + path)).status, 404)
  }
  for (const path of [
    '/app.mjs',
    '/world.json',
    '/vendor/vision_bundle.mjs',
    '/vendor/wasm/vision_wasm_internal.wasm',
    '/almarai-arabic-700-normal.woff2',
  ]) {
    assert.equal((await fetch(base + path, { method: 'HEAD' })).status, 200)
  }
})
