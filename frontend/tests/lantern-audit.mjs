// Local inspection of the actual public rig, matching the in-game palette and clips.
import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  await page.goto('http://127.0.0.1:5173/dev/adventure')
  const { png, stats } = await page.evaluate(async () => {
    const { AssetShelf, loadPart } = await import('/src/engine/character/assets.ts')
    const { assemble } = await import('/src/engine/character/actor.ts')
    const { cast, motions, folder } = await import('/src/features/landing/stage.ts')
    const { starter } = await import('/src/features/avatar/catalog.ts')
    const three = performance
      .getEntriesByType('resource')
      .find((r) => r.name.includes('/three.js?'))
    if (!three) throw Error('Three is not ready')
    const T = await import(three.name)
    const renderer = new T.WebGLRenderer({ antialias: true })
    renderer.setSize(196, 215)
    const scene = new T.Scene()
    scene.background = new T.Color('#e8e5fb')
    const camera = new T.PerspectiveCamera(32, 196 / 215, 0.1, 50)
    camera.position.set(0, 1.1, 4.95)
    camera.lookAt(0, 1, 0)
    scene.add(new T.HemisphereLight(0xffffff, 0xffefee, 2))
    const sun = new T.DirectionalLight(0xfff7df, 2)
    sun.position.set(3, 4, 4)
    scene.add(sun)
    const sheet = document.createElement('canvas')
    sheet.width = 980
    sheet.height = 940
    const ctx = sheet.getContext('2d')
    const shelf = new AssetShelf((detail, signal) => loadPart(detail, signal, folder))
    const signal = new AbortController().signal
    const book = await cast(signal)
    const actor = await assemble(shelf, book, starter, 'Sedang', signal, motions)
    scene.add(actor.root)
    const stats = { bones: actor.skeleton.bones.length, weights: 0, invalid: 0 }
    actor.root.traverse((mesh) => {
      if (!mesh.isSkinnedMesh) return
      const { skinWeight: w, normal: n } = mesh.geometry.attributes
      for (let i = 0; i < w.count; i++) {
        stats.weights++
        if (
          Math.abs(w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i) - 1) > 0.002 ||
          !Number.isFinite(n.getX(i) + n.getY(i) + n.getZ(i))
        )
          stats.invalid++
      }
    })
    for (const [i, clip] of ['Idle', 'Wave', 'Thinking', 'Cheer'].entries()) {
      for (const [j, angle] of [0, 0, 0, Math.PI / 2, Math.PI].entries()) {
        actor.root.rotation.y = angle
        const fraction = [0, 0.5, 0.99, 0.5, 0.5][j]
        actor.animation.animator.pose(clip, fraction)
        actor.frame(
          0,
          0,
          starter,
          {
            expression: clip === 'Cheer' ? 'Merayakan' : 'Senang',
            intensity: 0.72,
            viseme: 'Diam',
            gaze: 'Kamera',
            blink: false,
          },
          true,
          0.24,
          0,
          0,
          false,
        )
        renderer.render(scene, camera)
        ctx.drawImage(renderer.domElement, j * 196, i * 235)
        ctx.fillStyle = '#fff'
        ctx.fillRect(j * 196, i * 235 + 215, 196, 20)
        ctx.fillStyle = '#221947'
        ctx.font = '14px sans-serif'
        ctx.fillText(
          clip +
            ' ' +
            Math.round(fraction * 100) +
            '% ' +
            Math.round((angle * 180) / Math.PI) +
            '°',
          j * 196 + 6,
          i * 235 + 230,
        )
      }
    }
    actor.dispose()
    renderer.dispose()
    return { png: sheet.toDataURL(), stats }
  })
  console.log(stats)
  await writeFile('../.local/phase10/poses.png', Buffer.from(png.split(',')[1], 'base64'))
} finally {
  await browser.close()
}
