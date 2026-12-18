import R from '@dimforge/rapier3d-compat'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { surface } from '../materials/library'
import { mesh, type Triple } from '../environment/forms'
import type { Resources } from '../scene/resources'
let startup: Promise<void> | undefined
export async function initialize() {
  await (startup ??= R.init().catch((error) => {
    startup = undefined
    throw error
  }))
}
export type PhysicsOptions = { gravity: number; bounce: number; friction: number }
const step = 1 / 60
export function sandbox(scope: Resources, detail: number) {
  const world = new R.World({ x: 0, y: -9.81, z: 0 }),
    events = new R.EventQueue(true)
  scope.finally(() => {
    events.free()
    world.free()
  })
  world.timestep = step
  world.numSolverIterations = 3 + detail
  const floor = world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(0, -0.22, 0))
  world.createCollider(R.ColliderDesc.cuboid(4, 0.22, 2.4), floor)
  mesh(
    scope.root,
    new RoundedBoxGeometry(8, 0.44, 4.8, 3, 0.17),
    surface('Plastik lembut', '#725bd0'),
    [0, -0.22, 0],
  )
  const target = world.createCollider(
    R.ColliderDesc.ball(0.57)
      .setTranslation(-1.4, 0.85, 0)
      .setSensor(true)
      .setActiveEvents(R.ActiveEvents.COLLISION_EVENTS),
  )
  const token = mesh(scope.root, new T.OctahedronGeometry(0.3), surface('Emas'), [-1.4, 0.85, 0])
  const cube = new RoundedBoxGeometry(0.85, 0.85, 0.85, 3, 0.09)
  function create(at: Triple, color: string, ball = false) {
    const body = world.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(...at)
        .setCcdEnabled(ball),
    )
    const desc = ball ? R.ColliderDesc.ball(0.45) : R.ColliderDesc.cuboid(0.425, 0.425, 0.425)
    const collider = world.createCollider(
      desc.setActiveEvents(R.ActiveEvents.COLLISION_EVENTS),
      body,
    )
    const object = mesh(
      scope.root,
      ball ? new T.SphereGeometry(0.45, 28, 18) : cube,
      surface('Plastik lembut', color),
      at,
    )
    return {
      object,
      at,
      body,
      collider,
      before: object.position.clone(),
      rotation: object.quaternion.clone(),
    }
  }
  const ball = create([-1.4, 3.6, 0], '#ff7464', true)
  const bodies = [
    ball,
    create([1.1, 0.44, 0], '#55dbc1'),
    create([1.1, 1.35, 0], '#ffcb4a'),
    create([1.1, 2.25, 0], '#619afe'),
  ]
  let debt = 0,
    hits = 0,
    collected = false
  function reset() {
    debt = 0
    hits = 0
    collected = false
    token.visible = true
    for (const { body, at, before, object, rotation } of bodies) {
      body.setTranslation(before.set(...at), true)
      body.setRotation(rotation.identity(), true)
      body.setLinvel({ x: 0, y: 0, z: 0 }, true)
      body.setAngvel({ x: 0, y: 0, z: 0 }, true)
      object.position.copy(before)
      object.quaternion.identity()
    }
  }
  const end = new T.Vector3(),
    turn = new T.Quaternion()
  function update(dt: number, config: PhysicsOptions) {
    debt += Math.min(dt, 0.1)
    world.gravity.y = -config.gravity
    for (const b of bodies) {
      b.collider.setRestitution(b === ball ? config.bounce : 0.06)
      b.collider.setFriction(config.friction)
    }
    while (debt >= step) {
      for (const b of bodies) {
        b.before.copy(b.body.translation())
        b.rotation.copy(b.body.rotation())
      }
      world.step(events)
      events.drainCollisionEvents((a, b, start) => {
        if (!start) return
        if (a === target.handle || b === target.handle) {
          collected = true
          token.visible = false
        } else hits++
      })
      debt -= step
    }
    for (const b of bodies) {
      b.object.position.lerpVectors(b.before, end.copy(b.body.translation()), debt / step)
      b.object.quaternion.slerpQuaternions(b.rotation, turn.copy(b.body.rotation()), debt / step)
      if (b.object.position.y < -5) {
        reset()
        break
      }
    }
    token.rotation.y += dt * 1.4
  }
  function push() {
    ball.body.setLinvel({ x: 3.2, y: 3.3, z: 0 }, true)
  }
  function pick(ray: T.Ray) {
    const hit = world.castRay(
      new R.Ray(ray.origin, ray.direction),
      80,
      true,
      R.QueryFilterFlags.EXCLUDE_SENSORS,
    )
    const b = bodies.find((item) => item.collider.handle === hit?.collider.handle)
    if (b) {
      b.body.applyImpulse({ x: 0.3, y: 2, z: 0 }, true)
      return true
    }
    return false
  }
  return {
    update,
    reset,
    pick,
    push,
    ball: ball.object,
    get hits() {
      return hits
    },
    get collected() {
      return collected
    },
  }
}
