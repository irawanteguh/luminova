// Capture the runtime models independently, with one renderer and the public stage materials.
import { chromium } from 'playwright'
import { writeFile, mkdir } from 'node:fs/promises'
import catalog from '../../config/adventure.json' with { type: 'json' }
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  await page.goto('http://127.0.0.1:5173/dev/adventure')
  await page.locator('.aw-canvas canvas[data-avatar]').waitFor()
  const png = await page.evaluate(async (worlds) => {
    const { worldScene } = await import('/src/features/adventure/worldScene.ts')
    const url = performance
      .getEntriesByType('resource')
      .find((e) => e.name.includes('/three.js?')).name
    const T = await import(url)
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(35, 1, 0.1, 50)
    const renderer = new T.WebGLRenderer({ antialias: true })
    renderer.setSize(164, 164)
    scene.background = new T.Color('#edf2ff')
    scene.add(new T.HemisphereLight(0xffffff, 0xffefee, 2))
    const sun = new T.DirectionalLight(0xfff7df, 2)
    sun.position.set(3, 4, 4)
    scene.add(sun)
    const sheet = document.createElement('canvas')
    sheet.width = 984
    sheet.height = 940
    const ctx = sheet.getContext('2d')
    const cues = [
      Array(7).fill('apple'),
      ['A'],
      ['circle', 'triangle', 'square'],
      [6, 7, 4, 5],
      ['triangle', 'square', 'circle', 'triangle', 'square', 'circle', 'triangle', 'square'],
    ]
    for (const [index, world] of worlds.entries()) {
      const item = worldScene(world.id, cues[index], false)
      scene.add(item.root)
      for (const [j, angle] of [0, 90, 180, 0, 0, 0].entries()) {
        const model = item.root.children[0]
        camera.position.set(0, 0, 2.55)
        camera.updateMatrixWorld()
        if (j < 3) model.rotation.set(0, (angle * Math.PI) / 180, 0)
        else {
          camera.position.set(0, 0, 0)
          camera.updateMatrixWorld()
          item.update(camera, { result: 'correct' }, (j - 3) * 0.3125, true)
          item.root.position.x = -model.position.x * item.root.scale.x
        }
        renderer.render(scene, camera)
        ctx.drawImage(renderer.domElement, j * 164, index * 188)
        ctx.fillStyle = '#fff'
        ctx.fillRect(j * 164, index * 188 + 164, 164, 24)
        ctx.fillStyle = '#28204e'
        ctx.font = '12px sans-serif'
        ctx.fillText(
          world.title + ' · ' + (j < 3 ? angle + '°' : (j - 3) * 50 + '%'),
          j * 164 + 4,
          index * 188 + 180,
        )
      }
      item.dispose()
    }
    renderer.dispose()
    return sheet.toDataURL()
  }, catalog.worlds.slice(1))
  await mkdir('../.local/phase11', { recursive: true })
  await writeFile('../.local/phase11/models.png', Buffer.from(png.split(',')[1], 'base64'))
} finally {
  await browser.close()
}
