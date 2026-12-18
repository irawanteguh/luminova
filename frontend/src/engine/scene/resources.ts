import {
  BufferGeometry,
  Group,
  Material,
  Texture,
  Mesh,
  InstancedMesh,
  Light,
  type Object3D,
} from 'three'
export type Cleanup = {
  geometry: number
  material: number
  texture: number
  instances: number
  tasks: number
}
export class Resources {
  readonly root = new Group()
  private owned = new Set<BufferGeometry | Material | Texture>()
  private tasks: (() => void)[] = []
  private borrowed = new Set<Object3D>()
  private released?: Cleanup
  keep<T extends BufferGeometry | Material | Texture>(item: T) {
    this.owned.add(item)
    return item
  }
  borrow<T extends Object3D>(node: T) {
    node.traverse((n) => this.borrowed.add(n))
    return node
  }
  finally(fn: () => void) {
    this.tasks.push(fn)
  }
  dispose() {
    if (this.released) return this.released
    const report = {
      geometry: 0,
      material: 0,
      texture: 0,
      instances: 0,
      tasks: this.tasks.length,
    }
    this.root.removeFromParent()
    this.root.traverse((node) => {
      if (this.borrowed.has(node)) return
      if (node instanceof InstancedMesh) {
        node.dispose()
        report.instances++
      }
      if (node instanceof Light) {
        node.dispose()
        return
      }
      if (!(node instanceof Mesh)) return
      this.owned.add(node.geometry)
      for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
        this.owned.add(material)
        for (const value of Object.values(material))
          if (value instanceof Texture) this.owned.add(value)
      }
    })
    for (const fn of this.tasks.reverse()) fn()
    for (const item of this.owned) {
      item.dispose()
      if (item instanceof Material) report.material++
      else if (item instanceof Texture) report.texture++
      else report.geometry++
    }
    this.owned.clear()
    this.tasks = []
    this.borrowed.clear()
    this.root.clear()
    this.released = report
    return report
  }
}
