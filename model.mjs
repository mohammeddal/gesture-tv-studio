import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, writeFile, unlink } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const url =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
const digest = 'fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1'
const dir = new URL('./.cache/', import.meta.url)
export const model = fileURLToPath(new URL('hand_landmarker.task', dir))
export const verified = (bytes) => createHash('sha256').update(bytes).digest('hex') === digest

export async function prepareModel() {
  try {
    if (verified(await readFile(model))) return
  } catch (e) {
    if (e.code !== 'ENOENT') throw e
  }
  console.log('Downloading the hand model from Google Storage (7.8 MB)…')
  const res = await fetch(url, { signal: AbortSignal.timeout(90000), redirect: 'error' })
  if (!res.ok)
    throw Error(
      'Model download failed (HTTP ' + res.status + '). Check your connection and retry npm start.',
    )
  const bytes = Buffer.from(await res.arrayBuffer())
  if (!verified(bytes))
    throw Error('The hand model failed SHA-256 verification. No downloaded data was installed.')
  await mkdir(dir, { recursive: true })
  const tmp = model + '.' + process.pid + '.tmp'
  try {
    await writeFile(tmp, bytes, { flag: 'wx' })
    await rename(tmp, model)
  } finally {
    await unlink(tmp).catch(() => {})
  }
  console.log('Hand model verified and cached.')
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await prepareModel()
