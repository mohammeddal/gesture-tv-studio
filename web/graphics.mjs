import { clamp, metrics, prompts } from './motion.mjs'
import { paintMap, geography } from './geography.mjs'
const white = '#fffaf4',
  peach = '#ff8449',
  muted = '#bbd1e3',
  ink = '#061225',
  ice = '#c5eaff'
const pi = Math.PI,
  tau = 2 * pi
const num = (x) =>
  Math.abs(x)
    .toLocaleString('ar-EG', { maximumFractionDigits: 1 })
    .replace(/\u061c/g, '')
const ease = (x) => 1 - (1 - clamp(x)) ** 3
const locations = [
  ['الرياض', 46.68, 24.71],
  ['دبي', 55.27, 25.2],
  ['القاهرة', 31.24, 30.05],
]
const xy = (x, y) => [(x - 43) * 13, (27 - y) * 14.8]
async function mapLayer() {
  const data = await geography()
  const image = document.createElement('canvas')
  image.width = 820
  image.height = 750
  const c = image.getContext('2d')
  c.translate(410, 375)
  const colors = { 682: '#386889', 818: '#315774', 784: '#517896' }
  paintMap(c, data, xy, (id) => colors[id] ?? '#1a3958', '#89b3cf91', 1.5)
  c.globalCompositeOperation = 'source-atop'
  c.fillStyle = '#a5d8ec40'
  for (let x = -410; x < 410; x += 6) for (let y = -375; y < 375; y += 6) c.fillRect(x, y, 1.5, 1.5)
  return image
}
export async function renderer(canvas) {
  const [geo] = await Promise.all([
    mapLayer(),
    document.fonts.load('800 64px Almarai', 'الطلبات'),
    document.fonts.load('700 32px Almarai', 'الطلبات'),
  ])
  const c = canvas.getContext('2d')
  let demo = true
  const rect = (x, y, w, h, col, r = 0) => {
    c.fillStyle = col
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  const layer = (f) => {
    c.save()
    f()
    c.restore()
  }
  const alpha = (v, f) => {
    if (v > 0.001)
      layer(() => {
        c.globalAlpha *= clamp(v)
        f()
      })
  }
  const position = (x, y, s, f) =>
    layer(() => {
      c.translate(x, y)
      c.scale(s, s)
      f()
    })
  function gradient(x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    rect(x - r, y - r, r * 2, r * 2, g)
  }
  function label(
    str,
    x,
    y,
    size,
    color = white,
    align = 'center',
    max = 700,
    weight = 800,
    ltr = false,
  ) {
    c.font = weight + ' ' + size + 'px Almarai, sans-serif'
    c.direction = ltr ? 'ltr' : 'rtl'
    c.textBaseline = 'middle'
    c.textAlign = align
    c.fillStyle = color
    c.fillText(str, x, y, max)
  }
  function arc(x, y, r, color, width = 1, a = 0, b = tau) {
    c.beginPath()
    c.arc(x, y, r, a, b)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  function dot(x, y, r, color) {
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fillStyle = color
    c.fill()
  }
  function line(x, y, u, v, col, w = 2) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.strokeStyle = col
    c.lineWidth = w
    c.stroke()
  }
  function poly(coords, col) {
    c.beginPath()
    for (const p of coords) c.lineTo(...p)
    c.closePath()
    c.fillStyle = col
    c.fill()
  }
  function anchor(x, y, t, col) {
    glow(x, y, 45, col + 'ac')
    const f = (t * 1.1) % 1
    alpha(1 - f, () => arc(x, y, 15 + f * 19, col, 2))
    arc(x, y, 14, col, 2.5)
    dot(x, y, 5, white)
  }
  function ray(p, target, time, col) {
    if (!p) return
    const [x, y] = p,
      [u, v] = target
    // Bend outwards before climbing so a hand near the chin leaves the face free.
    if (!demo && y < 460 && Math.abs(x - 967) < 66) return
    if (!demo && y < 530 && Math.abs(x - 960) < 176) return
    if (!demo && ((u < x && x > 1015 && y < 510) || (u > x && x < 901 && y < 510))) return
    layer(() => {
      const a = x + (u - x) * 0.52,
        b = u - (u - x) * 0.23
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(a, y, b, v, u, v)
      c.strokeStyle = col + 'c4'
      c.lineWidth = 2.8
      c.stroke()
      c.shadowColor = col
      c.shadowBlur = 9
      c.setLineDash([27, 450])
      c.lineDashOffset = -time * 260
      c.lineWidth = 3
      c.strokeStyle = col
      c.stroke()
    })
    dot(u, v, 5, col)
    anchor(x, y, time, col)
  }
  function title(str, cx, y, w = 430) {
    label(str, cx, y, 41, white, 'center', w)
    rect(cx - 30, y + 41, 60, 4, peach, 2)
  }
  function lower(scene, time, isDemo) {
    const x = 102,
      y = 906,
      w = 1716,
      h = 110
    rect(x + 4, y + 7, w, h, '#02081661', 5)
    rect(x, y, w, h, gradient(x, y, x + w, y, '#10243af7', '#091727f7', '#152d46fc'), 5)
    rect(x + 4, y, w - 8, 1, '#bde2ff7d')
    rect(x + w - 11, y, 11, h, peach, 2)
    const end = x + w - 315
    line(end, y + 24, end, y + h - 24, '#59758a')
    for (let i = 0; i < 4; i++) {
      const n = [20, 31, 48, 66][i] + 4 * Math.sin(i + time * 4)
      rect(x + w - 92 + 14 * i, y + 85 - n, 9, n, i === 3 ? peach : white, 1)
    }
    label('نبض السوق', x + w - 114, y + 55, 36, white, 'right', 182)
    label(prompts[scene], end - 40, y + 55, 47, white, 'right', 916)
    rect(x + 22, y + 18, 296, h - 36, '#203950', 4)
    label('بيانات افتراضية', x + 170, y + 54, 31, muted, 'center', 255, 700)
    const unit = 206,
      px = x + 3
    rect(px, y - 5, unit, 5, peach)
    rect(px + unit, y - 5, 24, 5, white)
    if (isDemo) {
      rect(97, 74, 198, 49, '#08162cce', 4)
      dot(270, 99, 6, peach)
      label('محاكاة', 184, 98, 24, white, 'center', 149, 700)
    }
  }
  function bar(x, base, w, h, hot) {
    const k = 14,
      top = base - h
    const light = hot ? '#ffb174' : '#dbf3ff',
      dark = hot ? '#af401e' : '#31587d'
    rect(
      x,
      top,
      w,
      h,
      gradient(
        x,
        top,
        x,
        base,
        hot ? '#ff9752' : '#c5e5ff',
        hot ? '#fb6329' : '#6b9dc5',
        hot ? '#d04c29' : '#457298',
      ),
    )
    poly(
      [
        [x + w, top],
        [x + w + k, top - 9],
        [x + w + k, base - 9],
        [x + w, base],
      ],
      dark,
    )
    poly(
      [
        [x, top],
        [x + k, top - 9],
        [x + w + k, top - 9],
        [x + w, top],
      ],
      light,
    )
    rect(x, top, w, 2, '#ffffffaa')
  }
  function chart(m, a) {
    const { tips, t, time } = a
    const p = tips.at(-1),
      lead = tips[0],
      q = ease(t / 0.55)
    const dx = clamp(((p?.[0] ?? 1060) - 1060) * 0.18, -27, 30),
      dy = clamp(((p?.[1] ?? 500) - 500) * 0.18, -24, 32)
    const cx = 1530 + dx,
      base = 663 + dy
    const k = 0.77 + 0.23 * ease((t + 0.12) / 0.46)
    const origin = p ?? [1200, 580]
    const bx = cx + (1 - q) * (origin[0] - cx) * 0.24,
      by = base + (1 - q) * (origin[1] - base) * 0.45
    ray(p, [bx - 235 * k, by], time, peach)
    if (tips.length > 1) ray(lead, [561, 372], time, ice)
    position(bx, by, k, () => {
      title('طلبات المتجر', 0, -462)
      for (let j = 0; j < 4; j++)
        line(-238, -96 * j, 251, -96 * j, j ? '#a9d6f839' : '#cee3f785', j ? 1 : 2)
      const max = Math.max(...m.values)
      m.values.forEach((v, i) => {
        const x = -212 + 121 * i,
          h = ((285 * v) / max) * (0.27 + 0.73 * ease(t / 0.65))
        if (i === 3) glow(x + 39, -h, 108, '#ff843d55')
        bar(x, 0, 71, h, i === 3)
        label(num(v), x + 42, -h - 44, 38, i === 3 ? '#ffab77' : white, 'center', 113)
        label(['الأول', 'الثاني', 'الثالث', 'الرابع'][i], x + 42, 42, 29, muted, 'center', 114, 700)
      })
    })
    position(343, 300, 1, () => {
      title('الأسبوع الرابع', 0, -119)
      label(num(m.b), 0, 9, 136, white, 'center', 437)
      label('طلب', 0, 108, 43, peach)
    })
  }
  function map(m, a) {
    const { tips, t, time } = a,
      p = tips.at(-1)
    const tx = 1557 + clamp(((p?.[0] ?? 1010) - 1010) * 0.37, -51, 56)
    const ty = 470 + clamp(((p?.[1] ?? 575) - 575) * 0.38, -39, 47)
    const s = 0.84 + 0.16 * ease(t / 0.46),
      r = 278
    ray(p, [tx - r * s, ty], time, peach)
    position(tx, ty, s, () => {
      glow(0, 0, 363, '#6097cd52')
      dot(0, 0, r, '#071629')
      layer(() => {
        c.beginPath()
        c.arc(0, 0, r, 0, tau)
        c.clip()
        c.drawImage(geo, -410, -375)
        for (let i = -6; i <= 6; i++) {
          line(-310, i * 47, 310, i * 47, '#8fbcdf26', 1)
          line(i * 47, -310, i * 47, 310, '#8fbcdf26', 1)
        }
        const fade = c.createRadialGradient(0, 0, 128, 0, 0, r)
        fade.addColorStop(0, '#12294000')
        fade.addColorStop(1, '#031225b8')
        rect(-r, -r, 2 * r, 2 * r, fade)
      })
      arc(0, 0, r, '#92bbdcab', 2)
      arc(0, 0, r + 8, '#70899a9c', 1)
      arc(0, 0, r + 8, peach, 4, -1.8 + t * 0.26, -0.9 + t * 0.26)
      const coords = locations.map(([, x, y]) => xy(x, y))
      for (const i of [1, 2]) {
        const [x, y] = coords[i],
          [u, v] = coords[0]
        layer(() => {
          c.beginPath()
          c.moveTo(x, y)
          c.quadraticCurveTo((x + u) / 2, Math.min(y, v) - 108, u, v)
          c.lineWidth = 3
          c.setLineDash([7, 7])
          c.lineDashOffset = -time * 43
          c.strokeStyle = '#ffba7d'
          c.stroke()
        })
      }
      locations.forEach(([city], i) => {
        const [x, y] = coords[i],
          Y = y + (i === 2 ? -52 : 56),
          X = x + (i === 0 ? -20 : i === 2 ? 18 : 10)
        glow(x, y, 42, '#ff8237bb')
        dot(x, y, 11, peach)
        dot(x, y, 5, white)
        const f = (time * 0.85 + i / 3) % 1
        alpha(1 - f, () => arc(x, y, 13 + f * 28, peach, 3))
        rect(X - 61, Y - 24, 122, 48, '#07182deb', 4)
        label(city, X, Y, 27, white, 'center', 112)
      })
    })
    title('حسب المدينة', 332, 176)
    for (let i = 0; i < 3; i++) {
      const y = 270 + i * 78
      label(locations[i][0], 550, y, 34, white, 'right')
      label(num(m.cities[i]), 136, y, 37, i ? ice : peach, 'left', 135)
      rect(136, y + 30, 414, 6, '#658db375', 3)
      rect(
        550 - ((414 * m.cities[i]) / m.b) * ease((t + 0.12 - i * 0.08) / 0.62),
        y + 30,
        ((414 * m.cities[i]) / m.b) * ease((t + 0.12 - i * 0.08) / 0.62),
        6,
        i ? ice : peach,
        3,
      )
    }
  }
  function compare(m, a) {
    const { tips, t, gap, time } = a
    const left = tips[0],
      right = tips[1]
    const max = Math.max(m.a, m.b)
    for (let i = 0; i < 2; i++) {
      const v = i ? m.b : m.a,
        sign = i ? 1 : -1,
        hot = i ? peach : ice
      const cx = (i ? 1529 : 360) + sign * gap * 31,
        cy = (i ? 416 : 307) + clamp(((tips[i]?.[1] ?? 550) - 550) * 0.14, -18, 25)
      ray(tips[i], [cx - sign * 210, cy + 102], time, hot)
      position(cx, cy, 0.91 + 0.09 * ease(t / 0.52), () => {
        title(i ? 'الأسبوع الرابع' : 'الأسبوع الأول', 0, -119)
        label(num(v), 0, 11, 128, hot, 'center', 432)
        rect(-210, 93, 420, 16, '#49688680', 3)
        rect(-210, 93, ((420 * v) / max) * ease((t + 0.06) / 0.62), 16, hot, 3)
      })
    }
    if (left && right) {
      const cx = clamp((left[0] + right[0]) / 2, 730, 1190),
        cy = clamp((left[1] + right[1]) / 2, demo ? 565 : 636, 750)
      alpha(clamp((gap - 0.14) * 3), () => {
        // Never cut across the eyes or mouth when both fingers are raised.
        if (Math.min(left[1], right[1]) > 525) {
          line(...left, ...right, '#ffe5d8ab', 2)
        }
        const w = Math.min(236, (right[0] - left[0]) * 0.79)
        rect(cx - w / 2, cy - 39, w, 78, '#ff8649', 9)
        label(
          (m.change < 0 ? '−' : m.change > 0 ? '+' : '') + num(m.change),
          cx,
          cy,
          48,
          ink,
          'center',
          w - 18,
          800,
          true,
        )
      })
    }
  }
  function growth(m, a) {
    const { tips, t, time, spread } = a
    const p = tips.at(-1)
    const s = 0.78 + 0.12 * ease(t / 0.45) + 0.124 * spread
    const x = 1543,
      y = 449
    const k = clamp(Math.abs(m.pct) / 100) * ease((t + 0.12) / 0.82)
    ray(p, [x - 254 * s, y], time, peach)
    if (tips.length > 1) ray(tips[0], [566, 372], time, ice)
    position(x, y, s, () => {
      glow(0, 0, 341, '#6695af52')
      dot(0, 0, 248, '#05162bae')
      arc(0, 0, 251, '#acd7f3a8', 1)
      arc(0, 0, 228, '#2e4d69', 22)
      for (let i = 0; i < 80; i++) {
        const d = (i * tau) / 80
        arc(0, 0, 264, i % 5 ? '#9ec5eb8a' : ice, i % 5 ? 5 : 10, d, d + 0.005)
      }
      layer(() => {
        c.lineCap = 'round'
        c.shadowBlur = 22
        c.shadowColor = '#ff783975'
        arc(0, 0, 228, peach, 22, -pi / 2, -pi / 2 + tau * k)
      })
      if (k) dot(228 * Math.sin(k * tau), -228 * Math.cos(k * tau), 8, white)
      label(
        (m.pct < 0 ? '−' : m.pct > 0 ? '+' : '') + num(m.pct) + '٪',
        0,
        -18,
        109,
        white,
        'center',
        390,
        800,
        true,
      )
      label('نسبة التغيّر', 0, 84, 39, muted)
    })
    title('الفرق في الطلبات', 347, 186)
    label(num(m.change), 347, 310, 130, white, 'center', 420)
    label(m.change > 0 ? 'طلب إضافي' : m.change < 0 ? 'طلب أقل' : 'دون تغيير', 347, 408, 42, peach)
  }
  return (state, values, isDemo = true) => {
    demo = isDemo
    const m = metrics(values)
    if (state.scene >= 0) {
      const sceneRenderer = [chart, map, compare, growth][state.scene]
      sceneRenderer(m, state)
      lower(state.scene, state.time, isDemo)
    }
  }
}
