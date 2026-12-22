import { Scene, WebGLRenderer } from 'three'
import { cast, stage } from '../src/features/landing/stage'
import { atlasLandmark } from '../src/features/adventure/atlasLandmark'
import { catalog } from '../src/features/adventure/catalog'

// Use the same stage, palette and meshes as the interactive map. No profile is loaded.
export async function renderWorlds(ids: string[] = []) {
  const signal = new AbortController().signal
  const garden = await stage('Tinggi', await cast(signal), signal, true)
  const renderer = new WebGLRenderer({ alpha: true, antialias: true })
  const scene = new Scene()
  scene.add(garden.scope.root)
  renderer.setSize(480, 480)
  try {
    const { camera } = garden.update('gate', 2, 0, true, 1, 1, 0, 0)
    camera.position.set(0.62, 4.55, 12.95)
    camera.lookAt(0, 0.47, 0)
    return [...catalog.groups, ...catalog.worlds]
      .filter(({ id }) => !ids.length || ids.includes(id))
      .map(({ id, poster }) => {
        const model = atlasLandmark(id, false)
        model.place(garden.island, garden.palette)
        try {
          model.animate(0)
          renderer.render(scene, camera)
          return { poster, uri: renderer.domElement.toDataURL('image/webp', 0.92) }
        } finally {
          model.dispose()
        }
      })
  } finally {
    garden.scope.dispose()
    renderer.dispose()
  }
}
