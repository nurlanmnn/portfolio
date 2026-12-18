import * as T from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"

/**
 * The little campus on the homepage. Everything is built from primitives, so
 * there are no models to download. Units: each plot is 8 apart, roads at ±4.
 */

export type Spot = { x: number; z: number; height: number }
export type LabelPoint = { x: number; y: number }

export interface Town {
  setNight(night: boolean): void
  /** Glide to a building, or back to the whole town with -1. */
  focus(index: number): void
  rotate(by: number): void
  setPaused(paused: boolean): void
  setVisible(visible: boolean): void
  /** Building nearest a point in canvas pixels, or -1. */
  hit(x: number, y: number): number
  dispose(): void
}

interface Options {
  canvas: HTMLCanvasElement
  spots: Spot[]
  night: boolean
  /** Snap instead of animating. */
  still: boolean
  /** True when the intro text sits beside the town instead of above it. */
  isWide: () => boolean
  onLabels: (points: LabelPoint[], width: number, height: number) => void
}

const YAW = Math.PI / 4
const YAW_RANGE: [number, number] = [0.2, 1.38]

export function createTown(o: Options): Town {
  // The palette is tuned as plain sRGB values with simple light multipliers.
  T.ColorManagement.enabled = false
  const small = Math.min(window.innerWidth, window.innerHeight) < 600
  const renderer = new T.WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: true })
  renderer.outputColorSpace = T.LinearSRGBColorSpace
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap

  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, -60, 120)
  const sky = new T.HemisphereLight("#ffffff", "#a9c6b4", 0.64 * Math.PI)
  const sun = new T.DirectionalLight("#fff3d6", 0.62 * Math.PI)
  sun.position.set(6, 24, 15)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: -20, far: 70 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  scene.add(sky, sun)

  const { moving, animate, setNight: lightTown } = build(scene)
  mergeStatic(scene, moving)

  // ---------- camera and loop ----------

  let yaw = YAW
  let yawTo = YAW
  let night = o.night ? 1 : 0
  let nightTo = night
  let zoom = 1
  let shift = o.isWide() ? 0.165 : 0
  let active = -1
  let width = 0
  let height = 0
  let time = 0
  let last = 0
  let raf = 0
  let paused = o.still
  let visible = true
  const target = new T.Vector3(0, 2.2, 0)
  const v = new T.Vector3()
  const dayLight = new T.Color("#fff3d6")
  const moonLight = new T.Color("#7d8cff")

  const frame = (now: number) => {
    raf = 0
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
    last = now
    if (!paused) time += dt
    const ease = (rate: number) => (o.still ? 1 : 1 - Math.exp(-dt * rate))
    const wide = o.isWide()
    const spot = o.spots[active]

    v.set(spot?.x ?? 0, spot ? spot.height * 0.42 : 2.2, spot?.z ?? 0)
    const zoomTo = spot ? (wide ? 2.5 : 2.1) : 1
    const shiftTo = wide ? (spot ? -0.17 : 0.165) : 0
    let left = v.distanceTo(target) + Math.abs(zoomTo - zoom) + Math.abs(shiftTo - shift)
    left += Math.abs(yawTo - yaw) + Math.abs(nightTo - night)
    target.lerp(v, ease(4.5))
    zoom += (zoomTo - zoom) * ease(4.5)
    shift += (shiftTo - shift) * ease(4.5)
    yaw += (yawTo - yaw) * ease(9)
    night += (nightTo - night) * ease(4.5)

    // These numbers are mirrored by .town-still in app/home.css, so the
    // placeholder picture lines up with the first rendered frame.
    const aspect = width / height
    const halfH = (wide ? Math.max(14.5, 27 / aspect) : Math.max(14, 18.9 / aspect)) / zoom
    const halfW = halfH * aspect
    camera.left = -halfW - shift * 2 * halfW
    camera.right = halfW - shift * 2 * halfW
    camera.top = halfH
    camera.bottom = -halfH
    camera.position.set(target.x + Math.sin(yaw) * 30, target.y + 23, target.z + Math.cos(yaw) * 30)
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    sky.intensity = (0.64 - 0.28 * night) * Math.PI
    sun.intensity = (0.62 - 0.36 * night) * Math.PI
    sun.color.copy(dayLight).lerp(moonLight, night)
    lightTown(night)
    animate(time)
    renderer.render(scene, camera)

    o.onLabels(
      o.spots.map((s) => {
        v.set(s.x, s.height, s.z).project(camera)
        return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height }
      }),
      width,
      height
    )
    if (!paused || (!o.still && left > 0.002)) wake()
  }
  const wake = () => {
    if (!raf && visible && width) raf = requestAnimationFrame(frame)
  }

  const resize = new ResizeObserver(() => {
    width = o.canvas.clientWidth
    height = o.canvas.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    // Resizing clears the canvas, so draw now rather than flash empty.
    cancelAnimationFrame(raf)
    frame(performance.now())
  })
  resize.observe(o.canvas)

  return {
    setNight(on) {
      nightTo = on ? 1 : 0
      wake()
    },
    focus(index) {
      active = index
      wake()
    },
    rotate(by) {
      yawTo = Math.max(YAW_RANGE[0], Math.min(YAW_RANGE[1], yawTo + by))
      wake()
    },
    setPaused(on) {
      paused = on
      wake()
    },
    setVisible(on) {
      visible = on
      last = 0
      if (on) wake()
      else {
        cancelAnimationFrame(raf)
        raf = 0
      }
    },
    hit(x, y) {
      let best = -1
      let nearest = 90
      o.spots.forEach((s, i) => {
        v.set(s.x, 1.5, s.z).project(camera)
        const d = Math.hypot(((v.x + 1) / 2) * width - x, ((1 - v.y) / 2) * height - y)
        if (d < nearest) {
          nearest = d
          best = i
        }
      })
      return best
    },
    dispose() {
      cancelAnimationFrame(raf)
      visible = false
      resize.disconnect()
      const materials = new Set<T.Material>()
      scene.traverse((obj) => {
        if (!(obj instanceof T.Mesh)) return
        obj.geometry.dispose()
        materials.add(obj.material)
      })
      materials.forEach((m) => {
        if (m instanceof T.MeshLambertMaterial) m.map?.dispose()
        m.dispose()
      })
      sun.shadow.map?.dispose()
      renderer.dispose()
    },
  }
}

/** Fold everything that never moves into one mesh per material. */
function mergeStatic(scene: T.Scene, moving: Set<T.Object3D>) {
  scene.updateMatrixWorld(true)
  const byMaterial = new Map<T.Material, T.Mesh[]>()
  const visit = (obj: T.Object3D) => {
    if (moving.has(obj)) return
    if (obj instanceof T.Mesh) {
      byMaterial.set(obj.material, [...(byMaterial.get(obj.material) ?? []), obj])
    }
    obj.children.forEach(visit)
  }
  visit(scene)
  byMaterial.forEach((meshes, material) => {
    const parts = meshes.map((m) => {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
      return g.applyMatrix4(m.matrixWorld)
    })
    const merged = mergeGeometries(parts)
    parts.forEach((g) => g.dispose())
    if (!merged) return
    meshes.forEach((m) => {
      m.removeFromParent()
      m.geometry.dispose()
    })
    const mesh = new T.Mesh(merged, material)
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  })
}

function build(scene: T.Scene) {
  const moving = new Set<T.Object3D>()
  const palette = new Map<string, T.MeshLambertMaterial>()
  const paint = (color: string) => {
    let m = palette.get(color)
    if (!m) palette.set(color, (m = new T.MeshLambertMaterial({ color })))
    return m
  }
  const glass = new T.MeshLambertMaterial({ color: "#9fd8ec", emissive: "#ffc94d", emissiveIntensity: 0 })
  const lamp = new T.MeshLambertMaterial({ color: "#fff6d0", emissive: "#ffdf80", emissiveIntensity: 0 })

  /** The trip drawn on FlashPlanner's map: ink by day, lit by night. */
  const route = new T.MeshLambertMaterial({ color: "#1b2f6b", emissive: "#ffc94d", emissiveIntensity: 0 })
  const signs: T.MeshLambertMaterial[] = []

  /** A material painted with a 2D canvas, for signs and the map. */
  const picture = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas")
    c.width = w
    c.height = h
    const g = c.getContext("2d")
    if (g) draw(g)
    const map = new T.CanvasTexture(c)
    map.anisotropy = 8
    return new T.MeshLambertMaterial({ map })
  }
  const sign = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
    const m = picture(w, h, draw)
    m.emissive.set("#ffffff")
    m.emissiveMap = m.map
    m.emissiveIntensity = 0
    signs.push(m)
    return m
  }

  type Paint = string | T.Material
  const add = (geo: T.BufferGeometry, color: Paint, x: number, y: number, z: number, to: T.Object3D = scene) => {
    const mesh = new T.Mesh(geo, typeof color === "string" ? paint(color) : color)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    to.add(mesh)
    return mesh
  }
  // For boxes and cylinders, y is the underside.
  const box = (w: number, h: number, d: number, c: Paint, x: number, y: number, z: number, to?: T.Object3D) =>
    add(new T.BoxGeometry(w, h, d), c, x, y + h / 2, z, to)
  const cyl = (top: number, bottom: number, h: number, c: Paint, x: number, y: number, z: number, to?: T.Object3D, sides = 24) =>
    add(new T.CylinderGeometry(top, bottom, h, sides), c, x, y + h / 2, z, to)
  const ball = (r: number, c: Paint, x: number, y: number, z: number, to?: T.Object3D) =>
    add(new T.SphereGeometry(r, 16, 12), c, x, y, z, to)
  const plot = (x: number, z: number) => {
    const g = new T.Group()
    g.position.set(x, 0, z)
    scene.add(g)
    return g
  }
  const actor = (to: T.Object3D = scene) => {
    const g = new T.Group()
    to.add(g)
    moving.add(g)
    return g
  }
  const skin = ["#8d5a3a", "#f0c49c", "#c98d62"]

  ground()
  const court = pickup()
  roomate()
  const tower = schemaSentinel()
  const dragon = lennyRoasts()
  const { van, pins, plane, traveller, stops } = flashPlanner()
  brownAndBrown()
  handshake()
  mathLab()
  greenery()

  function slab(size: number, r: number, h: number, color: string, y: number) {
    const a = size / 2
    const s = new T.Shape()
    s.moveTo(-a + r, -a)
    s.lineTo(a - r, -a)
    s.quadraticCurveTo(a, -a, a, -a + r)
    s.lineTo(a, a - r)
    s.quadraticCurveTo(a, a, a - r, a)
    s.lineTo(-a + r, a)
    s.quadraticCurveTo(-a, a, -a, a - r)
    s.lineTo(-a, -a + r)
    s.quadraticCurveTo(-a, -a, -a + r, -a)
    add(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }), color, 0, y, 0).rotation.x = -Math.PI / 2
  }

  function ground() {
    slab(25, 2.4, 1.5, "#c98a54", -1.95)
    slab(25, 2.4, 0.45, "#62b457", -0.45)
    for (const k of [-4, 4]) {
      box(25, 0.05, 1.7, "#4d5a70", 0, 0, k)
      box(1.7, 0.052, 25, "#4d5a70", k, 0, 0)
      for (let i = -11.5; i <= 12; i += 1.5) {
        if (Math.abs(Math.abs(i) - 4) <= 1) continue
        box(0.6, 0.02, 0.1, "#ffe9a8", i, 0.055, k)
        box(0.1, 0.02, 0.6, "#ffe9a8", k, 0.055, i)
      }
    }
  }

  function pickup() {
    const g = plot(0, 0)
    const line = "#fff6e6"
    box(6, 0.1, 6, "#e9dcc3", 0, 0, 0, g)
    box(5.6, 0.12, 5, "#c9523a", 0, 0, 0, g)
    for (const [w, d, x, z] of [
      [5.4, 0.07, 0, 2.4],
      [5.4, 0.07, 0, -2.4],
      [0.07, 4.86, 2.68, 0],
      [0.07, 4.86, -2.68, 0],
      [0.07, 4.8, 0, 0],
    ])
      box(w, 0.02, d, line, x, 0.12, z, g)
    add(new T.TorusGeometry(0.62, 0.035, 6, 36), line, 0, 0.14, 0, g).rotation.x = Math.PI / 2
    for (const s of [-1, 1]) {
      box(1.35, 0.015, 1.5, "#f2b035", s * 1.98, 0.12, 0, g)
      cyl(0.06, 0.06, 2, "#33405a", s * 2.85, 0.1, 0, g)
      box(0.08, 0.75, 1.15, "#ffffff", s * 2.7, 1.75, 0, g)
      add(new T.TorusGeometry(0.22, 0.035, 8, 20), "#ff7a2f", s * 2.43, 1.9, 0, g).rotation.x = Math.PI / 2
    }
    const players = Array.from({ length: 8 }, (_, i) => {
      const p = actor(g)
      cyl(0.13, 0.17, 0.42, i < 4 ? "#1c3faa" : "#ffcf3f", 0, 0.1, 0, p, 12)
      ball(0.13, skin[i % 3], 0, 0.68, 0, p)
      return p
    })
    const basketball = actor(g)
    ball(0.15, "#ff8b2b", 0, 0, 0, basketball)
    return { players, basketball }
  }

  /** A cutaway flat: three shared floors with the near walls removed. */
  function roomate() {
    const g = plot(-8, 0)
    const w = 5
    const floor = 2
    const rooms = [
      ["#ffcf3f", "#fff0bf"],
      ["#ff8f7a", "#ffe0d8"],
      ["#5fb7e8", "#d6effb"],
    ]
    rooms.forEach(([side, back], i) => {
      const y = i * floor
      box(w, 0.16, w - 0.6, "#1c3faa", 0, y, 0, g)
      box(0.16, floor, w - 0.6, side, -w / 2 + 0.08, y, 0, g)
      box(w, floor, 0.16, back, 0, y, -(w - 0.6) / 2 + 0.08, g)
      box(0.12, floor, 2.1, "#f5f5f5", 0.2, y, -1.05, g)
      box(1, 0.9, 0.06, glass, -1.3, y + 0.65, -2.02, g)
      box(1, 0.9, 0.06, glass, 1.4, y + 0.65, -2.02, g)
    })
    box(w, 0.2, w - 0.6, "#1c3faa", 0, 6, 0, g)
    box(1, 0.8, 1, "#ffffff", -1.5, 6.2, -1, g)
    cyl(0.35, 0.35, 0.5, "#9aa9bd", 1.4, 6.2, -0.8, g)
    // Living room
    box(1.7, 0.5, 0.8, "#1c3faa", -1.3, 0.16, 0.3, g)
    box(1.7, 0.5, 0.2, "#1c3faa", -1.3, 0.6, -0.05, g)
    box(0.8, 0.35, 0.6, "#b0764a", -1.2, 0.16, 1.3, g)
    cyl(0.6, 0.6, 0.08, "#ffffff", 1.4, 0.8, 0.2, g)
    cyl(0.06, 0.06, 0.7, "#33405a", 1.4, 0.16, 0.2, g)
    cyl(0.18, 0.24, 0.9, "#ffcf3f", 1.7, 0.16, 1.3, g)
    // Bedroom
    box(1.5, 0.35, 2, "#ffffff", -1.4, 2.16, 0.2, g)
    box(1.5, 0.1, 1.3, "#e2523b", -1.4, 2.5, 0.55, g)
    box(0.6, 1.5, 0.6, "#7a4d32", 1.8, 2.16, -1.4, g)
    box(0.9, 0.8, 0.5, "#b0764a", 1, 2.16, 0.6, g)
    // Kitchen
    box(2, 0.8, 0.6, "#ffffff", 1.4, 4.16, -1.5, g)
    box(0.7, 1.6, 0.6, "#ffcf3f", -1.8, 4.16, -1.5, g)
    cyl(0.5, 0.5, 0.08, "#b0764a", -1.2, 4.75, 0.6, g)
    cyl(0.05, 0.05, 0.6, "#33405a", -1.2, 4.16, 0.6, g)
    ball(0.2, "#3f9c4b", 1.9, 5.2, -1.5, g)
  }

  /** A watchtower with a turning dish, and a searchlight at night. */
  function schemaSentinel() {
    const g = plot(0, -8)
    const green = "#1d6b57"
    box(5, 0.3, 5, "#e6efe4", 0, 0, 0, g)
    cyl(1, 1.7, 5.6, "#f7faf5", 0, 0.3, 0, g)
    for (const y of [1.3, 3.1, 4.9]) cyl(1.71 - y * 0.125, 1.73 - (y - 0.6) * 0.125, 0.6, green, 0, y, 0, g)
    cyl(1.6, 1.2, 0.5, green, 0, 5.9, 0, g)
    cyl(1.2, 1.2, 1, glass, 0, 6.4, 0, g)
    cyl(0.1, 1.6, 0.9, green, 0, 7.4, 0, g)
    for (const s of [-1, 1]) box(1, 0.9, 1.1, green, s * 1.9, 0.3, 1.7, g)

    const dish = actor(g)
    dish.position.y = 8.3
    cyl(0.07, 0.07, 0.5, "#33405a", 0, 0, 0, dish)
    const white = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide })
    add(new T.SphereGeometry(0.85, 20, 10, 0, 7, 0, 1.1), white, 0, 0.35, -0.15, dish).rotation.x = -1.25
    ball(0.1, "#e2523b", 0, 0.75, 0.65, dish)

    const light = new T.MeshBasicMaterial({
      color: "#ffe58a",
      transparent: true,
      opacity: 0,
      side: T.DoubleSide,
      depthWrite: false,
    })
    const beam = add(new T.CylinderGeometry(1.7, 0.15, 11, 24, 1, true), light, 0, 0, 0, g)
    beam.castShadow = beam.receiveShadow = false
    moving.add(beam)
    return { dish, beam, light }
  }

  function lennyRoasts() {
    const g = plot(-8, 8)
    const red = "#d93a5e"
    box(6, 0.15, 6, "#f0d9b8", 0, 0, 0, g)
    box(4.6, 0.6, 1.9, "#8c4a2f", 0, 0.15, -1.9, g)
    box(4.6, 2.9, 0.2, "#5a1f5e", 0, 0.75, -2.75, g)
    box(0.5, 3.3, 0.6, red, -2.3, 0.15, -2.2, g)
    box(0.5, 3.3, 0.6, red, 2.3, 0.15, -2.2, g)
    box(5.1, 0.5, 0.8, red, 0, 3.4, -2.2, g)
    for (let i = -2; i <= 2; i++) ball(0.12, lamp, i * 0.9, 3.65, -1.78, g)

    const dragon = actor(g)
    dragon.position.set(0, 0.75, -1.8)
    cyl(0.28, 0.42, 0.8, "#4db848", 0, 0, 0, dragon)
    ball(0.36, "#4db848", 0, 1.05, 0.02, dragon)
    ball(0.2, "#8fdc6f", 0, 0.97, 0.32, dragon)
    for (const s of [-1, 1]) {
      box(0.12, 0.12, 0.06, "#10223a", s * 0.14, 1.12, 0.3, dragon)
      add(new T.ConeGeometry(0.35, 0.9, 3), "#2f8f3a", s * 0.55, 0.65, -0.15, dragon).rotation.z = s * -1.1
      add(new T.ConeGeometry(0.08, 0.28, 8), "#ffcf3f", s * 0.18, 1.45, 0, dragon)
    }

    const shirts = ["#1c3faa", "#e2523b", "#ffcf3f", "#ffffff", "#1d6b57"]
    let n = 0
    for (let row = 0; row < 4; row++)
      for (let seat = 0; seat < 7 + row; seat++, n++) {
        const angle = (seat / (6 + row) - 0.5) * 1.55
        const r = 2.1 + row * 0.62
        const x = Math.sin(angle) * r * 1.02
        const z = -1.2 + Math.cos(angle) * r * 0.95
        cyl(0.13, 0.16, 0.35 + row * 0.14, shirts[n % 5], x, 0.15, z, g, 10)
        ball(0.13, skin[n % 3], x, 0.64 + row * 0.14, z, g)
      }
    return dragon
  }

  /**
   * A fold-out map with a trip across it, a suitcase and a circling plane. The
   * van drives the ring road past four more pins.
   */
  function flashPlanner() {
    const g = plot(8, 0)
    const navy = "#1b2f6b"
    box(5.6, 0.15, 5.6, "#3f5bb5", 0, 0, 0, g)

    // Map space is 0 to 1 across and down; the folds run across it.
    const w = 5
    const d = 3.7
    const fold = (u: number) => 0.28 + 0.42 * (1 - Math.abs(((u * 4) % 2) - 1))
    const onMap = (u: number, v: number, lift = 0) =>
      new T.Vector3((u - 0.5) * w, fold(u) + lift, 0.8 + (v - 0.5) * d)
    const stops: [number, number][] = [
      [0.1, 0.78],
      [0.28, 0.3],
      [0.47, 0.62],
      [0.66, 0.2],
      [0.88, 0.7],
    ]

    const paper = picture(1000, 740, (c) => {
      c.fillStyle = "#f7dc9c"
      c.fillRect(0, 0, 1000, 740)
      c.fillStyle = "#7cc47a"
      c.fillRect(40, 40, 170, 190)
      c.fillRect(560, 470, 230, 200)
      c.lineCap = "round"
      c.strokeStyle = "#3fa9dc"
      c.lineWidth = 90
      c.beginPath()
      c.moveTo(400, -60)
      c.bezierCurveTo(330, 260, 620, 330, 480, 800)
      c.stroke()
      c.strokeStyle = "#fffaf0"
      c.lineWidth = 16
      c.beginPath()
      for (const x of [250, 550, 810]) {
        c.moveTo(x, 0)
        c.lineTo(x + 40, 740)
      }
      for (const y of [140, 350, 560]) {
        c.moveTo(0, y + 30)
        c.lineTo(1000, y - 30)
      }
      c.stroke()
    })
    paper.side = T.DoubleSide
    const sheet = new T.PlaneGeometry(w, d, 4, 1).rotateX(-Math.PI / 2)
    const at = sheet.attributes.position
    for (let i = 0; i < at.count; i++) at.setY(i, fold(at.getX(i) / w + 0.5))
    const creased = sheet.toNonIndexed()
    creased.computeVertexNormals()
    sheet.dispose()
    add(creased, paper, 0, 0, 0.8, g)

    const tops = ["#e2523b", "#ffcf3f", "#e2523b", "#ffcf3f", "#e2523b"]
    stops.forEach(([u, v], i) => {
      const p = onMap(u, v)
      add(new T.ConeGeometry(0.2, 0.55, 14), tops[i], p.x, p.y + 0.27, p.z, g).rotation.x = Math.PI
      ball(0.23, tops[i], p.x, p.y + 0.66, p.z, g)
      ball(0.1, "#ffffff", p.x + 0.1, p.y + 0.71, p.z + 0.16, g)
      const next = stops[i + 1]
      if (!next) return
      for (let k = 1; k < 8; k++) {
        const q = onMap(u + ((next[0] - u) * k) / 8, v + ((next[1] - v) * k) / 8, 0.04)
        ball(0.06, route, q.x, q.y, q.z, g)
      }
    })

    // Suitcase
    box(3, 1.9, 0.9, "#7f9df5", -0.5, 0.27, -1.95, g)
    for (const x of [-1.35, 0.35]) {
      box(0.26, 1.96, 0.96, navy, x, 0.24, -1.95, g)
      box(0.34, 0.2, 0.06, "#ffcf3f", x, 1.35, -1.44, g)
      cyl(0.12, 0.12, 0.12, "#1c2536", x, 0.15, -1.95, g)
    }
    for (const x of [-0.95, -0.05]) box(0.12, 0.36, 0.2, navy, x, 2.17, -1.95, g)
    box(1.02, 0.14, 0.22, navy, -0.5, 2.5, -1.95, g)
    cyl(0.3, 0.3, 0.04, "#e2523b", -0.5, 1.15, -1.49, g).rotation.x = Math.PI / 2
    cyl(0.24, 0.24, 0.05, "#ffcf3f", 1.01, 1.3, -1.95, g).rotation.z = Math.PI / 2

    const plane = actor(g)
    cyl(0.17, 0.17, 1.1, "#ffffff", 0, -0.55, 0, plane, 14).rotation.x = Math.PI / 2
    // cyl() lifts by half its height; lay the body back on the axis.
    plane.children[0].position.y = 0
    ball(0.17, "#e2523b", 0, 0, 0.55, plane).scale.z = 1.6
    box(2, 0.05, 0.36, "#e2523b", 0, 0, -0.06, plane)
    box(0.75, 0.05, 0.24, "#e2523b", 0, 0.04, -0.55, plane)
    box(0.05, 0.4, 0.26, "#e2523b", 0, 0.04, -0.55, plane)
    ball(0.06, lamp, -1, 0.03, -0.06, plane)
    ball(0.06, lamp, 1, 0.03, -0.06, plane)

    const traveller = actor(g)
    cyl(0.1, 0.14, 0.34, navy, 0, 0, 0, traveller, 12)
    ball(0.12, skin[1], 0, 0.46, 0, traveller)
    box(0.18, 0.24, 0.12, "#ffcf3f", 0, 0.08, -0.15, traveller)

    const pins = [
      [-4, -5.5],
      [4, -5],
      [4.2, 5.4],
      [-5.4, 4],
    ].map(([x, z]) => {
      const p = actor()
      p.position.set(x, 0, z)
      add(new T.ConeGeometry(0.34, 0.8, 16), "#e2523b", 0, 0.5, 0, p).rotation.x = Math.PI
      ball(0.36, "#e2523b", 0, 1.05, 0, p)
      ball(0.15, "#ffffff", 0.14, 1.12, 0.28, p)
      return p
    })

    const van = actor()
    box(1.9, 0.75, 0.85, "#ffcf3f", 0, 0.28, 0, van)
    box(1.3, 0.45, 0.8, "#ffffff", -0.2, 1.03, 0, van)
    box(0.06, 0.34, 0.66, glass, 0.46, 1.06, 0, van)
    box(1, 0.28, 0.83, glass, -0.2, 1.1, 0, van)
    for (const x of [-0.55, 0.55])
      for (const z of [-0.42, 0.42]) cyl(0.22, 0.22, 0.12, "#1c2536", x, 0.16, z, van, 14).rotation.x = Math.PI / 2
    return { van, pins, plane, traveller, stops: stops.map(([u, v]) => ({ u, v, onMap })) }
  }

  function brownAndBrown() {
    const g = plot(-8, -8)
    const navy = "#002855"
    const serif = "Georgia, 'Times New Roman', 'Noto Serif', serif"
    box(5.6, 0.15, 5.6, "#e6e1da", 0, 0, 0, g)
    box(4, 6.75, 3.6, "#a5573b", -0.4, 0.15, -0.4, g)
    box(2, 3.6, 2, "#c47a55", 1.5, 0.15, 1.2, g)
    box(2.2, 0.25, 2.2, "#f1e3d0", 1.5, 3.75, 1.2, g)
    for (let y = 0; y < 5; y++)
      for (let i = 0; i < 3; i++) {
        // The annex hides these lower windows.
        if (y > 2 || i === 0) box(0.65, 0.75, 0.06, glass, -1.75 + i * 1.2, 1 + y * 1.15, 1.42, g)
        if (y > 2 || i > 0) box(0.06, 0.75, 0.65, glass, 1.62, 1 + y * 1.15, 0.75 - i * 1.15, g)
      }

    // The wordmark wraps the top floor and the monogram stands on the roof,
    // both on the two sides that face the visitor.
    const wordmark = sign(1024, 256, (c) => {
      c.fillStyle = navy
      c.fillRect(0, 0, 1024, 256)
      c.fillStyle = "#ffffff"
      c.font = `150px ${serif}`
      c.textAlign = "center"
      c.textBaseline = "middle"
      c.fillText("Brown & Brown", 512, 134, 950)
    })
    const monogram = sign(512, 512, (c) => {
      c.fillStyle = navy
      c.fillRect(0, 0, 512, 512)
      c.strokeStyle = "#ffffff"
      c.lineWidth = 14
      c.strokeRect(44, 44, 424, 424)
      c.fillStyle = "#e0563f"
      c.fillRect(37, 461, 438, 14)
      c.fillStyle = "#ffffff"
      c.font = `270px ${serif}`
      c.textAlign = "center"
      c.textBaseline = "alphabetic"
      c.fillText("B", 206, 268)
      c.fillText("B", 300, 428)
    })
    const panel = (w: number, h: number, m: T.Material, x: number, y: number, z: number, side: boolean) => {
      const face = add(new T.PlaneGeometry(w, h), m, x, y, z, g)
      if (side) face.rotation.y = Math.PI / 2
    }
    box(4.2, 1.05, 3.8, navy, -0.4, 6.9, -0.4, g)
    panel(4.2, 1.05, wordmark, -0.4, 7.425, 1.51, false)
    panel(3.8, 1.05, wordmark, 1.71, 7.425, -0.4, true)
    box(1.9, 1.9, 1.9, navy, -0.2, 7.95, -0.2, g)
    panel(1.9, 1.9, monogram, -0.2, 8.9, 0.76, false)
    panel(1.9, 1.9, monogram, 0.76, 8.9, -0.2, true)
    for (let y = 0; y < 2; y++)
      for (let i = 0; i < 2; i++) {
        box(0.5, 0.8, 0.06, glass, 1.05 + i * 0.85, 0.9 + y * 1.35, 2.22, g)
        box(0.06, 0.8, 0.5, glass, 2.52, 0.9 + y * 1.35, 0.8 + i * 0.85, g)
      }
  }

  function handshake() {
    const g = plot(0, 8)
    box(5.6, 0.15, 5.6, "#dff0e4", 0, 0, 0, g)
    box(3.6, 2.1, 2.4, "#f46d4e", -0.5, 0.15, -1, g)
    box(3.9, 0.25, 2.7, "#ffffff", -0.5, 2.25, -1, g)
    box(2.2, 1.2, 0.08, glass, -0.5, 0.65, 0.24, g)
    box(0.08, 1.2, 1.3, glass, 1.32, 0.65, -1, g)
    for (let i = 0; i < 3; i++) {
      const x = -1.7 + i * 1.5
      box(0.9, 0.6, 0.08, "#1c2536", x, 0.75, 1.6, g)
      box(0.76, 0.46, 0.04, lamp, x, 0.82, 1.65, g)
      box(1, 0.6, 0.4, "#b0764a", x, 0.15, 1.45, g)
    }
  }

  function mathLab() {
    const g = plot(8, -8)
    box(5.6, 0.15, 5.6, "#ece4cf", 0, 0, 0, g)
    box(5, 0.4, 3.8, "#f7efdc", 0, 0.15, -0.4, g)
    box(4.2, 2.8, 2.6, "#e3b94b", 0, 0.55, -0.8, g)
    for (let i = 0; i < 5; i++) cyl(0.15, 0.17, 2.8, "#ffffff", -1.9 + i * 0.95, 0.55, 1, g)
    box(4.8, 0.3, 4, "#ffffff", 0, 3.35, -0.2, g)
    const roof = add(new T.CylinderGeometry(2.5, 2.5, 3.9, 3), "#1c2536", 0, 4.2, -0.2, g)
    roof.rotation.set(Math.PI / 2, Math.PI, 0)
    roof.scale.set(0.98, 1, 0.42)
    for (let i = 0; i < 4; i++) box(0.5, 1.3, 0.06, glass, -1.42 + i * 0.95, 1.1, 0.53, g)
    for (let i = 0; i < 2; i++) box(0.06, 1.3, 0.6, glass, 2.12, 1.1, -1.4 + i * 1.1, g)
    box(3.4, 0.2, 0.5, "#ffffff", 0, 0.15, 1.75, g)
  }

  function greenery() {
    const pond = plot(8, 8)
    cyl(2.4, 2.4, 0.06, "#f2dfae", 0, 0, 0, pond, 40)
    cyl(2.05, 2.05, 0.08, "#49b5dc", 0, 0, 0, pond, 40)
    ball(0.16, "#ffffff", 0.4, 0.2, 0.3, pond)
    ball(0.1, "#ffffff", 0.55, 0.4, 0.38, pond)

    for (const [x, z, h] of [
      [5.4, 8.3, 2.6],
      [11.3, 8.4, 2.3],
      [10.9, 10.6, 2.5],
      [5.8, 10.4, 3.2],
      [-11.4, 4.9, 2.4],
      [2.7, 11.2, 2.8],
    ]) {
      const palm = plot(x, z)
      cyl(0.1, 0.17, h, "#a9764a", 0, 0, 0, palm, 8).rotation.z = 0.07
      for (let i = 0; i < 7; i++) {
        const frond = new T.Group()
        frond.rotation.y = (i / 7) * Math.PI * 2
        frond.position.set(-0.1, h, 0)
        const leaf = add(new T.SphereGeometry(0.85, 10, 6), "#2f9e58", 0.72, -0.08, 0, frond)
        leaf.scale.set(1, 0.1, 0.26)
        leaf.rotation.z = -0.38
        palm.add(frond)
      }
    }
    for (const [x, z, s] of [
      [-11.6, -11.6, 1.2],
      [-5.2, -5.3, 0.8],
      [2.8, -5.5, 0.9],
      [-2.9, -5.4, 0.9],
      [5.3, -11.4, 1],
      [11.6, -5.3, 1],
      [-11.5, 2.9, 1],
      [-5.3, 2.9, 0.8],
      [-2.9, 10.9, 1],
      [2.9, 5.4, 0.8],
      [-11.6, 11.6, 1],
      [11.5, -2.8, 0.8],
      [2.9, -11.4, 1],
      [-2.9, -11.4, 1.1],
    ]) {
      cyl(0.1, 0.13, 0.6 * s, "#8a5b3b", x, 0, z, scene, 8)
      ball(0.62 * s, "#3f9c4b", x, 1.05 * s, z)
      ball(0.42 * s, "#55b35a", x + 0.3 * s, 1.45 * s, z + 0.12)
    }
    for (const x of [-5.1, -2.95, 2.95, 5.1])
      for (const z of [-2.9, 2.9]) {
        cyl(0.05, 0.06, 1.7, "#33405a", x, 0, z, scene, 8)
        ball(0.17, lamp, x, 1.8, z)
      }
  }

  const corners = [
    [-4, -4],
    [4, -4],
    [4, 4],
    [-4, 4],
  ]
  const up = new T.Vector3(0, 1, 0)
  const aim = new T.Vector3()

  function animate(t: number) {
    const a = t * 0.8
    tower.dish.rotation.y = a
    tower.beam.position.set(Math.sin(a) * 5.6, 6.9, Math.cos(a) * 5.6)
    tower.beam.quaternion.setFromUnitVectors(up, aim.set(Math.sin(a), -0.07, Math.cos(a)).normalize())

    dragon.position.y = 0.75 + Math.abs(Math.sin(t * 2.6)) * 0.14
    dragon.rotation.y = Math.sin(t * 1.3) * 0.35

    court.players.forEach((p, i) =>
      p.position.set(
        ((i % 4) - 1.5) * 1.25 + Math.sin(t * 0.9 + i * 2) * 0.4,
        Math.abs(Math.sin(t * 4 + i)) * 0.08,
        (i < 4 ? -1 : 1) * 1.05 + Math.cos(t * 0.7 + i * 1.7) * 0.6
      )
    )
    const shot = (t * 0.55) % 2
    const q = shot % 1
    court.basketball.position.set((shot < 1 ? 1 : -1) * (-1.6 + 4.03 * q), 0.8 + q * 1.2 + Math.sin(q * Math.PI) * 2, 0)

    const lap = (t * 0.16) % 4
    const leg = Math.floor(lap)
    const [ax, az] = corners[leg]
    const [bx, bz] = corners[(leg + 1) % 4]
    const dx = Math.sign(bx - ax)
    const dz = Math.sign(bz - az)
    const lane = 0.4
    van.position.set(ax + (bx - ax) * (lap - leg) - dz * lane, 0.05, az + (bz - az) * (lap - leg) + dx * lane)
    van.rotation.y = -Math.atan2(dz, dx)

    const around = t * 0.7
    plane.position.set(Math.sin(around) * 1.9, 3.7 + Math.sin(t * 1.1) * 0.12, Math.cos(around) * 1.9)
    plane.rotation.set(0, around + Math.PI / 2, 0)
    plane.rotateZ(-0.32)

    // Walk the route, pause at the end, then start the day again.
    const walk = Math.min(stops.length - 1.001, (t * 0.35) % (stops.length + 0.4))
    const from = stops[Math.floor(walk)]
    const to = stops[Math.floor(walk) + 1]
    const f = walk % 1
    const here = from.onMap(from.u + (to.u - from.u) * f, from.v + (to.v - from.v) * f)
    traveller.position.copy(here)
    traveller.position.y += Math.abs(Math.sin(t * 7)) * 0.06
    traveller.rotation.y = Math.atan2((to.u - from.u) * 5, (to.v - from.v) * 3.7)

    pins.forEach((p, i) => (p.position.y = 0.1 + Math.abs(Math.sin(t * 1.6 + i)) * 0.22))
  }

  return {
    moving,
    animate,
    setNight(night: number) {
      glass.emissiveIntensity = night * 0.95
      lamp.emissiveIntensity = night
      route.emissiveIntensity = night
      signs.forEach((m) => (m.emissiveIntensity = night * 0.85))
      tower.light.opacity = 0.34 * night
      tower.beam.visible = night > 0.01
    },
  }
}
