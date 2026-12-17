import test from 'node:test'
import assert from 'node:assert/strict'
import { initial, metrics, recognize, describe } from '../web/motion.mjs'
import { rehearsal, duration, chapterSeconds } from '../web/demo.mjs'

// Deterministic joint positions, unrelated to any recorded pose.
function hand(count) {
  const h = Array.from({ length: 21 }, () => [0, 0])
  for (let i = 0; i < 4; i++) {
    const x = i - 1
    h[5 + 4 * i] = [x, 4]
    h[6 + 4 * i] = [x, 6]
    h[8 + 4 * i] = [x, i < count ? 10 : 4]
  }
  return h
}
test('one or two fingers, an open hand, and two hands', () => {
  assert.equal(recognize([]), -1)
  assert.equal(recognize([hand(0)]), -1)
  assert.equal(recognize([hand(1)]), 0)
  assert.equal(recognize([hand(2)]), 1)
  assert.equal(recognize([hand(4)]), 3)
  assert.equal(recognize([hand(1), hand(4)]), 2)
})
test('gesture recognition tolerates a mirror and rotation', () => {
  const rotated = hand(2).map(([x, y]) => [400 - y * 19, 240 - x * 19])
  assert.equal(recognize([rotated]), 1)
})
test('the horizontal gap and thumb spread follow the hand positions', () => {
  const compact = (x, s) => [
    [x, 20],
    [x + s, 0],
    [x, 0],
    [x, 10],
  ]
  const small = describe([compact(30, 3), compact(20, 3)])
  const large = describe([compact(400, 20), compact(20, 20)])
  assert.equal(small.gap, 0)
  assert.equal(large.gap, 1)
  assert.ok(small.spread < large.spread)
  assert.deepEqual(large.tips, [
    [20, 0],
    [400, 0],
  ])
})
test('city counts sum to the final week, including rounding', () => {
  const m = metrics(initial)
  assert.equal(m.change, 400)
  assert.equal(m.pct, 50)
  assert.deepEqual(m.cities, [540, 420, 240])
  assert.equal(metrics([100, 50, 60, 20]).pct, -80)
  for (let n = 1; n <= 99999; n++) {
    const { cities } = metrics([100, 200, 250, n])
    assert.equal(
      cities.reduce((a, b) => a + b),
      n,
    )
    assert.ok(cities.every((c) => c >= 0))
  }
})
test('rehearsal cycles through four scenes and keeps hands on stage', () => {
  for (let i = 0; i < duration * 30; i++) {
    const s = rehearsal(i / 30)
    assert.equal(s.scene, Math.floor(i / 30 / chapterSeconds))
    assert.equal(s.tips.length, s.scene === 2 ? 2 : 1)
    assert.ok(s.tips.every(([x, y]) => x > 500 && x < 1400 && y > 350 && y < 700))
  }
  assert.equal(rehearsal(duration).scene, 0)
})
