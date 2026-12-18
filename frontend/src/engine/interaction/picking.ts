import * as T from 'three'
import type { Lens } from '../camera/Director'
export type Action = 'crystal' | 'star' | 'portal' | 'island' | 'proxy' | 'push' | 'reset'
export type Zone = { action: Action; object: T.Object3D; radius: number }
export function gestures(
  canvas: HTMLCanvasElement,
  opt: {
    enabled: () => boolean
    camera: () => T.Camera
    zones: Zone[]
    select: (action: Action) => void
    hover: (zone?: Zone) => void
    lens: () => Lens
    change: (lens: Lens) => void
    rotate?: (turn: number) => void
    pick?: (ray: T.Ray) => boolean
  },
) {
  const ray = new T.Raycaster(),
    uv = new T.Vector2(),
    point = new T.Vector3(),
    sphere = new T.Sphere()
  const pointers = new Map<number, T.Vector2>()
  let active: Zone | undefined,
    drag = false,
    travel = 0,
    distance = 0
  function hit(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    uv.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    )
    ray.setFromCamera(uv, opt.camera())
    return opt.zones.find((z) => {
      if (!z.object.visible) return false
      z.object.getWorldPosition(sphere.center)
      sphere.radius = z.radius
      return ray.ray.intersectsSphere(sphere)
    })
  }
  function spacing() {
    const [a, b] = Array.from(pointers.values())
    return a && b ? a.distanceTo(b) : 0
  }
  function down(e: PointerEvent) {
    if (!opt.enabled() || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY))
    active = hit(e)
    distance = spacing()
    travel = 0
    drag = pointers.size > 1
  }
  function move(e: PointerEvent) {
    if (!opt.enabled()) return
    const mouse = pointers.get(e.pointerId)
    if (!mouse) {
      const zone = hit(e)
      opt.hover(zone)
      canvas.style.cursor = zone ? 'pointer' : 'grab'
      return
    }
    const dx = e.clientX - mouse.x,
      dy = e.clientY - mouse.y
    travel += Math.abs(dx) + Math.abs(dy)
    mouse.set(e.clientX, e.clientY)
    if (travel < 5 && !drag) return
    drag = true
    const lens = opt.lens(),
      gap = spacing()
    if (gap && distance) {
      opt.change({ ...lens, zoom: T.MathUtils.clamp((lens.zoom * gap) / distance, 0.7, 1.7) })
      distance = gap
    } else if (active?.action === 'crystal') {
      hit(e)
      const obj = active.object
      const plane = new T.Plane(new T.Vector3(0, 1, 0), -obj.getWorldPosition(point).y)
      if (ray.ray.intersectPlane(plane, point) && obj.parent) {
        obj.parent.worldToLocal(point)
        obj.position.x = T.MathUtils.clamp(point.x, -3, 3)
        obj.position.z = T.MathUtils.clamp(point.z, -1.5, 2)
        opt.hover(active)
      }
    } else if (opt.rotate) opt.rotate(dx * 0.012)
    else
      opt.change({
        ...lens,
        yaw: lens.yaw - dx * 0.007,
        pitch: T.MathUtils.clamp(lens.pitch + dy * 0.014, -1.9, 3),
      })
  }
  function up(e: PointerEvent) {
    if (!pointers.delete(e.pointerId)) return
    if (opt.enabled() && e.type === 'pointerup' && !pointers.size) {
      const zone = hit(e)
      if (!drag && active && zone === active) opt.select(zone.action)
      else if (!drag && !active) opt.pick?.(ray.ray)
      else if (drag && active?.action === 'crystal') opt.select('crystal')
    }
    active = undefined
    distance = spacing()
    opt.hover()
  }
  const leave = () => {
    if (!pointers.size) opt.hover()
  }
  const controller = new AbortController(),
    config = { signal: controller.signal }
  canvas.addEventListener('pointerdown', down, config)
  canvas.addEventListener('pointermove', move, config)
  canvas.addEventListener('pointerup', up, config)
  canvas.addEventListener('pointercancel', up, config)
  canvas.addEventListener('lostpointercapture', up, config)
  canvas.addEventListener('pointerleave', leave, config)
  return () => {
    controller.abort()
    pointers.clear()
    canvas.style.cursor = ''
  }
}
