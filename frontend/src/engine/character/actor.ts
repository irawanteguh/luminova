import * as T from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { Animator } from '../animation/Animator'
import { surface } from '../materials/library'
import type { Quality } from '../rendering/config'
import { FacialRig, type FaceInput } from './face'
import { AssetShelf } from './assets'
import {
  bodies,
  clips,
  lod,
  selected,
  swatches,
  type Catalog,
  type Clip,
  type Lumi,
} from './config'

export class PerformanceState {
  private next?: Clip
  private animator: Animator
  private queued?: Clip
  current: Clip = 'Idle'
  constructor(root: T.Object3D, library: T.AnimationClip[], required: readonly Clip[] = clips) {
    this.animator = new Animator(root, () => {
      this.next = this.current === 'Jump' ? 'Land' : (this.queued ?? 'Idle')
      this.queued = undefined
    })
    for (const clip of library) this.animator.register(clip)
    if (
      !required.every((name) =>
        library.some((c) => c.name === name && c.tracks.length && c.duration > 0),
      )
    )
      throw Error('Pustaka klip')
    this.play('Idle', true, 0)
  }
  register(clip: T.AnimationClip) {
    this.animator.register(clip)
  }
  play(name: Clip, loop: boolean, fade: number, after?: Clip) {
    this.next = undefined
    this.queued = after
    this.current = name
    this.animator.play(name, loop || name === 'Idle', fade)
  }
  pose(name: Clip) {
    this.current = name
    this.next = undefined
    this.queued = undefined
    this.animator.pose(
      name,
      name === 'Idle' ? 0 : name === 'Jump' ? 0.65 : name === 'Land' ? 0.27 : 0.45,
    )
  }
  update(dt: number, fade: number) {
    this.animator.update(dt)
    if (this.next) this.play(this.next, false, this.next === 'Land' ? 0.075 : fade)
  }
  dispose() {
    this.animator.dispose()
  }
}
// The rigid prop is authored in bind space. Keep its grip fixed in the palm
// while the star tilts outwards as the arm rises, independent of the camera.
function wandPose(skeleton: T.Skeleton, socket: T.Group, prop: T.Object3D) {
  const root = skeleton.getBoneByName('Root')!
  const bind = skeleton.boneInverses[skeleton.bones.indexOf(root)]!
  const grip = new T.Vector3(0.457, 0.571, 0.102)
  const local = new T.Matrix4()
  const tilt = new T.Euler()
  const target = new T.Quaternion()
  const point = new T.Vector3()
  return () => {
    socket.updateWorldMatrix(true, false, true)
    local.multiplyMatrices(root.matrixWorld, bind).invert().multiply(socket.matrixWorld)
    const height = point.copy(grip).applyMatrix4(local).y
    const lift = T.MathUtils.smoothstep(height, 0.45, 1.48)
    target.setFromEuler(tilt.set(0.28, -0.18, -0.14 - 0.42 * lift))
    prop.quaternion.setFromRotationMatrix(local).invert().multiply(target)
    prop.position.copy(grip).applyQuaternion(prop.quaternion).negate().add(grip)
  }
}

export type Actor = Awaited<ReturnType<typeof assemble>>
export async function assemble(
  shelf: AssetShelf,
  catalog: Pick<Catalog, 'bones' | 'sockets' | 'motion' | 'assets'>,
  c: Lumi,
  level: Quality,
  signal: AbortSignal,
  required?: readonly Clip[],
) {
  signal.throwIfAborted()
  const start = performance.now(),
    parts = selected(c).map((id) => catalog.assets.find((a) => a.id === id)!)
  if (parts.some((a) => !a || a.excludes.some((id) => selected(c).includes(id))))
    throw Error('Pilihan tidak cocok')
  const metrics = parts.map((a) => a.lod[lod[level]])
  const acquired = [...metrics, catalog.motion].map((d) => shelf.acquire(d))
  const materials = new Set<T.MeshStandardMaterial>(),
    skeletons = new Set<T.Skeleton>()
  const root = new T.Group(),
    pivot = new T.Group()
  root.add(pivot)
  let releaseMotion: (() => void) | undefined,
    disposed = false
  function dispose() {
    if (disposed) return
    disposed = true
    signal.removeEventListener('abort', dispose)
    root.removeFromParent()
    releaseMotion?.()
    for (const m of materials) m.dispose()
    for (const s of skeletons) s.dispose()
    root.clear()
    pivot.clear()
    acquired.forEach((a) => a.drop())
  }
  signal.addEventListener('abort', dispose, { once: true })
  try {
    const basePromise = acquired[0]!.value.then(() => performance.now() - start)
    const [packs, baseMs] = await Promise.all([
      Promise.all(acquired.map((a) => a.value)),
      basePromise,
    ])
    signal.throwIfAborted()
    const base = clone(packs[0]!.scene)
    pivot.add(base)
    const skinned: T.SkinnedMesh[] = [],
      meshes: T.Mesh[] = []
    base.traverse((node) => {
      if (node instanceof T.SkinnedMesh) {
        skinned.push(node)
        skeletons.add(node.skeleton)
      }
    })
    const skeleton = skinned[0]!.skeleton
    const joints = skeleton.bones.map((b) => b.name)
    if (
      joints.length !== Object.keys(catalog.bones).length ||
      joints.some((n) => !Object.hasOwn(catalog.bones, n))
    )
      throw Error('Rig tidak cocok')
    for (const m of skinned) m.bind(skeleton, m.bindMatrix)
    const anchors: T.Group[] = []
    let poseWand: (() => void) | undefined
    for (let i = 1; i < parts.length; i++) {
      const part = parts[i]!,
        pack = packs[i]!
      if (part.socket) {
        const index = joints.indexOf(catalog.sockets[part.socket]!)
        const mount = new T.Group()
        mount.name = 'Socket_' + part.id
        mount.matrixAutoUpdate = false
        mount.matrix.copy(skeleton.boneInverses[index]!)
        skeleton.bones[index]!.add(mount)
        const attachment = pack.scene.clone(true)
        mount.add(attachment)
        if (part.id === 'trim-4') poseWand = wandPose(skeleton, mount, attachment)
        if (part.kind === 'hair') anchors.push(attachment)
      } else {
        pack.scene.traverse((node) => {
          if (!(node instanceof T.SkinnedMesh)) return
          if (node.skeleton.bones.some((b, i) => b.name !== joints[i]))
            throw Error('Urutan tulang')
          const item = node.clone(false)
          item.bind(skeleton, node.bindMatrix)
          base.add(item)
        })
      }
    }
    const source = new Map<T.Material, T.MeshStandardMaterial>()
    base.traverse((node) => {
      if (!(node instanceof T.Mesh)) return
      const original = node.material as T.MeshStandardMaterial
      let mat = source.get(original)
      if (!mat) {
        mat = original.name === 'Skin' ? surface('Kulit') : original.clone()
        mat.name = original.name
        if (mat.name === 'Skin') {
          mat.roughness = 0.78
          mat.emissiveIntensity = 0.036
        }
        if (node.name.includes('Lining')) mat.side = T.DoubleSide
        source.set(original, mat)
        materials.add(mat)
      }
      node.material = mat
      node.castShadow = true
      node.receiveShadow = false
      node.frustumCulled = false
      meshes.push(node)
    })
    const prep = performance.now()
    const face = new FacialRig(meshes)
    const animation = new PerformanceState(base, packs.at(-1)!.animations, required)
    const helper = new T.SkeletonHelper(base)
    helper.visible = false
    pivot.add(helper)
    releaseMotion = () => {
      helper.dispose()
      animation.dispose()
      face.dispose()
    }
    const animationMs = performance.now() - prep
    const head = skeleton.getBoneByName('Head')!
    const saved = new T.Quaternion()
    let painted: Lumi | undefined
    function style(v: Lumi) {
      if (painted === v) return
      painted = v
      const body = bodies[v.body]!
      pivot.scale.set(body.width, body.height, body.width)
      const tones: Record<string, string> = {
        Skin: swatches.skin[v.skin]!,
        Iris: swatches.eyeColor[v.eyeColor]!,
        Hair: swatches.hairColor[v.hairColor]!,
        Fabric: swatches.fabric[v.fabric]!,
        Shoe: swatches.shoeColor[v.shoeColor]!,
      }
      for (const m of materials) {
        if (tones[m.name]) m.color.set(tones[m.name]!)
        if (m.name === 'Skin') m.emissive.copy(m.color)
        if (m.name === 'Ear') m.color.set(tones.Skin!).lerp(new T.Color('#c35950'), 0.28)
        if (m.name === 'Freckle') m.color.set(tones.Skin!).multiplyScalar(0.39)
        if (m.name === 'HairLight') m.color.set(tones.Hair!).multiplyScalar(1.68)
        if (m.name === 'Lining') m.color.set(tones.Fabric!).multiplyScalar(0.42)
      }
      for (const m of meshes) {
        if (m.name.includes('Freckle')) m.visible = v.freckles
        if (m.name.startsWith('Trim') && (m.material as T.MeshStandardMaterial).name === 'Gold')
          (m.material as T.MeshStandardMaterial).color.set(swatches.trimColor[v.trimColor]!)
      }
    }
    style(c)
    let applied = false
    function frame(
      time: number,
      dt: number,
      config: Lumi,
      input: FaceInput,
      still: boolean,
      fade: number,
      angle: number,
      blink: number,
      showRig: boolean,
    ) {
      style(config)
      if (applied) head.quaternion.copy(saved)
      animation.update(dt, fade)
      saved.copy(head.quaternion)
      applied = true
      head.scale.setScalar(bodies[config.body]!.head)
      helper.visible = showRig
      if (!still) {
        if (input.expression === 'Bingung') head.rotateX(-0.38 * input.intensity)
        const idle = animation.current === 'Idle'
        if (idle) {
          head.rotateX(0.018 * Math.sin(time * 1.35))
          head.rotateY(0.036 * Math.sin(time * 0.83))
        }
        head.rotateZ(
          (input.expression === 'Penasaran'
            ? 0.072
            : input.expression === 'Berpikir'
              ? -0.062
              : 0) * input.intensity,
        )
      }
      for (const hair of anchors)
        hair.rotation.z = still || level === 'Rendah' ? 0 : 0.0027 * Math.sin(time * 1.83)
      poseWand?.()
      face.update(time, dt, config, input, still, angle, blink)
    }
    return {
      root,
      dispose,
      frame,
      face,
      animation,
      skeleton,
      metrics: {
        baseMs,
        assemblyMs: performance.now() - start,
        animationMs,
        bytes: metrics.reduce((n, d) => n + d.bytes, 0),
        triangles: metrics.reduce((n, d) => n + d.triangles, 0),
        bones: joints.length,
        targets: Object.keys(face.weights).length,
        materials: materials.size,
      },
    }
  } catch (error) {
    dispose()
    throw error
  }
}
