import * as T from 'three'
import type { Resources } from '../scene/resources'

export type Triple = [number, number, number]
export function mesh(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  material: T.Material,
  at: Triple,
  scale: Triple = [1, 1, 1],
  shadow = true,
) {
  const body = new T.Mesh(geometry, material)
  body.position.set(...at)
  body.scale.set(...scale)
  body.castShadow = shadow
  body.receiveShadow = shadow
  parent.add(body)
  return body
}
export function group(parent: T.Object3D, at: Triple = [0, 0, 0]) {
  const node = new T.Group()
  node.position.set(...at)
  parent.add(node)
  return node
}
export function batch(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  material: T.Material,
  limit: number,
  shadow = true,
) {
  const node = new T.InstancedMesh(geometry, material, limit)
  const temp = new T.Object3D(),
    tone = new T.Color()
  node.count = 0
  node.castShadow = shadow
  node.receiveShadow = shadow
  parent.add(node)
  return (at: Triple, size: Triple, color: string, rotation: Triple = [0, 0, 0]) => {
    const index = node.count++
    if (index >= limit) throw new RangeError('Kapasitas bentuk terlampaui')
    temp.position.set(...at)
    temp.scale.set(...size)
    temp.rotation.set(...rotation)
    temp.updateMatrix()
    node.setMatrixAt(index, temp.matrix)
    node.setColorAt(index, tone.set(color))
  }
}
export function contacts(scope: Resources, size: number) {
  const pixels = new Uint8Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    const r =
      Math.hypot(((i % size) + 0.5) / size - 0.5, (Math.floor(i / size) + 0.5) / size - 0.5) * 2
    pixels.set([255, 255, 255, Math.round(132 * Math.max(0, 1 - r * r) ** 2)], 4 * i)
  }
  const map = scope.keep(new T.DataTexture(pixels, size, size))
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  const material = scope.keep(
    new T.MeshBasicMaterial({ color: '#493065', transparent: true, map, depthWrite: false }),
  )
  const geo = scope.keep(new T.PlaneGeometry())
  return (parent: T.Object3D, at: Triple, x: number, z: number) => {
    mesh(parent, geo, material, at, [x, z, 1], false).rotation.x = -Math.PI / 2
  }
}
