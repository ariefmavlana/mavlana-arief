import * as THREE from 'three'
import { createParticleMotion } from './particleMotion'
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js'

export async function createSculpture(gltf, quality, renderer) {
  const model = await gltf.loadAsync('/experience/e.glb')
  model.scene.updateMatrixWorld(true)
  let source
  model.scene.traverse((object) => {
    if (object.isMesh && !source) source = object
  })
  const letter = source.geometry.clone().applyMatrix4(source.matrixWorld)
  letter.center().computeBoundingBox()
  const size = new THREE.Vector3()
  letter.boundingBox.getSize(size)
  letter.scale(
    11 / Math.max(size.x, size.y, size.z),
    11 / Math.max(size.x, size.y, size.z),
    16.5 / Math.max(size.x, size.y, size.z),
  )
  const cube = new THREE.BoxGeometry(6, 6, 6)
  const sphere = new THREE.SphereGeometry(6, 32, 24)
  const torus = new THREE.TorusGeometry(4.5, 1.5, 20, 64)
  const samplers = [letter, cube, sphere, torus].map((geometry) =>
    new MeshSurfaceSampler(new THREE.Mesh(geometry)).build(),
  )
  let randomState = 7419
  const random = () => {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0
    return randomState / 4294967296
  }
  samplers.forEach((sampler) => sampler.setRandomGenerator(random))
  const count = quality === 'high' ? 78400 : 48400
  const arrays = Array.from({ length: 5 }, () => new Float32Array(count * 3))
  const seeds = new Float32Array(count)
  const colors = new Float32Array(count * 3)
  const palette = ['#9047ff', '#8844ee', '#cc66ff', '#6622cc', '#e7f5f5'].map(
    (value) => new THREE.Color(value),
  )
  const color = new THREE.Color()
  const point = new THREE.Vector3()
  const normal = new THREE.Vector3()
  const heartRotation = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    THREE.MathUtils.degToRad(-75),
  )
  for (let i = 0; i < count; i++) {
    for (let shape = 0; shape < 4; shape++) {
      samplers[shape].sample(point, normal)
      if (shape === 1) point.addScaledVector(normal, (random() - 0.5) * 0.3)
      if (shape === 2) point.multiplyScalar(Math.cbrt(random()))
      if (shape === 3) {
        const around = random() * Math.PI * 2
        const tube = random() * Math.PI * 2
        const radius = 1.5 * Math.cbrt(random())
        point.set(
          (4.5 + radius * Math.cos(tube)) * Math.cos(around),
          (4.5 + radius * Math.cos(tube)) * Math.sin(around),
          radius * Math.sin(tube),
        )
      }
      point.toArray(arrays[shape === 3 ? 4 : shape], i * 3)
    }
    const angle = random() * Math.PI * 2
    const jitter = Math.cbrt(random()) * 0.6
    point.set(
      16 * Math.sin(angle) ** 3 * 0.245 + (random() - 0.5) * jitter * 1.5,
      (13 * Math.cos(angle) -
        5 * Math.cos(2 * angle) -
        2 * Math.cos(3 * angle) -
        Math.cos(4 * angle)) *
        0.245 +
        (random() - 0.5) * jitter * 1.5,
      (random() - 0.5) * 4.9 + (random() - 0.5) * jitter,
    )
    point.applyQuaternion(heartRotation).toArray(arrays[3], i * 3)
    seeds[i] = random()
    if (random() < 0.11)
      color.copy(palette[4]).lerp(palette[0], random() * 0.4)
    else {
      const band = random()
      if (band < 0.3)
        color
          .copy(palette[0])
          .lerp(palette[2], Math.sin((i / count) * Math.PI * 4) * 0.3 + 0.5)
      else if (band < 0.6)
        color
          .copy(palette[0])
          .lerp(palette[1], Math.sin((i / count) * Math.PI * 3) * 0.4 + 0.5)
      else
        color
          .copy(palette[1])
          .lerp(palette[3], Math.sin((i / count) * Math.PI * 5) * 0.3 + 0.4)
    }
    color.toArray(colors, i * 3)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(arrays[0], 3))
  const particleUV = new Float32Array(count * 2)
  const textureSize = Math.sqrt(count)
  for (let i = 0; i < count; i++) {
    particleUV[i * 2] = ((i % textureSize) + 0.5) / textureSize
    particleUV[i * 2 + 1] = (Math.floor(i / textureSize) + 0.5) / textureSize
  }
  geometry.setAttribute('particleUV', new THREE.BufferAttribute(particleUV, 2))
  const simulation = createParticleMotion(renderer, arrays, seeds)
  geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const material = new THREE.ShaderMaterial({
    uniforms: {
      positions: { value: null },
      time: { value: 0 },
      lightDirView: { value: new THREE.Vector3() },
      halfDirView: { value: new THREE.Vector3() },
      centerColor: { value: new THREE.Color(14006783) },
      tintColor: { value: new THREE.Color(15915519) },
      rimCool: { value: new THREE.Color(6740479) },
      rimWarm: { value: new THREE.Color(15892735) },
      specColor: { value: new THREE.Color(12556799) },
      pixelRatio: { value: 1 },
    },
    vertexShader: `
      attribute vec2 particleUV;
      uniform sampler2D positions;
      attribute float seed; attribute vec3 color;
      uniform float pixelRatio;
      varying float shade; varying float energy; varying vec3 vColor;
      void main() {
        vec3 p = texture2D(positions,particleUV).xyz;
        vec4 view = modelViewMatrix * vec4(p,1.);
        gl_Position = projectionMatrix * view;
        gl_PointSize = clamp((.42 + .18 * pow(seed,4.)) * pixelRatio * 350. / -view.z, 1., 32.);
        shade = seed;
        vec3 center = (modelViewMatrix * vec4(0.,0.,0.,1.)).xyz;
        energy = pow(1.-smoothstep(0.,7.,length(view.xy-center.xy)),2.);
        vColor = color;
      }`,
    fragmentShader: `
      varying float shade; varying float energy; varying vec3 vColor;
      uniform float time;
      uniform vec3 lightDirView, halfDirView, centerColor, tintColor, rimCool, rimWarm, specColor;
      void main() {
        vec2 uv = gl_PointCoord - .5;
        float d = length(uv);
        if (d > .5) discard;
        vec3 normal = vec3(uv.x,-uv.y,sqrt(max(0.,.25-d*d))) * 2.;
        float diffuse = max(dot(normal,lightDirView),0.);
        float rim = 1. - max(normal.z,0.);
        vec3 color = vColor * (diffuse * .4 + .6) * (smoothstep(-.3,.4,normal.y) * .25 + .75) * 1.2;
        color += vColor * pow(1.-diffuse,2.) * .18;
        color += mix(rimWarm,rimCool,rim*rim) * pow(rim,3.) * .4;
        color += specColor * pow(max(dot(normal,halfDirView),0.),24.) * .25;
        color += centerColor * energy * .85;
        color *= (1. + .05 * sin(time * 1.5 + shade * 6.28318)) * tintColor * 1.3 * (1. + energy * .3);
        float alpha = 1.-smoothstep(.5-fwidth(d),.5,d);
        if (alpha < .2) discard;
        gl_FragColor=vec4(color,alpha);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: true,
    blending: THREE.NormalBlending,
  })
  const points = new THREE.Points(geometry, material)
  points.userData.simulation = simulation
  points.position.set(0, 4.5, -7)
  points.frustumCulled = false
  for (const item of [letter, cube, sphere, torus]) item.dispose()
  model.scene.traverse((object) => {
    if (object.isMesh) {
      object.geometry.dispose()
      object.material.dispose()
    }
  })
  return points
}
