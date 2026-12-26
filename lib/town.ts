import * as T from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"

/**
 * The little campus on the homepage. Everything is built from primitives, so
 * there are no models to download. Units: each plot is 8 apart, roads at ±4.
 */

export type Spot = {
  x: number
  z: number
  height: number
  /** Where a visitor stands: a point on the walking lines, x or z = ±4.5. */
  door: [number, number]
}
export type LabelPoint = { x: number; y: number }

export interface Town {
  setNight(night: boolean): void
  /** Glide to a building, or back to the whole town with -1. */
  focus(index: number): void
  rotate(by: number): void
  setPaused(paused: boolean): void
  /** Follow the system's reduced-motion setting: the camera cuts, not glides. */
  setStill(still: boolean): void
  setVisible(visible: boolean): void
  /**
   * Point the watchtower: at a spot on the canvas, at a building, or back to
   * its own slow sweep. Returns the building under the pointer, or -1.
   */
  point(at: { x: number; y: number } | number | null): number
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

/**
 * Wide framing. The town is 2 x TALL units high on screen and sits between the
 * menu, with room for the tallest building's sign, and the bottom edge. DROP
 * is half the difference between those two margins. Mirrored by .town-still.
 */
const TALL = 13.85
const MARGINS = 126
const DROP = 51
const TOWER = { x: 0, y: 6.9, z: -8 }

/** Hand the browser a turn, so building the town never holds up a tap. */
const breathe = () => new Promise<void>((done) => setTimeout(done))

export async function createTown(o: Options): Promise<Town> {
  // The palette is tuned as plain sRGB values with simple light multipliers.
  T.ColorManagement.enabled = false
  const small = Math.min(window.innerWidth, window.innerHeight) < 600
  const renderer = new T.WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: true })
  renderer.outputColorSpace = T.LinearSRGBColorSpace
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production"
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

  await breathe()
  const { moving, animate, setNight: lightTown, walker, aimTower } = build(scene)
  const stroll = createStroll(walker, o.spots)
  await breathe()
  await mergeStatic(scene, moving)
  // Shaders compile off the main thread where the browser can.
  await renderer.compileAsync(scene, camera)

  // ---------- camera and loop ----------

  let yaw = YAW
  let yawTo = YAW
  let night = o.night ? 1 : 0
  let nightTo = night
  let zoom = 1
  let shift = o.isWide() ? 0.165 : 0
  let drop = o.isWide() ? DROP : 0
  let active = -1
  let width = 0
  let height = 0
  let time = 0
  let last = 0
  let raf = 0
  let still = o.still
  let paused = o.still
  let visible = true
  const target = new T.Vector3(0, 2.2, 0)
  const v = new T.Vector3()
  const near = new T.Vector3()
  /** Where the visitor points the tower, and where it points right now. */
  let pointed: T.Vector3 | null = null
  const aimTo = new T.Vector3()
  const aim = new T.Vector3(0, 0.6, 8.5)
  const dayLight = new T.Color("#fff3d6")
  const moonLight = new T.Color("#7d8cff")

  const frame = (now: number) => {
    raf = 0
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
    last = now
    if (!paused) {
      time += dt
      stroll.step(dt)
    }
    const ease = (rate: number) => (still ? 1 : 1 - Math.exp(-dt * rate))
    const wide = o.isWide()
    const spot = o.spots[active]

    v.set(spot?.x ?? 0, spot ? spot.height * 0.42 : 2.2, spot?.z ?? 0)
    const zoomTo = spot ? (wide ? 2.5 : 2.1) : 1
    const shiftTo = wide ? (spot ? -0.17 : 0.165) : 0
    const dropTo = wide && !spot ? DROP : 0
    let left = v.distanceTo(target) + Math.abs(zoomTo - zoom) + Math.abs(shiftTo - shift)
    left += Math.abs(yawTo - yaw) + Math.abs(nightTo - night)
    left += Math.abs(dropTo - drop) / 50
    target.lerp(v, ease(4.5))
    drop += (dropTo - drop) * ease(4.5)

    // The tower can't light its own feet, so it keeps sweeping when it's open.
    if (spot && Math.hypot(spot.x - TOWER.x, spot.z - TOWER.z) > 1) aimTo.set(spot.x, 1.2, spot.z)
    else if (pointed && !spot) aimTo.copy(pointed)
    else aimTo.set(Math.sin(time * 0.32) * 8.5, 0.6, 2.5 + Math.cos(time * 0.47) * 6)
    left += aimTo.distanceTo(aim) / 10
    aim.lerp(aimTo, ease(5))
    aimTower(aim)
    zoom += (zoomTo - zoom) * ease(4.5)
    shift += (shiftTo - shift) * ease(4.5)
    yaw += (yawTo - yaw) * ease(9)
    night += (nightTo - night) * ease(4.5)

    // These numbers are mirrored by .town-still in app/home.css, so the
    // placeholder picture lines up with the first rendered frame.
    const aspect = width / height
    const halfH = (wide ? Math.max((TALL * height) / Math.max(200, height - MARGINS), 27 / aspect) : Math.max(14, 18.9 / aspect)) / zoom
    const halfW = halfH * aspect
    camera.left = -halfW - shift * 2 * halfW
    camera.right = halfW - shift * 2 * halfW
    const lower = (drop / height) * 2 * halfH
    camera.top = halfH + lower
    camera.bottom = -halfH + lower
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
    if (!paused || (!still && left > 0.002)) wake()
  }
  const wake = () => {
    if (!raf && visible && width) raf = requestAnimationFrame(frame)
  }

  const hit = (x: number, y: number) => {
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
      stroll.goTo(index, paused)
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
    setStill(on) {
      still = on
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
    hit,
    point(at) {
      if (at === null) pointed = null
      else if (typeof at === "number") {
        const s = o.spots[at]
        pointed = new T.Vector3(s.x, 1.2, s.z)
      } else {
        // Where the sight line through the pointer meets the ground.
        near.set((at.x / width) * 2 - 1, 1 - (at.y / height) * 2, -1).unproject(camera)
        v.set(0, 0, -1).transformDirection(camera.matrixWorld)
        near.addScaledVector(v, -near.y / v.y)
        const edge = (n: number) => Math.max(-9.5, Math.min(9.5, n))
        pointed = new T.Vector3(edge(near.x), 0.6, edge(near.z))
      }
      if (!still) wake()
      return at !== null && typeof at !== "number" ? hit(at.x, at.y) : -1
    },
    dispose() {
      cancelAnimationFrame(raf)
      visible = false
      resize.disconnect()
      const materials = new Set<T.Material>()
      scene.traverse((obj) => {
        if (!(obj instanceof T.Mesh)) return
        obj.geometry.dispose()
        if (obj instanceof T.InstancedMesh) obj.dispose()
        materials.add(obj.material)
      })
      materials.forEach((m) => {
        if (m instanceof T.MeshLambertMaterial || m instanceof T.MeshBasicMaterial) m.map?.dispose()
        m.dispose()
      })
      sun.shadow.map?.dispose()
      renderer.dispose()
    },
  }
}

interface Walker {
  body: T.Group
  legs: T.Group[]
  arm: T.Group
}

/**
 * Nurlan, on foot. Goes to the open building, otherwise ambles from one to the
 * next. Walks the outer edge of the roads; the van keeps to the inner lane.
 */
function createStroll(walker: Walker, spots: Spot[]) {
  const L = 4.5
  type P = [number, number]
  const crossings: P[] = [
    [-L, -L],
    [L, -L],
    [L, L],
    [-L, L],
  ]
  const joined = (a: P, b: P) =>
    (a[0] === b[0] && Math.abs(a[0]) === L) || (a[1] === b[1] && Math.abs(a[1]) === L)
  const gap = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1])

  /** Shortest way along the roads; six points at most, so try them all. */
  const route = (from: P, to: P): P[] => {
    let best: P[] = [to]
    let shortest = Infinity
    const search = (at: P, path: P[], length: number) => {
      if (length >= shortest) return
      if (joined(at, to)) {
        const total = length + gap(at, to)
        if (total < shortest) {
          shortest = total
          best = [...path, to]
        }
      }
      for (const c of crossings)
        if (!path.includes(c) && gap(at, c) > 0 && joined(at, c)) search(c, [...path, c], length + gap(at, c))
    }
    search(from, [], 0)
    return best
  }

  const CAMERA = Math.PI / 4
  let at: P = [...spots[0].door]
  let path: P[] = []
  let wait = 1.5
  let next = 1
  let called = false
  let stride = 0
  let wave = 0
  let heading = CAMERA

  const pose = () => {
    const { body, legs, arm } = walker
    const moving = path.length > 0
    body.position.set(at[0], 0.05 + (moving ? Math.abs(Math.sin(stride)) * 0.05 : 0), at[1])
    body.rotation.y = heading
    legs[0].rotation.x = moving ? Math.sin(stride) * 0.7 : 0
    legs[1].rotation.x = -legs[0].rotation.x
    arm.rotation.z = !moving && called ? 2.6 + Math.sin(wave * 9) * 0.35 : 0.15
  }
  pose()

  return {
    goTo(index: number, jump: boolean) {
      called = index >= 0
      if (!called) {
        wait = 1.5
        pose()
        return
      }
      const door = spots[index].door
      next = (index + 1) % spots.length
      if (jump) {
        at = [...door]
        path = []
        heading = CAMERA
      } else path = gap(at, door) < 0.01 ? [] : route(at, door)
      wave = 0
      pose()
    },
    step(dt: number) {
      wave += dt
      let turnTo = CAMERA
      if (path.length) {
        const speed = called ? 5 : 1.4
        let left = speed * dt
        stride += dt * (called ? 16 : 9)
        turnTo = Math.atan2(path[0][0] - at[0], path[0][1] - at[1])
        while (path.length && left > 0) {
          const d = gap(at, path[0])
          if (d <= left) {
            // Copy the exact corner, so the next leg still lines up with a road.
            at = [...path[0]]
            path.shift()
            left -= d
          } else {
            at = [at[0] + ((path[0][0] - at[0]) / d) * left, at[1] + ((path[0][1] - at[1]) / d) * left]
            left = 0
          }
        }
        if (!path.length) wait = 3
      } else if (!called && (wait -= dt) <= 0) {
        path = route(at, spots[next].door)
        next = (next + 1) % spots.length
      }
      const turn = Math.atan2(Math.sin(turnTo - heading), Math.cos(turnTo - heading))
      heading += turn * Math.min(1, dt * 12)
      pose()
    },
  }
}

/** Fold everything that never moves into one mesh per material. */
async function mergeStatic(scene: T.Scene, moving: Set<T.Object3D>) {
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
  let since = performance.now()
  for (const [material, meshes] of byMaterial) {
    if (performance.now() - since > 8) {
      await breathe()
      since = performance.now()
    }
    const parts = meshes.map((m) => {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
      return g.applyMatrix4(m.matrixWorld)
    })
    const merged = mergeGeometries(parts)
    parts.forEach((g) => g.dispose())
    if (!merged) continue
    meshes.forEach((m) => {
      m.removeFromParent()
      m.geometry.dispose()
    })
    const mesh = new T.Mesh(merged, material)
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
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
  const water = new T.MeshLambertMaterial({ color: "#e8f8ff", emissive: "#9fdcff", emissiveIntensity: 0.2 })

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
  const review = handshake()
  const flag = mathLab()
  const beetle = plantbug()
  const drops = reflectingPond()
  greenery()
  const walker = nurlan()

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

    // Bright at the lamp, gone by the time it lands.
    const fade = document.createElement("canvas")
    fade.width = 1
    fade.height = 128
    const c = fade.getContext("2d")
    if (c) {
      const ramp = c.createLinearGradient(0, 0, 0, 128)
      ramp.addColorStop(0, "rgba(255,255,255,0)")
      ramp.addColorStop(1, "rgba(255,255,255,1)")
      c.fillStyle = ramp
      c.fillRect(0, 0, 1, 128)
    }
    const light = new T.MeshBasicMaterial({
      color: "#fff0b3",
      map: new T.CanvasTexture(fade),
      transparent: true,
      opacity: 0,
      side: T.DoubleSide,
      depthWrite: false,
    })
    const beam = add(new T.CylinderGeometry(1, 0.08, 1, 32, 1, true), light, 0, 0, 0)
    beam.castShadow = beam.receiveShadow = false
    moving.add(beam)

    // The light it really casts on the town.
    const lamp = new T.SpotLight("#ffe9a0", 0, 0, 0.2, 0.45, 0)
    lamp.position.set(TOWER.x, TOWER.y, TOWER.z)
    scene.add(lamp, lamp.target)
    return { dish, beam, light, lamp }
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
      [-3.5, -5.6],
      [3.5, -5.6],
      [3.5, 5.8],
      [-5.6, 3.5],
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

  /**
   * A review studio. AI-made pictures and web pages ride a belt through a
   * scanner and come out marked; the big screen repeats the latest verdict.
   */
  function handshake() {
    const g = plot(0, 8)
    const ink = "#1c2536"
    const coral = "#f46d4e"
    const pass = "#1f9d5b"
    const fail = "#d93a34"
    box(5.6, 0.15, 5.6, "#dff0e4", 0, 0, 0, g)

    type Draw = (c: CanvasRenderingContext2D) => void
    const mark = (c: CanvasRenderingContext2D, good: boolean, x: number, y: number, r: number) => {
      c.strokeStyle = "#ffffff"
      c.lineWidth = r * 0.36
      c.lineCap = "round"
      c.lineJoin = "round"
      c.beginPath()
      if (good) {
        c.moveTo(x - r * 0.55, y + r * 0.05)
        c.lineTo(x - r * 0.12, y + r * 0.45)
        c.lineTo(x + r * 0.58, y - r * 0.42)
      } else {
        c.moveTo(x - r * 0.45, y - r * 0.45)
        c.lineTo(x + r * 0.45, y + r * 0.45)
        c.moveTo(x + r * 0.45, y - r * 0.45)
        c.lineTo(x - r * 0.45, y + r * 0.45)
      }
      c.stroke()
    }
    const landscape: Draw = (c) => {
      c.fillStyle = "#8fd0f0"
      c.fillRect(0, 0, 320, 240)
      c.fillStyle = "#ffcf3f"
      c.beginPath()
      c.arc(235, 70, 32, 0, 7)
      c.fill()
      c.fillStyle = "#3f7f6d"
      c.beginPath()
      c.moveTo(0, 240)
      c.lineTo(110, 80)
      c.lineTo(190, 190)
      c.lineTo(240, 130)
      c.lineTo(320, 240)
      c.fill()
    }
    // An AI picture with one sun too many.
    const twoSuns: Draw = (c) => {
      landscape(c)
      c.fillStyle = "#ffcf3f"
      c.beginPath()
      c.arc(60, 58, 32, 0, 7)
      c.fill()
    }
    const page =
      (broken: boolean): Draw =>
      (c) => {
        c.fillStyle = "#ffffff"
        c.fillRect(0, 0, 320, 240)
        c.fillStyle = ink
        c.fillRect(0, 0, 320, 36)
        c.fillStyle = "#3f5bb5"
        if (broken) {
          c.save()
          c.translate(40, 70)
          c.rotate(0.22)
          c.fillRect(0, 0, 210, 70)
          c.restore()
          c.fillStyle = "#b9c2d3"
          c.fillRect(120, 110, 220, 24)
          c.fillRect(150, 150, 220, 24)
        } else {
          c.fillRect(24, 58, 272, 78)
          c.fillStyle = "#b9c2d3"
          for (const x of [24, 120, 216]) c.fillRect(x, 156, 80, 60)
        }
      }
    const work = [
      { draw: landscape, good: true },
      { draw: page(true), good: false },
      { draw: page(false), good: true },
      { draw: twoSuns, good: false },
    ].map((w) => ({ ...w, face: sign(320, 240, w.draw) }))

    // Studio, with the latest verdict on the front and a play button on the side
    box(4.9, 2.9, 1.7, coral, -0.1, 0.15, -1.75, g)
    box(5.1, 0.22, 1.9, "#ffffff", -0.1, 3.05, -1.75, g)
    box(4.5, 2.35, 0.1, ink, -0.1, 0.5, -0.88, g)
    box(0.1, 1.5, 1.3, ink, 2.38, 0.95, -1.75, g)
    const play = sign(256, 300, (c) => {
      c.fillStyle = "#3f5bb5"
      c.fillRect(0, 0, 256, 300)
      c.fillStyle = "#ffffff"
      c.beginPath()
      c.moveTo(90, 85)
      c.lineTo(190, 150)
      c.lineTo(90, 215)
      c.fill()
    })
    add(new T.PlaneGeometry(1.14, 1.34), play, 2.44, 1.7, -1.75, g).rotation.y = Math.PI / 2

    const screens = work.map(({ face, good }) => {
      const screen = actor(g)
      const verdict = sign(256, 256, (c) => {
        c.fillStyle = good ? pass : fail
        c.fillRect(0, 0, 256, 256)
        mark(c, good, 128, 128, 92)
      })
      add(new T.PlaneGeometry(2.12, 2.15), face, -1.2, 1.675, -0.82, screen)
      add(new T.PlaneGeometry(2.12, 2.15), verdict, 1, 1.675, -0.82, screen)
      return screen
    })

    // Belt and scanner
    box(5, 0.2, 1.1, ink, 0, 0.6, 1.2, g)
    for (const x of [-2.1, -0.7, 0.7, 2.1]) box(0.16, 0.45, 0.9, "#7d879a", x, 0.15, 1.2, g)
    for (const x of [-2.5, 2.5]) cyl(0.13, 0.13, 1.1, "#7d879a", x, 0.15, 1.2, g).rotation.x = Math.PI / 2
    for (const z of [0.5, 1.9]) box(0.6, 1.75, 0.22, coral, 0, 0.15, z, g)
    box(0.7, 0.3, 1.75, coral, 0, 1.9, 1.2, g)
    ball(0.15, lamp, 0, 2.3, 1.2, g)

    const cards = work.map(({ face, good }) => {
      const card = actor(g)
      box(0.92, 0.72, 0.08, "#ffffff", 0, 0, 0, card)
      add(new T.PlaneGeometry(0.82, 0.62), face, 0, 0.36, 0.045, card)
      const badge = new T.Group()
      badge.position.set(0.1, 1, 0)
      card.add(badge)
      const tint = good ? pass : fail
      const disc = cyl(0.31, 0.31, 0.1, tint, 0, 0, 0, badge)
      disc.rotation.x = Math.PI / 2
      disc.position.y = 0
      const stamp = sign(128, 128, (c) => {
        c.fillStyle = tint
        c.fillRect(0, 0, 128, 128)
        mark(c, good, 64, 64, 50)
      })
      add(new T.CircleGeometry(0.31, 28), stamp, 0, 0, 0.056, badge)
      card.rotation.y = 0.45
      return { card, badge }
    })

    return (t: number) => {
      const length = 4.6
      // Longer than the belt, so there is clear space between cards.
      const loop = 6.8
      let latest = 0
      let nearest = Infinity
      cards.forEach(({ card, badge }, i) => {
        const x = ((t * 0.5 + (i * loop) / cards.length) % loop) - length / 2
        // Grow in at one end of the belt and shrink away at the other.
        const size = Math.min(1, (length / 2 - Math.abs(x)) * 4)
        card.position.set(x, 0.8, 1.2)
        card.scale.setScalar(Math.max(0.001, size))
        badge.visible = x > 0.35
        badge.scale.setScalar(Math.min(1, Math.max(0.001, (x - 0.35) * 5)))
        if (x > 0.35 && x < nearest) {
          nearest = x
          latest = i
        }
      })
      screens.forEach((screen, i) => (screen.visible = i === latest))
    }
  }

  /** Black and gold, with a flag and a problem on the board outside. */
  function mathLab() {
    const g = plot(8, -8)
    const gold = "#ffc904"
    const black = "#16161a"
    box(5.6, 0.15, 5.6, "#ece4cf", 0, 0, 0, g)
    box(5, 0.4, 3.8, "#f7efdc", 0, 0.15, -0.4, g)
    box(4.2, 2.8, 2.6, gold, 0, 0.55, -0.8, g)
    for (let i = 0; i < 5; i++) cyl(0.15, 0.17, 2.8, "#ffffff", -1.9 + i * 0.95, 0.55, 1, g)
    box(4.8, 0.3, 4, gold, 0, 3.35, -0.2, g)
    const roof = add(new T.CylinderGeometry(2.5, 2.5, 3.9, 3), black, 0, 4.2, -0.2, g)
    roof.rotation.set(Math.PI / 2, Math.PI, 0)
    roof.scale.set(0.98, 1, 0.42)
    for (let i = 0; i < 4; i++) box(0.5, 1.3, 0.06, glass, -1.42 + i * 0.95, 1.1, 0.53, g)
    for (let i = 0; i < 2; i++) box(0.06, 1.3, 0.6, glass, 2.12, 1.1, -1.4 + i * 1.1, g)
    box(3.4, 0.2, 0.5, "#ffffff", 0, 0.15, 1.75, g)

    const chalk = sign(768, 448, (c) => {
      c.fillStyle = "#20463a"
      c.fillRect(0, 0, 768, 448)
      c.fillStyle = "#ffffff"
      c.textAlign = "center"
      c.textBaseline = "middle"
      c.font = "italic 118px Georgia, 'Times New Roman', serif"
      c.fillText("∫ 2x dx", 384, 140, 700)
      c.fillText("= x² + C", 384, 310, 700)
    })
    const board = new T.Group()
    board.position.set(-1.55, 0.15, 2.3)
    board.rotation.y = 0.35
    g.add(board)
    box(1.94, 1.2, 0.08, "#8a5b3b", 0, 0.4, 0, board)
    add(new T.PlaneGeometry(1.78, 1.04), chalk, 0, 1, 0.05, board)
    for (const x of [-0.8, 0.8]) box(0.08, 1.5, 0.08, "#8a5b3b", x, 0, -0.06, board)

    const cloth = sign(512, 320, (c) => {
      c.fillStyle = black
      c.fillRect(0, 0, 512, 320)
      c.fillStyle = gold
      c.fillRect(0, 0, 512, 26)
      c.fillRect(0, 294, 512, 26)
      c.textAlign = "center"
      c.textBaseline = "middle"
      c.font = "900 190px Arial, Helvetica, sans-serif"
      c.fillText("UCF", 256, 168, 440)
    })
    cloth.side = T.DoubleSide
    cyl(0.06, 0.07, 5.6, "#ffffff", 2.45, 0.15, 1.5, g)
    ball(0.12, gold, 2.45, 5.8, 1.5, g)
    const flag = actor(g)
    flag.position.set(2.45, 5.1, 1.5)
    add(new T.PlaneGeometry(1.9, 1.15).translate(0.98, 0, 0), cloth, 0, 0, 0, flag)
    return flag
  }

  /**
   * A vegetable bed whose sign says the tests pass, while a big beetle strolls
   * between the rows. One smaller bug has been caught under a glass.
   */
  function plantbug() {
    const g = plot(7, 9.7)
    const red = "#e0402f"
    const black = "#1b1f2a"
    box(3.7, 0.12, 4.2, "#ece4cf", 0, 0, 0, g)
    box(3.4, 0.5, 3.9, "#a9764a", 0, 0.1, 0, g)
    box(3.1, 0.06, 3.6, "#5b3b28", 0, 0.58, 0, g)

    const sprout = (x: number, z: number, s: number) => {
      cyl(0.04, 0.05, 0.4 * s, "#2f9e58", x, 0.62, z, g, 6)
      for (const side of [-1, 1]) {
        const leaf = ball(0.24 * s, "#4fc06a", x + side * 0.17 * s, 0.66 + 0.4 * s, z, g)
        leaf.scale.set(1, 0.35, 0.6)
        leaf.rotation.z = side * 0.5
      }
    }
    for (let i = 0; i < 4; i++) {
      sprout(-1.2 + i * 0.8, -0.55, 1)
      sprout(-1.2 + i * 0.8, 1.45, 0.8)
    }

    const bug = (to: T.Object3D) => {
      const shell = add(new T.SphereGeometry(0.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), red, 0, 0.12, 0, to)
      shell.scale.set(0.9, 1, 1.15)
      const seam = add(new T.TorusGeometry(0.6, 0.025, 6, 24, Math.PI), black, 0, 0.125, 0, to)
      seam.rotation.y = Math.PI / 2
      seam.scale.set(1.15, 1, 1)
      for (const x of [-1, 1])
        for (const [z, y, out] of [
          [0.22, 0.56, 0.27],
          [-0.28, 0.52, 0.3],
        ])
          ball(0.11, black, x * out, y, z, to)
      ball(0.29, black, 0, 0.3, 0.68, to)
      for (const x of [-1, 1]) {
        ball(0.07, "#ffffff", x * 0.13, 0.41, 0.9, to)
        const feeler = cyl(0.018, 0.018, 0.36, black, x * 0.17, 0.5, 0.8, to, 6)
        feeler.rotation.set(0.5, 0, -x * 0.4)
        for (const z of [-0.35, 0, 0.35]) box(0.32, 0.06, 0.07, black, x * 0.6, 0.04, z, to)
      }
    }
    const loose = actor(g)
    bug(loose)

    // Caught
    const caught = new T.Group()
    caught.position.set(0.95, 0.64, -1.3)
    caught.rotation.y = 0.8
    caught.scale.setScalar(0.5)
    g.add(caught)
    bug(caught)
    const jar = new T.MeshLambertMaterial({ color: "#d8f3ff", transparent: true, opacity: 0.38, depthWrite: false })
    cyl(0.5, 0.5, 0.65, jar, 0.95, 0.64, -1.3, g)
    add(new T.SphereGeometry(0.5, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), jar, 0.95, 1.29, -1.3, g)
    ball(0.1, "#ffffff", 0.95, 1.86, -1.3, g)

    const passed = sign(512, 288, (c) => {
      c.fillStyle = "#1f7a48"
      c.fillRect(0, 0, 512, 288)
      c.strokeStyle = "#ffffff"
      c.lineWidth = 38
      c.lineCap = c.lineJoin = "round"
      c.beginPath()
      c.moveTo(166, 150)
      c.lineTo(232, 212)
      c.lineTo(350, 78)
      c.stroke()
    })
    const board = new T.Group()
    board.position.set(-0.75, 0.6, -1.4)
    board.rotation.y = 0.3
    g.add(board)
    for (const x of [-0.6, 0.6]) box(0.1, 1.5, 0.1, "#8a5b3b", x, 0, 0, board)
    box(1.75, 1.05, 0.1, "#ffffff", 0, 0.95, 0.05, board)
    add(new T.PlaneGeometry(1.6, 0.9), passed, 0, 1.475, 0.11, board)
    return loose
  }

  /** UCF's round pond: stepped stone rings with a fountain in the middle. */
  function reflectingPond() {
    const g = plot(10.35, 6.95)
    g.scale.setScalar(0.58)
    cyl(3, 3, 0.14, "#d9cfbb", 0, 0, 0, g, 56)
    cyl(2.75, 2.75, 0.28, "#ece4d2", 0, 0, 0, g, 56)
    cyl(2.5, 2.5, 0.42, "#d9cfbb", 0, 0, 0, g, 56)
    cyl(2.25, 2.25, 0.44, "#49b5dc", 0, 0, 0, g, 56)
    cyl(1.25, 1.25, 0.45, "#7fd3ee", 0, 0, 0, g, 48)
    cyl(0.34, 0.42, 0.62, "#ece4d2", 0, 0, 0, g)
    const drops = new T.InstancedMesh(new T.SphereGeometry(0.07, 8, 6), water, 72)
    drops.castShadow = false
    // Drops never leave the pond, so skip the per-frame bounds check.
    drops.frustumCulled = false
    g.add(drops)
    moving.add(drops)
    return drops
  }

  function nurlan(): Walker {
    const body = actor()
    body.scale.setScalar(1.35)
    const black = "#16161a"
    const gold = "#ffc904"
    const tone = "#e3b088"
    const legs = [-0.09, 0.09].map((x) => {
      const leg = new T.Group()
      leg.position.set(x, 0.34, 0)
      body.add(leg)
      box(0.12, 0.34, 0.14, "#3c5a8c", 0, -0.34, 0, leg)
      box(0.13, 0.07, 0.2, "#ffffff", 0, -0.34, 0.03, leg)
      return leg
    })
    box(0.36, 0.36, 0.22, black, 0, 0.34, 0, body)
    box(0.365, 0.09, 0.225, gold, 0, 0.47, 0, body)
    box(0.28, 0.32, 0.14, gold, 0, 0.36, -0.17, body)
    ball(0.17, tone, 0, 0.87, 0, body)
    const hair = add(new T.SphereGeometry(0.185, 16, 10, 0, Math.PI * 2, 0, 1.45), "#2a1c16", 0, 0.89, -0.02, body)
    hair.rotation.x = -0.3
    for (const x of [-0.06, 0.06]) ball(0.022, black, x, 0.87, 0.16, body)
    box(0.09, 0.32, 0.11, black, -0.23, 0.37, 0, body)
    const arm = new T.Group()
    arm.position.set(0.22, 0.67, 0)
    body.add(arm)
    box(0.09, 0.24, 0.11, black, 0, -0.24, 0, arm)
    ball(0.055, tone, 0, -0.28, 0, arm)
    return { body, legs, arm }
  }

  function greenery() {
    for (const [x, z, h] of [
      [6.9, 6.1, 2.6],
      [-11.4, 4.9, 2.4],
      [11.8, 5.5, 2.2],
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
  const place = new T.Matrix4()

  function animate(t: number) {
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

    // One tall jet in the middle and a ring of low ones arcing inward.
    for (let i = 0; i < drops.count; i++) {
      const age = (t * 0.9 + i * 0.618) % 1
      const rise = 4 * age * (1 - age)
      const angle = i * 2.4
      if (i < 24) place.makeTranslation(Math.cos(angle) * age * 0.42, 0.6 + rise * 1.7, Math.sin(angle) * age * 0.42)
      else {
        const jet = ((i % 8) / 8) * Math.PI * 2
        const r = 1.85 - age * 1.1
        place.makeTranslation(Math.cos(jet) * r, 0.45 + rise * 0.6, Math.sin(jet) * r)
      }
      drops.setMatrixAt(i, place)
    }
    drops.instanceMatrix.needsUpdate = true

    review(t)

    // Up and down the path between the rows, turning at each end.
    const pace = Math.sin(t * 0.5)
    beetle.position.set(pace * 0.85, 0.64 + Math.abs(Math.sin(t * 7)) * 0.03, 0.45)
    beetle.rotation.y = Math.PI / 4 + Math.max(-1, Math.min(1, Math.cos(t * 0.5) * 4)) * 0.7 + Math.sin(t * 9) * 0.04

    flag.rotation.y = Math.PI / 4 + Math.sin(t * 2) * 0.16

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

  const lampAt = new T.Vector3(TOWER.x, TOWER.y, TOWER.z)
  const aimTower = (at: T.Vector3) => {
    const { beam, lamp, dish } = tower
    aim.subVectors(at, lampAt)
    const reach = aim.length()
    const pool = 2.3
    dish.rotation.y = Math.atan2(aim.x, aim.z)
    beam.position.copy(lampAt).addScaledVector(aim, 0.5)
    beam.scale.set(pool, reach, pool)
    beam.quaternion.setFromUnitVectors(up, aim.normalize())
    lamp.target.position.copy(at)
    lamp.target.updateMatrixWorld()
    lamp.angle = Math.atan(pool / reach)
  }

  return {
    moving,
    animate,
    walker,
    aimTower,
    setNight(night: number) {
      glass.emissiveIntensity = night * 0.95
      lamp.emissiveIntensity = night
      route.emissiveIntensity = night
      water.emissiveIntensity = 0.2 + night * 0.6
      signs.forEach((m) => (m.emissiveIntensity = night * 0.85))
      tower.light.opacity = 0.6 * night
      tower.lamp.intensity = 1.1 * Math.PI * night
      tower.beam.visible = night > 0.01
    },
  }
}
