import * as THREE from 'three'
import { GPUComputationRenderer } from 'three/addons/misc/GPUComputationRenderer.js'

export function createParticleMotion(renderer, shapes, seeds) {
  const size = Math.sqrt(seeds.length)
  const compute = new GPUComputationRenderer(size, size, renderer)
  const textures = shapes.map((shape) => {
    const texture = compute.createTexture()
    for (let i = 0; i < seeds.length; i++) {
      texture.image.data.set(shape.subarray(i * 3, i * 3 + 3), i * 4)
      texture.image.data[i * 4 + 3] = seeds[i]
    }
    return texture
  })
  const velocityTexture = compute.createTexture()
  const uniforms = {
    targetA: { value: textures[0] },
    targetB: { value: textures[0] },
    blend: { value: 0 },
    time: { value: 0 },
    delta: { value: 1 / 60 },
    paused: { value: false },
    pointer: { value: new THREE.Vector3(1000, 1000, 1000) },
  }
  const targetShader = `
    uniform sampler2D targetA, targetB;
    uniform float blend, time, delta;
    uniform bool paused;
    vec3 target(vec2 uv) {
      return mix(texture2D(targetA,uv).xyz,texture2D(targetB,uv).xyz,blend);
    }
  `
  const position = compute.addVariable('texturePosition', `${targetShader}
    void main() {
      vec2 uv = gl_FragCoord.xy / resolution.xy;
      vec4 p = texture2D(texturePosition,uv);
      vec3 v = texture2D(textureVelocity,uv).xyz;
      gl_FragColor = vec4(paused ? target(uv) : p.xyz + v * delta,p.w);
    }
  `, textures[0].clone())
  const velocity = compute.addVariable('textureVelocity', `${targetShader}
    uniform vec3 pointer;
    void main() {
      vec2 uv = gl_FragCoord.xy / resolution.xy;
      vec4 p = texture2D(texturePosition,uv);
      vec3 v = texture2D(textureVelocity,uv).xyz;
      float phase = p.w * 6.2831853;
      vec3 q = p.xyz * .9;
      vec3 flow = vec3(
        cos(q.y + time*.5 + phase) - sin(q.z - time*.3),
        cos(q.z - time*.3) - sin(q.x + time*.4 + phase),
        cos(q.x + time*.4 + phase) - sin(q.y + time*.5 + phase)
      );
      float looseness = mix(.18,1.1,pow(p.w,12.));
      vec3 force = (target(uv) - p.xyz) * 42. + flow * 16. * looseness;
      vec3 away = p.xyz - pointer;
      float distance = length(away);
      force += normalize(away + vec3(.0001)) * exp(-distance*distance / 2.) * 38.;
      v = (v + force * delta) * exp(-10. * delta);
      gl_FragColor = vec4(paused ? vec3(0.) : v,1.);
    }
  `, velocityTexture)
  for (const variable of [position, velocity]) {
    compute.setVariableDependencies(variable, [position, velocity])
    Object.assign(variable.material.uniforms, uniforms)
  }
  const error = compute.init()
  if (error) {
    compute.dispose()
    textures.forEach((texture) => texture.dispose())
    throw new Error(`Particle simulation: ${error}`)
  }
  let accumulated = 0
  return {
    update(delta, time, progress, motion, pointer) {
      const shape = Math.min(4, Math.max(0, progress * 4))
      const index = Math.min(3, Math.floor(shape))
      uniforms.targetA.value = textures[index]
      uniforms.targetB.value = textures[index + 1]
      uniforms.blend.value = shape - index
      uniforms.time.value = time
      uniforms.paused.value = !motion
      uniforms.pointer.value.copy(pointer)
      accumulated = Math.min(accumulated + delta, 1 / 20)
      if (!motion) {
        compute.compute()
        accumulated = 0
      } else {
        while (accumulated >= 1 / 60) {
          compute.compute()
          accumulated -= 1 / 60
        }
      }
      return compute.getCurrentRenderTarget(position).texture
    },
    dispose() {
      compute.dispose()
      textures.forEach((texture) => texture.dispose())
    },
  }
}
