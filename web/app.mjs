import { renderer } from './graphics.mjs'
import { initial, recognize, describe, clamp } from './motion.mjs'
import { stage } from './stage.mjs'
import { chapterSeconds, duration, rehearsal, drawGuide } from './demo.mjs'

const $ = (s) => document.querySelector(s),
  buttons = [...document.querySelectorAll('[data-scene]')]
const set = (el, t) => {
  if (el.textContent !== t) el.textContent = t
}
function note(s = '') {
  set($('#notice'), s)
  $('#notice').hidden = !s
}
const pressed = (el, v) => el.setAttribute('aria-pressed', String(v))
const monitor = $('#monitor'),
  canvas = $('#output'),
  c = canvas.getContext('2d', { alpha: false })
const video = document.createElement('video')
video.muted = true
video.playsInline = true
video.loop = true
video.preload = 'auto'
const panel = document.createElement('canvas')
panel.width = 1920
panel.height = 1080
const pc = panel.getContext('2d')
const input = document.createElement('canvas'),
  ic = input.getContext('2d')
const timeText = (t) =>
  [Math.floor(t / 60), Math.floor(t % 60)].map((n) => String(n).padStart(2, '0')).join(':')
let mode = 'demo',
  draw,
  values = [...initial],
  active = -2,
  graphic = true,
  url,
  stream,
  epoch = 0
let onceReady = false,
  dirty = true,
  last = -1,
  recorder = null,
  trackingPromise,
  tracker,
  locked = false
let gesture = -1,
  detected = -1,
  since = 0,
  shownAt = 0,
  prevStep = -1,
  lastHand = 0,
  points = describe([])
let mark = -1,
  demoTime = 0,
  demoStart = 0,
  demoPaused = false
function seekDemo(seconds) {
  demoTime = clamp(seconds, 0, duration - 0.001)
  demoStart = performance.now() - demoTime * 1000
  dirty = true
}
function showScene(n) {
  if (n === active) return
  active = n
  buttons.forEach((b, i) => pressed(b, i === n))
  set($('#count'), '0' + (n + 1) + ' / 04')
}
function choose(n) {
  if (gesture !== n) {
    gesture = n
    shownAt = performance.now()
  }
  dirty = true
}
function resetTrack() {
  detected = -1
  since = lastHand = 0
  prevStep = -1
  points = describe([])
  if (!locked) choose(-1)
}
async function initTracker() {
  const { FilesetResolver, HandLandmarker } = await import('./vendor/vision_bundle.mjs')
  const kit = await FilesetResolver.forVisionTasks('./vendor/wasm')
  return HandLandmarker.createFromOptions(kit, {
    baseOptions: { modelAssetPath: './vendor/hand_landmarker.task' },
    runningMode: 'VIDEO',
    numHands: 2,
    minHandDetectionConfidence: 0.43,
    minHandPresenceConfidence: 0.44,
    minTrackingConfidence: 0.45,
  })
}
function status(count) {
  const name = mode === 'camera' ? 'كاميرا مباشرة' : 'فيديو محلي'
  const detail = count === 2 ? 'تتبّع اليدين' : count === 1 ? 'تتبّع يد واحدة' : 'بانتظار اليد'
  set($('#status'), name + ' · ' + detail)
  set(
    $('#description'),
    locked
      ? 'المشهد مثبّت. اضغط «تلقائي» لتبديله بالإيماءات.'
      : 'ابقَ في الوسط وأظهر يدك أمام صدرك. ثبّت الإشارة لحظة لتبديل المشهد.',
  )
}
function handsOnFrame(now, frame) {
  // Track the exact centered portion visible in the program. Preserve its proportions.
  if (!tracker || now - prevStep < 40) return
  prevStep = now
  const { sx, sw, w, x } = frame
  if (input.width !== Math.round(w * 0.55)) {
    input.width = Math.round(w * 0.55)
    input.height = 594
  }
  ic.drawImage(video, sx, 0, sw, video.videoHeight, 0, 0, input.width, input.height)
  mark = Math.max(Math.round(now), mark + 1)
  const results = tracker.detectForVideo(input, mark)
  const hands = results.landmarks.map((h) =>
    h.map((p) => [x + (mode === 'camera' ? 1 - p.x : p.x) * w, 1080 * p.y]),
  )
  const compact = hands.map((h) => [0, 4, 8, 9, 5, 17].map((i) => h[i]))
  const props = describe(compact)
  if (hands.length) {
    lastHand = now
    props.spread = points.spread * 0.44 + props.spread * 0.56
    props.gap = points.gap * 0.35 + props.gap * 0.65
    points = props
  } else if (now - lastHand > 120) points = props
  const n = recognize(hands)
  if (n !== detected) {
    detected = n
    since = now
  }
  if (!locked) {
    if (n !== -1 && now - since > 140) choose(n)
    if (now - lastHand > 650) choose(-1)
  }
  status(hands.length)
}
function liveFrame(now) {
  const { videoWidth: vw, videoHeight: vh } = video
  const sw = Math.min(vw, vh * 1.29),
    sx = (vw - sw) / 2,
    w = (sw * 1080) / vh,
    x = (1920 - w) / 2
  if (!video.paused || dirty) handsOnFrame(now, { sx, sw, w, x })
  c.drawImage(stage, 0, 0)
  pc.clearRect(0, 0, 1920, 1080)
  pc.save()
  if (mode === 'camera') {
    pc.translate(1920, 0)
    pc.scale(-1, 1)
  }
  pc.drawImage(video, sx, 0, sw, vh, x, 0, w, 1080)
  pc.restore()
  pc.save()
  pc.globalCompositeOperation = 'destination-in'
  const g = pc.createLinearGradient(x, 0, x + w, 0)
  const f = w > 1000 ? 0.24 : 0.065
  for (const [z, color] of [
    [0, '#0000'],
    [f, '#000'],
    [1 - f, '#000'],
    [1, '#0000'],
  ])
    g.addColorStop(z, color)
  pc.fillStyle = g
  pc.fillRect(0, 0, 1920, 1080)
  pc.restore()
  c.drawImage(panel, 0, 0)
  const shade = c.createLinearGradient(0, 790, 0, 1080)
  shade.addColorStop(0, '#060b1500')
  shade.addColorStop(1, '#060b15bd')
  c.fillStyle = shade
  c.fillRect(0, 790, 1920, 290)
  const state = { ...points, scene: gesture, t: (now - shownAt) / 1000, time: now / 1000 }
  if (graphic) draw(state, values, false)
  showScene(gesture)
}
function frame(now) {
  requestAnimationFrame(frame)
  if (!onceReady) return
  if (mode === 'demo') {
    if (demoPaused && !dirty) return
    if (!demoPaused) {
      const next = Math.max(0, (now - demoStart) / 1000) % duration
      if (!dirty && next >= demoTime && next - demoTime < 1 / 30) return
      demoTime = next
    }
    const state = rehearsal(demoTime)
    c.drawImage(stage, 0, 0)
    drawGuide(c, state)
    if (graphic) draw(state, values)
    showScene(state.scene)
    set($('#clock'), timeText(demoTime))
    set($('#duration'), timeText(duration))
    $('#timeline').value = (1000 * demoTime) / duration
  } else {
    if (video.readyState < 2 || video.seeking || video.videoWidth === 0) return
    if (video.currentTime === last && !dirty) return
    last = video.currentTime
    try {
      liveFrame(now)
    } catch (err) {
      console.error(err)
      recover('تعذّر تتبّع اليد. عُدنا إلى العرض التجريبي.')
      return
    }
  }
  if (mode === 'file' && isFinite(video.duration)) {
    set($('#clock'), timeText(video.currentTime))
    set($('#duration'), timeText(Math.ceil(video.duration)))
    $('#timeline').value = (1000 * video.currentTime) / video.duration
  }
  dirty = false
}
function playback() {
  const paused = mode === 'demo' ? demoPaused : video.paused
  $('#play use').setAttribute('href', paused ? '#i-play' : '#i-pause')
  $('#play').setAttribute('aria-label', paused ? 'تشغيل' : 'إيقاف مؤقت')
  if (!paused) $('#resume').hidden = true
}
video.onpause = video.onplay = playback
video.onseeked = () => {
  dirty = true
  if (mode === 'file') resetTrack()
}
video.onerror = () => {
  if (mode !== 'demo') recover('تعذّر تشغيل الملف. جرّب فيديو بصيغة إم بي ٤.')
  else note('تعذّر فتح العرض التجريبي. أعد فتح الاستوديو من المشغّل المحلي.')
}
async function play() {
  if (mode === 'demo') {
    if (demoPaused) {
      seekDemo(demoTime)
      demoPaused = false
    }
    playback()
    return
  }
  const id = epoch
  try {
    await video.play()
  } catch (e) {
    if (id !== epoch || e.name === 'AbortError') return
    if (mode === 'camera') {
      recover('تعذّر تشغيل الكاميرا. يمكنك تجربة فيديو محلي.')
      return
    }
    $('#resume').hidden = false
  }
}
function stopCamera() {
  if (stream) {
    for (const track of stream.getTracks()) track.stop()
    stream = null
  }
  if (video.srcObject) video.srcObject = null
}
function ui() {
  const demo = mode === 'demo',
    cam = mode === 'camera'
  for (const id of ['demo', 'file', 'camera']) pressed($('#' + id), id === mode)
  set($('#camera span'), cam ? 'إغلاق الكاميرا' : 'تشغيل الكاميرا')
  set($('#privacy'), cam ? (stream ? 'الكاميرا تعمل' : 'بانتظار الإذن') : 'الكاميرا مغلقة')
  $('#privacy').classList.toggle('on', cam && !!stream)
  $('#auto').hidden = demo
  $('#count').hidden = !demo
  pressed($('#auto'), !locked)
  for (const id of ['play', 'clock', 'duration', 'timeline']) $('#' + id).hidden = cam
  $('#record').disabled = !onceReady
  if (demo) {
    set($('#status'), 'محاكاة')
    set($('#description'), 'الإيماءات هنا مرسومة. جرّب الكاميرا أو اختر فيديو من جهازك.')
  } else if (!onceReady) {
    set($('#status'), cam ? 'بانتظار الكاميرا' : 'فيديو محلي')
    set($('#description'), 'يجري تحضير تتبّع اليدين على جهازك.')
  } else status(points.tips.length)
}
function recover(message) {
  switchMode('demo')
  note(message)
}
async function switchMode(next, file) {
  const id = ++epoch
  finishRecording()
  onceReady = false
  video.pause()
  stopCamera()
  video.removeAttribute('src')
  video.load()
  if (url) {
    URL.revokeObjectURL(url)
    url = null
  }
  mode = next
  locked = false
  resetTrack()
  showScene(-1)
  last = -1
  dirty = true
  note()
  $('#resume').hidden = true
  ui()
  c.drawImage(stage, 0, 0)
  try {
    if (mode === 'demo') {
      demoPaused = false
      seekDemo(0)
    } else {
      if (next === 'camera') {
        const live = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: false,
        })
        if (id !== epoch) {
          live.getTracks().forEach((t) => t.stop())
          return
        }
        stream = live
        ui()
        stream.getVideoTracks()[0].onended = () => {
          if (id === epoch) recover('توقفت الكاميرا. عُدنا إلى العرض التجريبي.')
        }
        video.srcObject = stream
      } else {
        url = URL.createObjectURL(file)
        video.src = url
      }
      trackingPromise ??= initTracker().catch((err) => {
        trackingPromise = null
        throw err
      })
      tracker = await trackingPromise
      if (id !== epoch) return
    }
    onceReady = true
    ui()
    await play()
  } catch (e) {
    if (id !== epoch) return
    if (next === 'camera' && !stream)
      recover('لم يتم تشغيل الكاميرا. يمكنك استخدام فيديو من جهازك.')
    else {
      console.error(e)
      recover('تعذّر تحميل نموذج تتبّع اليدين. استخدم المشغّل المحلي.')
    }
  }
}
function togglePlay() {
  if (mode === 'demo') {
    if (demoPaused) play()
    else {
      demoPaused = true
      playback()
    }
  } else if (mode === 'file') video.paused ? play() : video.pause()
}
$('#play').onclick = togglePlay
$('#resume').onclick = play
$('#demo').onclick = () => switchMode('demo')
$('#camera').onclick = () => switchMode(mode === 'camera' ? 'demo' : 'camera')
$('#file').onclick = () => $('#pick').click()
$('#pick').onchange = (e) => {
  const f = e.target.files[0]
  if (f) switchMode('file', f)
  e.target.value = ''
}
$('#timeline').oninput = (e) => {
  if (mode === 'demo') seekDemo((e.target.value / 1000) * duration)
  else if (Number.isFinite(video.duration))
    video.currentTime = Math.min(video.duration - 0.018, (e.target.value / 1000) * video.duration)
}
$('#overlay').onclick = () => {
  graphic = !graphic
  pressed($('#overlay'), graphic)
  dirty = true
}
buttons.forEach(
  (b, i) =>
    (b.onclick = () => {
      if (!onceReady) return
      if (!graphic) $('#overlay').click()
      if (mode === 'demo') {
        seekDemo(i * chapterSeconds)
        play()
      } else {
        locked = true
        choose(i)
        ui()
      }
    }),
)
$('#auto').onclick = () => {
  locked = false
  resetTrack()
  ui()
}
const inputs = [0, 1, 2, 3].map((i) => $('#w' + i))
let wasPlaying = false
const setFields = (arr) => inputs.forEach((e, i) => (e.value = arr[i]))
$('#edit').onclick = () => {
  wasPlaying = (mode === 'demo' ? !demoPaused : !video.paused && mode === 'file') && !recorder
  if (wasPlaying) togglePlay()
  setFields(values)
  $('#editor').showModal()
}
$('#reset').onclick = () => setFields(initial)
$('#dismiss').onclick = () => $('#editor').close()
$('#editor').onclose = () => {
  if (wasPlaying) play()
}
$('#settings').onsubmit = (e) => {
  e.preventDefault()
  values = inputs.map((i) => i.valueAsNumber)
  dirty = true
  $('#editor').close()
  set(
    $('#summary'),
    values.every((v, i) => v === initial[i])
      ? 'بيانات افتراضية لأربعة أسابيع'
      : 'بيانات افتراضية · أرقام معدّلة',
  )
}
let hide
monitor.onpointermove = () => {
  monitor.classList.add('awake')
  clearTimeout(hide)
  hide = setTimeout(() => monitor.classList.remove('awake'), 1800)
}
$('#full').onclick = async () => {
  if (document.fullscreenElement) return document.exitFullscreen()
  if (monitor.classList.contains('wide')) return monitor.classList.remove('wide')
  try {
    await monitor.requestFullscreen()
  } catch {
    monitor.classList.add('wide')
  }
}
document.addEventListener('keydown', (e) => {
  if ($('#editor').open || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'Escape') monitor.classList.remove('wide')
  if (e.key === ' ' && e.target === document.body) {
    e.preventDefault()
    togglePlay()
  }
  if (/^[1-4]$/.test(e.key)) buttons[Number(e.key) - 1].click()
})
function finishRecording() {
  if (!recorder) return
  const r = recorder
  recorder = null
  if (r.state !== 'inactive') r.stop()
  r.stream.getTracks().forEach((t) => t.stop())
  $('#record').classList.remove('on')
  set($('#record span'), 'تسجيل بلا صوت')
}
$('#record').onclick = () => {
  if (recorder) {
    finishRecording()
    return
  }
  const pieces = []
  try {
    const type = ['video/mp4;codecs=avc1.42002a', 'video/webm;codecs=vp9', 'video/webm'].find((t) =>
      MediaRecorder.isTypeSupported(t),
    )
    if (!type) throw Error()
    const r = new MediaRecorder(canvas.captureStream(25), {
      mimeType: type,
      videoBitsPerSecond: 10000000,
    })
    r.ondataavailable = (e) => {
      if (e.data.size) pieces.push(e.data)
    }
    r.onstop = () => {
      if (!pieces.length) {
        note('لم تُسجّل لقطات. شغّل الفيديو وجرّب مرة أخرى.')
        return
      }
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob(pieces, { type }))
      a.download = 'Gesture-TV-' + Date.now() + (type.includes('mp4') ? '.mp4' : '.webm')
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    }
    r.start(1000)
    recorder = r
    $('#record').classList.add('on')
    set($('#record span'), 'إيقاف وحفظ')
    if (video.paused) play()
  } catch {
    note('التسجيل غير متاح في هذا المتصفح. افتح الاستوديو في كروم.')
  }
}
window.addEventListener('pagehide', () => {
  epoch++
  finishRecording()
  stopCamera()
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted) switchMode('demo')
})
try {
  draw = await renderer(canvas)
  requestAnimationFrame(frame)
  await switchMode('demo')
} catch (e) {
  console.error(e)
  note('تعذّر بدء الاستوديو. افتحه من المشغّل المحلي.')
}
