import { Color, DoubleSide, ShaderMaterial, Uniform } from 'three'
import { surface, type Surface } from '../materials/library'
import type { Resources } from '../scene/resources'

export const spells = [
  'Air',
  'Air terjun',
  'Angin',
  'Rumput',
  'Daun',
  'Awan',
  'Portal',
  'Kristal',
  'Denyut',
  'Larut',
  'Gradasi',
  'Hologram',
  'Cahaya tepi',
] as const
export type Spell = (typeof spells)[number]
const fallback: Record<Spell, Surface> = {
  Air: 'Air',
  'Air terjun': 'Air',
  Angin: 'Daun',
  Rumput: 'Rumput',
  Daun: 'Daun',
  Awan: 'Awan',
  Portal: 'Portal',
  Kristal: 'Kristal',
  Denyut: 'Sihir',
  Larut: 'Emas',
  Gradasi: 'Plastik lembut',
  Hologram: 'Kaca',
  'Cahaya tepi': 'Permata',
}
// t in simulated seconds, power in [0,2], detail 0/1/2, base in linear RGB.
const common = `
 uniform float t,power,detail;
 uniform vec3 base;
 varying vec2 st;
 varying vec3 norm,eyeDir;
 varying vec3 tint;
`
const vertexShader =
  common +
  `
 void main(){
 st=uv;vec3 p=position; tint=base;
 #ifdef USE_INSTANCING_COLOR
 tint*=instanceColor;
 #endif
 #if KIND >= 2 && KIND <= 5
 float offset=0.;
 #ifdef USE_INSTANCING
 offset=instanceMatrix[3].x*1.7+instanceMatrix[3].z;
 #endif
 p.x+=power*(sin(t*1.65+offset+p.y)+.35*sin(t*2.7+offset))*(.5+.5*p.y)*.11;
 #endif
 vec4 point=vec4(p,1.);
 mat3 n=normalMatrix;
 #ifdef USE_INSTANCING
 point=instanceMatrix*point;n*=mat3(instanceMatrix);
 #endif
 vec4 mv=modelViewMatrix*point;
 norm=normalize(n*normal);eyeDir=-mv.xyz;
 gl_Position=projectionMatrix*mv;
 }
`
const fragmentShader =
  common +
  `
 float wave(float v){return .5+.5*sin(v);}
 void main(){
 vec3 n=normalize(norm);
 float rim=pow(1.-abs(dot(n,normalize(eyeDir))),2.);
 float sun=.56+.44*max(0.,dot(n,normalize(vec3(-.6,1.,.6))));
 vec3 c=tint*sun;
 float a=t*power;
 #if KIND==0 || KIND==1
 vec2 q=st;
 float flow=sin(q.y*18.-a*2.+sin(q.x*15.));
 float thread=wave(q.x*37.+.65*flow);
 float band=wave(q.y*70.-a*5.+2.*sin(q.x*19.));
 float sparkle=detail>.5?smoothstep(.91,1.,thread*band):0.;
 c=mix(vec3(.018,.36,.88),vec3(.09,.94,.96),.43+.25*flow+.2*thread);
 #if KIND==1
 c+=.28*pow(thread,4.)+.28*smoothstep(.78,1.,q.y);
 #endif
 c+=sparkle*.6+.43*smoothstep(.42,.5,abs(q.x-.5));
 #elif KIND==6
 vec2 p=st*2.-1.;
 float r=length(p);float phi=atan(p.y,p.x)+r*4.-a*.48;
 float vortex=wave(4.*phi+1.2*sin(7.*r-a)+.45*sin(phi*7.+a));
 c=mix(vec3(.095,.012,.52),vec3(.68,.12,1.),vortex*.84+sin(r*14.-a)*.12);
 c+=vec3(.18,.65,1.)*(pow(r,4.)+smoothstep(.74,1.,vortex)*.28);
 c+=vec3(.72,.35,.85)*pow(1.-r,3.);
 if(detail>.5)c+=.28*pow(wave(8.*phi+4.*sin(r*8.-a)),16.);
 #elif KIND==7
 c=mix(vec3(.11,.15,.82),tint,sun*.74+.25*sin(eyeDir.y*4.+a));
 c+=rim*.64+(.14+.12*sin(a*2.))*power;
 #elif KIND==8
 c+=power*wave(st.y*11.-a*3.)*.5+rim*.27;
 #elif KIND==9
 float edge=st.y+.07*sin(32.*st.x+st.y*10.)-.94*wave(a*1.5);
 if(edge<0.)discard;
 c+=1.-smoothstep(.0,.075,edge);
 #elif KIND==10
 c=mix(vec3(.25,.08,.8),tint,st.y)*sun;
 #elif KIND==11
 c=.5+.4*cos(vec3(2.,4.,6.)+a+rim*5.+st.y*3.)+.12*wave(100.*st.y-a);
 #elif KIND==12
 c+=rim*vec3(.9,.62,1.)*power;
 #else
 c+=rim*.12;
 #endif
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }
`
export function shaders(scope: Resources, detail: number, safe: boolean) {
  const time = new Uniform(0),
    strength = new Uniform(1)
  return {
    update(t: number, intensity: number) {
      time.value = t
      strength.value = intensity
    },
    create(kind: Spell, color: string) {
      if (safe) return scope.keep(surface(fallback[kind], color))
      return scope.keep(
        new ShaderMaterial({
          name: kind,
          defines: { KIND: spells.indexOf(kind) },
          side: DoubleSide,
          uniforms: {
            t: time,
            power: strength,
            base: new Uniform(new Color(color)),
            detail: new Uniform(detail),
          },
          vertexShader,
          fragmentShader,
        }),
      )
    },
  }
}
export type Shaders = ReturnType<typeof shaders>
