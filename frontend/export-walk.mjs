// Export just Lumi's authored walk cycle for RoboRules, independent of the landing bundle.
import { readFile, writeFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
const source = await readFile(
  new URL('../asset-pipeline/exports/lumi/motion.glb', import.meta.url),
)
const rig = await new GLTFLoader().parseAsync(
  source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength),
  '',
)
const walk = rig.animations.find((clip) => clip.name === 'Walk').toJSON()
delete walk.uuid
await writeFile(
  new URL('./src/features/adventure/lumi-walk.clip', import.meta.url),
  JSON.stringify(walk, (_, value) => (typeof value === 'number' ? +value.toFixed(6) : value)) +
    '\n',
)
