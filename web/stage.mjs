import { geography, paintMap } from './geography.mjs'
const map = await geography()
const stage = document.createElement('canvas')
stage.width = 1920
stage.height = 1080
const c = stage.getContext('2d')
const box = (x, y, w, h, color) => {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
function grad(g, stops) {
  for (const [n, color] of stops) g.addColorStop(n, color)
  return g
}
function vertical(y, z, s) {
  return grad(c.createLinearGradient(0, y, 0, z), s)
}
function pool(x, y, w, h, color) {
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  box(
    -1,
    -1,
    2,
    2,
    grad(c.createRadialGradient(0, 0, 0, 0, 0, 1), [
      [0, color],
      [1, color.slice(0, 7) + '00'],
    ]),
  )
  c.restore()
}
function rail(y, curve, color, w, blur = 0) {
  c.save()
  c.beginPath()
  c.moveTo(-80, y - curve)
  c.quadraticCurveTo(960, y + curve, 2000, y - curve)
  c.lineWidth = w
  c.strokeStyle = color
  c.shadowColor = color
  c.shadowBlur = blur
  c.stroke()
  c.restore()
}
box(
  0,
  0,
  1920,
  1080,
  vertical(0, 1080, [
    [0, '#050c1c'],
    [0.23, '#112942'],
    [0.58, '#173550'],
    [0.78, '#091428'],
    [1, '#040a14'],
  ]),
)
pool(980, 420, 720, 680, '#5898bf')
pool(961, 670, 490, 450, '#afcddaab')
for (let i = -5; i <= 5; i++) {
  const x = 960 + 179 * i + 1.2 * i ** 3
  const w = 174 + 3.5 * (i + 0.5) ** 2
  const g = grad(c.createLinearGradient(x, 0, x + w, 0), [
    [0, '#00091b55'],
    [0.05, '#0410211f'],
    [0.7, '#b9e4ff05'],
    [0.98, '#b9e4ff18'],
    [1, '#b9e4ff32'],
  ])
  box(x, 0, w, 830, g)
  box(x + w, 0, 3, 830, '#01081788')
}
const dots = document.createElement('canvas')
dots.width = 1920
dots.height = 910
const d = dots.getContext('2d')
paintMap(
  d,
  map,
  (x, y) => [900 + (x - 18) * 5.35, 525 - y * 6.2],
  () => '#ffffff',
)
const mask = d.getImageData(0, 0, 1920, 910).data
for (let y = 40; y < 815; y += 7)
  for (let x = 0; x < 1920; x += 7) {
    if (mask[(y * 1920 + x) * 4 + 3] < 120) continue
    box(x, y, 3, 3, '#aedaff42')
  }
box(
  0,
  0,
  1920,
  820,
  grad(c.createLinearGradient(0, 0, 1920, 0), [
    [0, '#01091be6'],
    [0.15, '#020c20ae'],
    [0.34, '#07132740'],
    [0.52, '#05112625'],
    [0.72, '#06102448'],
    [0.9, '#02091cae'],
    [1, '#020b1beb'],
  ]),
)
for (const x of [0, 1920]) {
  c.save()
  c.translate(x, 0)
  c.scale(x ? -1 : 1, 1)
  for (const [i, col, w] of [
    [21, '#040919', 46],
    [44, '#243749', 4],
    [54, '#a7deff67', 2],
    [61, '#03203b', 4],
  ]) {
    box(i, 0, w, 820, col)
  }
  pool(47, 427, 55, 520, '#77cfff43')
  c.restore()
}
for (const [y, w, color, blur] of [
  [-8, 205, '#030916', 0],
  [93, 3, '#435572', 0],
  [70, 9, '#162135', 0],
  [78, 2, '#92b0cb', 8],
  [49, 18, '#0d1c31', 0],
  [48, 7, '#cceaff', 20],
  [48, 3, '#ffffff', 7],
  [18, 3, '#ff8240', 14],
  [90, 3, '#060b18', 3],
])
  rail(y, 90, color, w, blur)
pool(950, 67, 750, 130, '#a5e7ff33')
for (const i of [-2, -1, 1, 2]) {
  const x = 960 + i * 348,
    y = 72 - i * i * 10
  pool(x, y, 90, 22, '#b4e1ff78')
  pool(x, y + 22, 58, 96, '#72cdfc27')
}
box(0, 850, 1920, 230, '#081222')
for (const [y, w, color, blur] of [
  [830, 110, '#05101e', 0],
  [781, 3, '#34567a', 0],
  [794, 10, '#101f32', 0],
  [799, 3, '#7bb0cb', 18],
  [812, 10, '#180e11', 0],
  [812, 4, '#ff682a', 23],
  [812, 2, '#ffc17d', 5],
  [830, 4, '#344968', 0],
  [860, 42, '#0d1829', 0],
  [877, 4, '#415971', 0],
  [882, 8, '#04091a', 0],
])
  rail(y, -66, color, w, blur)
for (let x = 0; x < 1920; x += 95) {
  c.beginPath()
  c.moveTo(x, 886 + 66 * ((x - 960) / 1040) ** 2)
  c.lineTo(x + (x - 960) * 0.53, 1080)
  c.strokeStyle = '#27425b88'
  c.lineWidth = 1
  c.stroke()
}
pool(70, 981, 460, 96, '#688ca939')
pool(1830, 981, 460, 96, '#688ca939')
rail(963, -115, '#617c8f55', 2)
rail(994, -155, '#ed966046', 4, 19)
box(
  0,
  864,
  1920,
  216,
  vertical(864, 1080, [
    [0, '#030a1600'],
    [1, '#010613ae'],
  ]),
)
pool(960, 990, 900, 285, '#00020b')
export { stage }
