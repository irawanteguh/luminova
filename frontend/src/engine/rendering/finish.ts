import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
export const mappings = {
  Netral: T.NeutralToneMapping,
  ACES: T.ACESFilmicToneMapping,
  Asli: T.NoToneMapping,
}
export function finish(renderer: T.WebGLRenderer, post: boolean) {
  const target = post
    ? new T.WebGLRenderTarget(1, 1, {
        samples: renderer.getContext().getContextAttributes()?.antialias ? 4 : 0,
      })
    : null
  const material = target
    ? new T.ShaderMaterial({
        uniforms: { frame: { value: target.texture } },
        depthTest: false,
        depthWrite: false,
        vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
        fragmentShader: `uniform sampler2D frame;varying vec2 st;
 void main(){
 vec4 c=texture2D(frame,st);
 c.rgb*=vec3(1.035,1.,1.04)*(1.-.24*dot(st-.5,st-.5));
 gl_FragColor=c;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
      })
    : null
  const quad = material ? new FullScreenQuad(material) : null
  const oldReset = renderer.info.autoReset
  renderer.info.autoReset = false
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.outputColorSpace = T.SRGBColorSpace
  return {
    render(scene: T.Scene, camera: T.Camera, tone: keyof typeof mappings, shadow: number) {
      renderer.info.reset()
      renderer.shadowMap.enabled = shadow > 0
      renderer.toneMapping = mappings[tone]
      if (quad && target) {
        target.setSize(renderer.domElement.width, renderer.domElement.height)
        renderer.setRenderTarget(target)
        try {
          renderer.render(scene, camera)
        } finally {
          renderer.setRenderTarget(null)
        }
        quad.render(renderer)
      } else renderer.render(scene, camera)
    },
    dispose() {
      target?.dispose()
      quad?.dispose()
      material?.dispose()
      renderer.info.autoReset = oldReset
    },
  }
}
