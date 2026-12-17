export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(v, b))
const dist = ([x, y], [u, v]) => Math.hypot(x - u, y - v)
export const initial = [800, 940, 1060, 1200]
export const guide = [
  'ارفع السبابة',
  'ارفع السبابة والوسطى',
  'باعد بين يديك',
  'افتح كفّك وباعد بين أصابعك',
]
export const prompts = [
  'كم طلباً استلم المتجر هذا الأسبوع؟',
  'من أيّ مدن جاءت الطلبات؟',
  'كيف تغيّرت الطلبات خلال أربعة أسابيع؟',
  'كم بلغت نسبة التغيّر؟',
]
export function metrics(values) {
  const a = values[0],
    b = values[3],
    change = b - a,
    pct = (100 * change) / a
  const cities = [Math.round(0.45 * b), Math.round(0.35 * b)]
  cities.push(b - cities[0] - cities[1])
  return { a, b, values, change, pct, cities }
}
// Compare finger joints in image space. Angles implicitly follow a rotated hand.
export function recognize(hands) {
  if (!hands.length) return -1
  if (hands.length >= 2) return 2
  const h = hands[0]
  const [i, m, r, p] = [8, 12, 16, 20].map(
    (k) =>
      dist(h[k], h[0]) > 1.12 * dist(h[k - 2], h[0]) &&
      dist(h[k], h[k - 3]) > 1.27 * dist(h[k - 2], h[k - 3]),
  )
  if (i && m && (r || p)) return 3
  if (i && m) return 1
  if (i) return 0
  return -1
}
export function describe(hands) {
  const hs = hands.slice().sort((a, b) => a[2][0] - b[2][0])
  const tips = hs.map((h) => h[2])
  const spread = hs.length
    ? Math.max(
        ...hs.map((h) => clamp((dist(h[1], h[2]) / Math.max(10, dist(h[0], h[3])) - 0.42) / 1.17)),
      )
    : 0
  const gap = hs.length > 1 ? clamp((tips[1][0] - tips[0][0] - 50) / 240) : 0
  return { tips, spread, gap }
}
