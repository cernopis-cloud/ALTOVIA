import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { vehicles, type Shot, type Vehicle } from './data/vehicles'

const v3 = (p: number[]) => new T.Vector3(...p)
const clamp = (x: number) => Math.min(1, Math.max(0, x))

// Lat-long light stage. Narrow strip boxes trace the shoulders and roofline.
function lightStage() {
  const w = 1024,
    h = w / 2
  const pixels = new Uint16Array(w * h * 4)
  const half = T.DataUtils.toHalfFloat
  const panels = [
    // bearing, elevation, half width/height, softness, luminance
    [0, 47, 40, 4, 1, 3],
    [0, 55, 45, 1, 0.6, 5],
    [89, 39, 43, 4, 1, 5],
    [92, 48, 34, 1.4, 0.4, 6],
    [-90, 35, 40, 3, 1, 4],
    [176, 31, 52, 4, 0.7, 9],
    [-66, 12, 9, 8, 2, 5],
    [108, 12, 6, 11, 1, 7],
    [-153, 7, 12, 9, 0.8, 6],
    [28, 8, 13, 9, 0.8, 1.4],
    [145, 62, 40, 7, 6, 3],
    [-18, 83, 52, 6, 2, 5],
  ]
  for (let j = 0; j < h; j++) {
    const lat = (j / h - 0.5) * 180
    for (let i = 0; i < w; i++) {
      const lon = (i / w) * 360 - 180
      let light = lat < 0 ? 0.045 + 0.46 * clamp((-lat - 5) / 17) : 0.065 + 0.38 * clamp(lat / 48)
      for (const [x, y, width, height, feather, intensity] of panels) {
        const d = Math.abs(lon - x)
        const insideX = clamp((width - Math.min(d, 360 - d)) / feather)
        light += intensity * insideX * clamp((height - Math.abs(lat - y)) / feather)
      }
      const k = (j * w + i) * 4
      pixels[k] = pixels[k + 1] = half(light)
      pixels[k + 2] = half(light * (lat > 0 ? 1.035 : 0.95))
      pixels[k + 3] = 15360
    }
  }
  const hdri = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.HalfFloatType)
  hdri.mapping = T.EquirectangularReflectionMapping
  hdri.needsUpdate = true
  return hdri
}

// A layered footprint stays attached to the tyres as the camera travels.
function contact(id: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 768
  const c = canvas.getContext('2d')!
  c.translate(384, 384)
  c.scale(96, 96)
  function shadow(x: number, z: number, w: number, d: number, blur: number, alpha: number) {
    c.filter = 'blur(' + blur * 96 + 'px)'
    c.globalAlpha = alpha
    c.fillStyle = '#030303'
    c.beginPath()
    c.roundRect(x - w / 2, z - d / 2, w, d, Math.min(w, d) * 0.38)
    c.fill()
  }
  shadow(0.05, 0.02, 2.5, 5, 0.37, 0.39)
  shadow(0, 0, 1.86, 4.25, 0.14, 0.65)
  shadow(0, 0.02, 1.79, 4.15, 0.06, 0.94)
  const [offset, front, rear] = (
    {
      '296': [0.86, 1.16, -1.49],
      mc20: [0.82, 1.25, -1.44],
      p1: [0.84, 1.22, -1.48],
      svj: [0.82, 1.17, -1.38],
      gt2: [0.81, 1.24, -1.25],
    } as Record<string, number[]>
  )[id]
  for (const x of [-offset, offset]) {
    for (const z of [front, rear]) {
      shadow(x, z, 0.49, 0.53, 0.04, 1)
      shadow(x, z, 0.34, 0.28, 0.009, 1)
    }
  }
  const map = new T.CanvasTexture(canvas)
  const plane = new T.Mesh(
    new T.PlaneGeometry(8, 8),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  )
  plane.rotation.x = -Math.PI / 2
  plane.position.y = 0.008
  plane.renderOrder = -1
  return plane
}

function finishCar(root: T.Group, car: Vehicle, stills: boolean) {
  const box = new T.Box3().setFromObject(root, true)
  const size = box.getSize(new T.Vector3())
  if (!(size.z > size.x && size.x > size.y && size.y > 0)) throw new Error('Invalid vehicle bounds')
  const center = box.getCenter(new T.Vector3())
  const group = new T.Group()
  group.scale.setScalar(4.65 / size.z)
  root.position.sub(center.setY(box.min.y))
  group.add(root)
  const nodes = new Set<string>()
  root.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return
    nodes.add(obj.name)
    if (stills) return
    const m: T.MeshPhysicalMaterial = obj.material
    const name = m.name
    if (/Paint_Material|RED_PAINT|phong4|^Carpaint$/.test(name)) {
      const paint = new T.MeshPhysicalMaterial()
      T.MeshStandardMaterial.prototype.copy.call(paint, m)
      paint.metalness = car.id === 'mc20' || car.id === 'p1' ? 0.61 : 0.37
      paint.roughness = 0.25
      paint.clearcoat = 0.51
      paint.clearcoatRoughness = 0.09
      paint.envMapIntensity = 0.59
      obj.material = paint
    } else if (/Window|GLASS|glass|Clear_Glass/.test(name)) {
      if ('transmission' in m) m.transmission = 0
      m.vertexColors = false
      if (/Window|^glass$/.test(name)) {
        m.color.set('#20262c')
        m.metalness = 0.25
        m.opacity = name.includes('Inside') ? 0.33 : 0.77
        m.roughness = 0.095
        m.envMapIntensity = 0.83
      } else {
        m.opacity = 0.46
        m.roughness = 0.1
      }
      m.transparent = true
      m.depthWrite = false
      m.side = T.DoubleSide
      obj.renderOrder = 2
    } else if (/Interior|INT_|Seat/.test(name)) {
      m.envMapIntensity = 0.42
    } else if (/Wheel|^material$|Tyre/.test(name)) {
      if (car.id === '296') m.color.set('#898a8d')
      m.roughness = 0.345
      m.metalness = 0.57
    }
  })
  for (const part of car.parts) if (!nodes.has(part.mesh)) throw new Error('Missing mesh ' + part.mesh)
  const rig = new T.Group()
  rig.add(group)
  if (!stills) rig.add(contact(car.id))
  return rig
}

function dispose(rig: T.Group) {
  const textures = new Set<T.Texture>()
  rig.traverse((child) => {
    if (!(child instanceof T.Mesh)) return
    child.geometry.dispose()
    for (const item of Object.values(child.material)) if (item instanceof T.Texture) textures.add(item)
    child.material.dispose()
  })
  textures.forEach((t) => {
    t.dispose()
    t.image?.close?.()
  })
}

// Interpolate around the car, never through it, including when a transition is interrupted.
export function interpolate(a: Shot, b: Shot, t: number): Shot {
  const ta = v3(a.target),
    tb = v3(b.target)
  const s = new T.Spherical().setFromVector3(v3(a.position).sub(ta))
  const e = new T.Spherical().setFromVector3(v3(b.position).sub(tb))
  const delta = Math.atan2(Math.sin(e.theta - s.theta), Math.cos(e.theta - s.theta))
  const target = ta.lerp(tb, t)
  const arc = Math.sin(t * Math.PI) * Math.abs(delta) * 0.85
  const position = new T.Vector3()
    .setFromSphericalCoords(
      T.MathUtils.lerp(s.radius, e.radius, t) + arc,
      T.MathUtils.lerp(s.phi, e.phi, t) - arc * 0.055,
      s.theta + delta * t,
    )
    .add(target)
  return { position: position.toArray(), target: target.toArray(), fov: T.MathUtils.lerp(a.fov, b.fov, t) }
}

export function createStudio(onLoss: () => void) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  const gl = renderer.getContext()
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const software =
    !!debug &&
    /swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  canvas.addEventListener('webglcontextlost', onLoss)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.04
  renderer.setClearColor(0, 0)
  renderer.autoClear = false
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(18, 2, 0.05, 60)
  if (!software) scene.environment = lightStage()
  scene.environmentIntensity = 0.72
  const key = new T.DirectionalLight('#fffafa', 1.18)
  key.position.set(3, 5, 4)
  const side = new T.DirectionalLight()
  side.position.set(-4, 2, -3)
  scene.add(key, side)
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const cache = new Map<number, Promise<T.Group>>()
  function get(index: number) {
    const c = vehicles[index]
    if (!cache.has(index)) {
      const promise = loader.loadAsync(c.glbPath!).then((gltf) => finishCar(gltf.scene, c, software))
      cache.set(index, promise)
    }
    return cache.get(index)!
  }
  function trim(index: number) {
    for (const [i, entry] of cache)
      if (Math.abs(index - i) > 1) {
        cache.delete(i)
        entry.then(dispose, () => {})
      }
  }
  let rig: T.Group, car: Vehicle
  const mirror = new T.WebGLRenderTarget(640, 320, {
    type: gl.getExtension('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
  })
  const reflection = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: { floorMap: { value: mirror.texture }, strength: { value: 0 } },
      vertexShader: `varying vec2 vUv;
    void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
      fragmentShader: `varying vec2 vUv; uniform sampler2D floorMap; uniform float strength;
    void main(){
      vec4 c=vec4(0.);
      float spread=.0015+.011*(1.-smoothstep(.05,.4,vUv.y));
      for(int i=-4;i<=4;i++) {
        float x=float(i);
        c+=texture2D(floorMap,vUv+vec2(sin(x*9.)*.65,x)*spread)*(5.-abs(x))*.04;
      }
      gl_FragColor=vec4(c.rgb/max(.001,c.a),c.a*strength*smoothstep(.04,.31,vUv.y));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    }),
  )
  reflection.frustumCulled = false

  function activate(i: number, model: T.Group, container: HTMLElement) {
    if (rig) scene.remove(rig)
    rig = model
    car = vehicles[i]
    scene.add(rig)
    side.color.set(car.studio.side)
    side.intensity = car.studio.intensity
    container.append(canvas)
    trim(i)
  }
  function render(shot: Shot, overview: number, width: number, moving = false) {
    if (!rig) return
    // Keep the GPU buffer fixed while CSS scales the frame through the dolly.
    const size = moving
      ? Math.min(1360, innerWidth * devicePixelRatio * 1.35)
      : Math.min(2680, width * Math.max(devicePixelRatio, 1.45))
    const pixels = 2 * Math.ceil(size / 2)
    if (canvas.width !== pixels) renderer.setSize(pixels, pixels / 2, false)
    camera.position.fromArray(shot.position)
    camera.lookAt(v3(shot.target))
    camera.fov = shot.fov
    camera.updateProjectionMatrix()
    if (overview > 0.001 && renderer.capabilities.isWebGL2) {
      if (!moving) {
        rig.scale.y = -1
        rig.children[1].visible = false
        renderer.setRenderTarget(mirror)
        renderer.setClearColor(0, 0)
        renderer.clear()
        renderer.render(scene, camera)
        renderer.setRenderTarget(null)
        rig.scale.y = 1
        rig.children[1].visible = true
      }
      reflection.material.uniforms.strength.value = car.studio.reflection * overview
      renderer.clear()
      renderer.render(reflection, camera)
    } else renderer.clear()
    renderer.render(scene, camera)
  }
  return { get, activate, render, canvas, software, interpolate, trim }
}
