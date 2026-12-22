import * as T from 'three'

export function mathStar() {
  const shape = new T.Shape()
  for (let j = 0; j < 10; j++) {
    const r = j % 2 ? 0.22 : 0.46,
      a = (j * Math.PI) / 5
    shape[j ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r)
  }
  return new T.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelSize: 0.032,
    bevelThickness: 0.04,
    bevelSegments: 2,
  })
}
