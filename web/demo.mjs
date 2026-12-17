import { guide } from './motion.mjs'

// Vector rehearsal. The positions are generated from time, without video or saved landmarks.
export const chapterSeconds = 4
export const duration = chapterSeconds * guide.length
export function rehearsal(seconds) {
  const scene = Math.floor(seconds / chapterSeconds) % guide.length
  const t = seconds % chapterSeconds
  const x = Math.sin(t * 1.7) * 55,
    y = Math.sin(t * 2) * 24
  const spread = (1 - Math.cos(2.2 * t)) * 0.5
  const gap = scene === 2 ? 0.35 + 0.65 * spread : 0
  const tips =
    scene === 2
      ? [
          [845 - 124 * gap, 540 + y],
          [1075 + 124 * gap, 540 - y],
        ]
      : [[945 + x, 438 + y]]
  return { scene, t, time: seconds, spread, gap, tips }
}

// Draw one stylized hand with the index tip at the ray origin.
function hand(c, [x, y], scene, spread, flip = false) {
  c.save()
  c.translate(x, y)
  if (flip) c.scale(-1, 1)
  if (scene === 2) c.scale(0.8, 0.8)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const gradient = c.createLinearGradient(0, 0, 0, 328)
  gradient.addColorStop(0, '#3e6a8e')
  gradient.addColorStop(1, '#0d2540')
  const thumb = scene === 3 ? 86 + spread * 65 : 65
  const fingers = scene === 1 ? 2 : scene === 3 ? 4 : 1
  const digit = (x, y, u, v, width, col) => {
    c.strokeStyle = col
    c.lineWidth = width
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
  }
  const body = new Path2D(
    'M-21 151 Q-22 120 5 120 L121 120 Q152 121 152 152 L152 194 Q152 236 121 266 L121 297 L8 297 L8 262 Q-21 239 -21 198 Z',
  )
  const positions = [
    [0, 0],
    [52 + 8 * spread, -20],
    [100 + 19 * spread, 0],
    [145 + 30 * spread, 44],
  ]
  for (const outline of [true, false]) {
    const col = outline ? '#c7e9ff' : gradient
    c.lineWidth = 10
    c.strokeStyle = col
    c.fillStyle = col
    if (outline) c.stroke(body)
    for (let i = 0; i < fingers; i++) digit(i * 43, 168, ...positions[i], outline ? 47 : 37, col)
    digit(13, 222, -thumb, scene === 3 ? 110 : 154, outline ? 53 : 43, col)
    if (!outline) c.fill(body)
  }
  for (let i = fingers; i < 4; i++) {
    digit(i * 43, 127, i * 43, 167, 42, '#9ac4e0')
    digit(i * 43, 127, i * 43, 167, 35, '#2c4b67')
  }
  digit(35, 269, 94, 269, 5, '#ff9959')
  c.restore()
}

export function drawGuide(c, s) {
  c.save()
  const haze = c.createRadialGradient(960, 460, 10, 960, 460, 430)
  haze.addColorStop(0, '#081827e3')
  haze.addColorStop(1, '#08182700')
  c.fillStyle = haze
  c.fillRect(510, 90, 900, 805)
  c.fillStyle = '#ffe1c6'
  c.textAlign = 'center'
  c.direction = 'rtl'
  c.textBaseline = 'middle'
  c.font = '800 43px Almarai'
  c.fillText(guide[s.scene], 960, 223, 608)
  for (let i = 0; i < 4; i++) {
    c.fillStyle = i === s.scene ? '#ff8649' : '#c6e1f470'
    c.fillRect(874 + 45 * i, 280, 35, 4)
  }
  if (s.scene === 2) {
    hand(c, s.tips[0], 2, s.spread, true)
    hand(c, s.tips[1], 2, s.spread)
  } else hand(c, s.tips[0], s.scene, s.spread)
  c.restore()
}
