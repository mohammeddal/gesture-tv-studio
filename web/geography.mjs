// Decode only the polygons needed from the installed world-atlas dataset.
export async function geography() {
  const topo = await (await fetch(new URL('./world.json', import.meta.url))).json()
  const { scale, translate } = topo.transform
  const arcs = topo.arcs.map((a) => {
    let x = 0,
      y = 0
    return a.map(([dx, dy]) => [
      (x += dx) * scale[0] + translate[0],
      (y += dy) * scale[1] + translate[1],
    ])
  })
  const shapes = []
  for (const geo of topo.objects.countries.geometries) {
    if (!geo.arcs) continue
    for (const p of geo.type === 'Polygon' ? [geo.arcs] : geo.arcs) {
      const ring = p[0].flatMap((n) => (n < 0 ? [...arcs[~n]].reverse() : arcs[n]))
      shapes.push({ id: geo.id, ring })
    }
  }
  return shapes
}
export function paintMap(c, shapes, project, fill, stroke, width = 1) {
  for (const { id, ring } of shapes) {
    c.beginPath()
    for (const point of ring) c.lineTo(...project(...point))
    c.closePath()
    c.fillStyle = fill(id)
    c.fill()
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = width
      c.stroke()
    }
  }
}
