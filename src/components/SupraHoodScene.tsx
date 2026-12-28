import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

interface SupraHoodSceneProps {
  /** Normalized scroll progress 0..1 controlling camera push-in, hood lift & bay glow */
  progress: number
  /** Optional accent hex color of the currently inspected tool (tints engine-bay underglow) */
  accentColor?: string
  compact?: boolean
}

function clamp(v: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v))
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - clamp(t), 3)
}

function easeInOutQuad(t: number) {
  const c = clamp(t)
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2
}

/** Build a smooth sculpted aerodynamic hood profile shape (JZA80 clamshell curve) */
function buildSupraHoodGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape()
  // Side profile along Z axis (x = longitudinal z, y = height)
  // Rear cowl hinge at x = 0, nose lip slopes smoothly forward to x = 2.65
  shape.moveTo(0, 0.0)
  shape.lineTo(0, 0.14)
  shape.bezierCurveTo(0.95, 0.12, 1.85, 0.02, 2.52, -0.22)
  shape.quadraticCurveTo(2.68, -0.29, 2.62, -0.37)
  shape.bezierCurveTo(1.85, -0.14, 0.92, -0.04, 0, -0.02)
  shape.closePath()

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 3.12,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.05,
    bevelSegments: 4,
    curveSegments: 24,
  })
  // Center along Z width (depth), rotate so longitudinal profile runs along +Z and width along X
  geo.translate(0, 0, -1.56)
  geo.rotateY(-Math.PI / 2)
  return geo
}

/** Create brushed aluminum valve cover decal texture reading "2JZ-GTE · 3.0 TWIN TURBO" */
function createValveCoverTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 192
  const ctx = c.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 512, 192)
  grad.addColorStop(0, '#cfd6e0')
  grad.addColorStop(0.5, '#eef2f7')
  grad.addColorStop(1, '#9ca6b5')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 192)

  // Raised machined ribs
  ctx.fillStyle = '#1b202b'
  ctx.fillRect(24, 18, 464, 14)
  ctx.fillRect(24, 160, 464, 14)

  // Iconic red badge stripe
  ctx.fillStyle = '#c81e2c'
  ctx.fillRect(28, 60, 456, 72)
  ctx.strokeStyle = '#e5e9f0'
  ctx.lineWidth = 4
  ctx.strokeRect(28, 60, 456, 72)

  ctx.fillStyle = '#f7f3e8'
  ctx.font = '800 34px "JetBrains Mono", monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('2JZ-GTE · 3.0L', 256, 86)
  ctx.fillStyle = '#ffc93c'
  ctx.font = '700 18px "JetBrains Mono", monospace'
  ctx.fillText('TWIN TURBO · VVTi', 256, 118)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Interactive procedural Three.js cinematic close-up of a retro 1994 Toyota Supra MKIV (JZA80)
 * front end with a sculpted opening clamshell hood, hydraulic struts, FMIC intercooler,
 * dual smoked headlights, and glowing inline-6 2JZ-GTE engine bay driven by scroll progress.
 */
export function SupraHoodScene({
  progress,
  accentColor = '#ffc93c',
  compact = false,
}: SupraHoodSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  const stateRef = useRef({
    targetProgress: progress,
    smoothProgress: progress,
    accentHex: accentColor,
  })

  useEffect(() => {
    stateRef.current.targetProgress = clamp(progress)
  }, [progress])

  useEffect(() => {
    stateRef.current.accentHex = accentColor
  }, [accentColor])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setWebglFailed(true)
      return
    }

    const w = container.clientWidth || 720
    const h = container.clientHeight || 340

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100)
    camera.position.set(2.8, 1.55, 5.45)

    renderer.setSize(w, h)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18
    container.appendChild(renderer.domElement)

    // Studio JDM garage lighting
    scene.add(new THREE.HemisphereLight('#c4d9ff', '#161426', 0.85))
    const keyLight = new THREE.DirectionalLight('#fff2d6', 2.4)
    keyLight.position.set(5, 7, 6)
    scene.add(keyLight)

    const rimLeft = new THREE.DirectionalLight('#3b82f6', 1.8)
    rimLeft.position.set(-7, 3, -3)
    scene.add(rimLeft)

    const rimRight = new THREE.DirectionalLight('#ff4d6d', 1.0)
    rimRight.position.set(6, 2, -5)
    scene.add(rimRight)

    // Engine bay work-light (powers up as hood opens!)
    const bayLight = new THREE.PointLight('#ffc93c', 0, 9.5, 1.4)
    bayLight.position.set(0, 0.95, 1.15)
    scene.add(bayLight)

    const bayAccent = new THREE.PointLight(stateRef.current.accentHex, 0, 7.5, 1.6)
    bayAccent.position.set(0, 0.72, 1.75)
    scene.add(bayAccent)

    // Car root group
    const car = new THREE.Group()
    car.position.y = -0.35
    scene.add(car)

    // Subtle reflective dark tarmac pedestal plane underneath the front nose
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 14),
      new THREE.MeshStandardMaterial({
        color: '#0a0d1c',
        metalness: 0.72,
        roughness: 0.28,
        transparent: true,
        opacity: 0.65,
      }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.set(0, -0.84, 1.0)
    car.add(floor)

    // Classic JZA80 Materials — Renaissance Red clearcoat body!
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: '#c91b2a',
      metalness: 0.55,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: '#12151f',
      metalness: 0.45,
      roughness: 0.48,
    })
    const bayMat = new THREE.MeshStandardMaterial({
      color: '#0b0e18',
      metalness: 0.62,
      roughness: 0.45,
    })
    const alloyMat = new THREE.MeshStandardMaterial({
      color: '#cfd6e0',
      metalness: 0.88,
      roughness: 0.2,
    })
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#e5a93c',
      metalness: 0.82,
      roughness: 0.28,
    })

    // Recessed Engine Bay Tub
    const bayBase = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.55, 2.55), bayMat)
    bayBase.position.set(0, -0.32, 0.72)
    car.add(bayBase)

    // Left & Right Sculpted Front Fenders (framing the bay cleanly)
    const fenderGeo = new THREE.BoxGeometry(0.42, 0.76, 2.76)
    const fenderL = new THREE.Mesh(fenderGeo, paintMat)
    fenderL.position.set(-1.76, -0.18, 0.85)
    fenderL.rotation.x = 0.075
    car.add(fenderL)

    const fenderR = new THREE.Mesh(fenderGeo, paintMat)
    fenderR.position.set(1.76, -0.18, 0.85)
    fenderR.rotation.x = 0.075
    car.add(fenderR)

    // Windshield Cowl + Swept A-Pillar Roofline Silhouette (gives unmistakable Supra MKIV rear cue!)
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.34, 0.52), darkTrimMat)
    cowl.position.set(0, 0.28, -0.58)
    car.add(cowl)

    const windshield = new THREE.Mesh(
      new THREE.PlaneGeometry(3.46, 1.38),
      new THREE.MeshPhysicalMaterial({
        color: '#0e172a',
        metalness: 0.85,
        roughness: 0.06,
        clearcoat: 1.0,
      }),
    )
    windshield.position.set(0, 0.76, -1.06)
    windshield.rotation.x = -0.92
    car.add(windshield)

    // Wide Curved Supra MKIV Front Bumper Fascia + Smiling Lower Intercooler Opening
    const bumperTop = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.3, 0.55), paintMat)
    bumperTop.position.set(0, -0.12, 2.34)
    bumperTop.rotation.x = 0.16
    car.add(bumperTop)

    const bumperSideL = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.48), paintMat)
    bumperSideL.position.set(-1.6, -0.46, 2.32)
    car.add(bumperSideL)
    const bumperSideR = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.48), paintMat)
    bumperSideR.position.set(1.6, -0.46, 2.32)
    car.add(bumperSideR)

    // Aggressive front lip splitter
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(4.06, 0.1, 0.72), darkTrimMat)
    splitter.position.set(0, -0.74, 2.36)
    car.add(splitter)

    // Front-Mount Intercooler (FMIC) core visible behind wide Supra bumper mouth!
    const fmicGroup = new THREE.Group()
    fmicGroup.position.set(0, -0.46, 2.18)
    car.add(fmicGroup)
    const fmicCore = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.44, 0.18),
      new THREE.MeshStandardMaterial({ color: '#9ca8b8', metalness: 0.88, roughness: 0.34 }),
    )
    fmicGroup.add(fmicCore)
    for (let i = -3; i <= 3; i++) {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(2.12, 0.018, 0.2),
        darkTrimMat,
      )
      fin.position.y = i * 0.055
      fmicGroup.add(fin)
    }
    // Intercooler end-tank pipes
    const icPipeL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 16), alloyMat)
    icPipeL.rotation.z = Math.PI / 2
    icPipeL.position.set(-1.26, -0.42, 2.04)
    car.add(icPipeL)
    const icPipeR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 16), alloyMat)
    icPipeR.rotation.z = Math.PI / 2
    icPipeR.position.set(1.26, -0.42, 2.04)
    car.add(icPipeR)

    // Iconic Toyota Supra MKIV Multi-Projector Smoked Headlights (left & right!)
    const buildHeadlight = (side: -1 | 1) => {
      const grp = new THREE.Group()
      grp.position.set(side * 1.44, -0.04, 2.52)
      grp.rotation.y = side * -0.15
      grp.rotation.x = 0.16

      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.26, 0.22), darkTrimMat)
      grp.add(housing)

      // Triple projector lens barrels inside smoked cover
      for (const ox of [-0.26, 0, 0.26]) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.085, 0.014, 12, 24),
          new THREE.MeshStandardMaterial({
            color: '#fff4cc',
            emissive: '#ffc93c',
            emissiveIntensity: ox === 0 ? 1.8 : 0.75,
          }),
        )
        ring.position.set(ox, 0, 0.115)
        grp.add(ring)

        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.06, 16, 16),
          new THREE.MeshStandardMaterial({
            color: '#ffffff',
            emissive: '#ffefc2',
            emissiveIntensity: ox === 0 ? 2.4 : 1.0,
          }),
        )
        bulb.position.set(ox, 0, 0.09)
        grp.add(bulb)
      }

      // Smoked polycarbonate lens cover
      const cover = new THREE.Mesh(
        new THREE.BoxGeometry(0.94, 0.28, 0.05),
        new THREE.MeshPhysicalMaterial({
          color: '#dce8ff',
          transparent: true,
          opacity: 0.28,
          roughness: 0.08,
          metalness: 0.1,
          clearcoat: 1.0,
        }),
      )
      cover.position.z = 0.14
      grp.add(cover)

      return grp
    }
    car.add(buildHeadlight(-1))
    car.add(buildHeadlight(1))

    // Visible front tires peeking inside lower fender arches for silhouette grounding
    const wheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.34, 24)
    wheelGeo.rotateZ(Math.PI / 2)
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#141720', roughness: 0.85 })
    const rimMat = new THREE.MeshStandardMaterial({ color: '#a8b0be', metalness: 0.9, roughness: 0.22 })
    for (const side of [-1, 1]) {
      const tire = new THREE.Mesh(wheelGeo, wheelMat)
      tire.position.set(side * 1.92, -0.34, 1.38)
      car.add(tire)
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.36, 16), rimMat)
      rim.rotation.z = Math.PI / 2
      rim.position.set(side * 1.92, -0.34, 1.38)
      car.add(rim)
    }

    // =========================================================================
    // DETAILED INLINE-6 2JZ-GTE ENGINE BAY
    // =========================================================================
    const engine = new THREE.Group()
    engine.position.set(0, -0.06, 0.72)
    car.add(engine)

    // Cast iron engine block
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.54, 1.9), darkTrimMat)
    block.position.y = -0.18
    engine.add(block)

    // Iconic Twin-Cam Valve Cover with "2JZ-GTE · 3.0L" top badge plate
    const vcTex = createValveCoverTexture()
    const vcBody = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.24, 1.76), alloyMat)
    vcBody.position.set(0, 0.15, 0)
    engine.add(vcBody)

    const vcDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(1.66, 0.62),
      new THREE.MeshStandardMaterial({ map: vcTex, metalness: 0.45, roughness: 0.25 }),
    )
    vcDecal.rotation.x = -Math.PI / 2
    vcDecal.rotation.z = Math.PI / 2
    vcDecal.position.set(0, 0.276, 0)
    engine.add(vcDecal)

    // 6 Polished Intake Plenum Runners (left side)
    const intakePlenum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 1.56, 20),
      alloyMat,
    )
    intakePlenum.rotation.x = Math.PI / 2
    intakePlenum.position.set(-0.66, 0.22, 0.04)
    engine.add(intakePlenum)

    for (let i = 0; i < 6; i++) {
      const runner = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.36, 12), alloyMat)
      runner.rotation.z = Math.PI / 2
      runner.position.set(-0.46, 0.2, -0.62 + i * 0.25)
      engine.add(runner)
    }

    // Gleaming Twin/Big Turbo Compressor Housing & Cone Air Filter (right side!)
    const turboShell = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.1, 16, 28),
      alloyMat,
    )
    turboShell.position.set(0.78, 0.2, 0.35)
    turboShell.rotation.y = Math.PI / 2
    engine.add(turboShell)

    const turboCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.24, 18),
      brassMat,
    )
    turboCore.rotation.z = Math.PI / 2
    turboCore.position.set(0.78, 0.2, 0.35)
    engine.add(turboCore)

    const coneFilter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.21, 0.38, 20),
      new THREE.MeshStandardMaterial({ color: '#e04f6e', roughness: 0.72 }),
    )
    coneFilter.rotation.x = Math.PI / 2
    coneFilter.position.set(0.84, 0.2, 0.92)
    engine.add(coneFilter)

    // Radiator + Polished Upper Charge Pipe across the front edge
    const radiator = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 0.14), alloyMat)
    radiator.position.set(0, -0.02, 1.18)
    engine.add(radiator)

    const chargePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1.5, 16), alloyMat)
    chargePipe.rotation.z = Math.PI / 2
    chargePipe.position.set(0, 0.16, 1.02)
    engine.add(chargePipe)

    // Gold/Amber Aftermarket Strut Tower Bar spanning engine bay (sits cleanly beneath closed hood)
    const strutBar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.075, 0.1), brassMat)
    strutBar.position.set(0, 0.3, -0.26)
    engine.add(strutBar)

    for (const side of [-1, 1]) {
      const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.12, 16), darkTrimMat)
      mount.position.set(side * 1.48, 0.25, -0.26)
      engine.add(mount)
    }

    // =========================================================================
    // HINGED CLAMSHELL HOOD + DUAL HYDRAULIC STRUTS
    // =========================================================================
    const hoodPivot = new THREE.Group()
    // Rear cowl hinge edge (elevated slightly so closed hood clears valve cover & strut bar!)
    hoodPivot.position.set(0, 0.36, -0.34)
    car.add(hoodPivot)

    const hoodMesh = new THREE.Mesh(buildSupraHoodGeometry(), paintMat)
    hoodPivot.add(hoodMesh)

    // Dual subtle dark hood vents / twin heat extractors on top of sculpted MKIV hood
    const ventMat = new THREE.MeshStandardMaterial({ color: '#0e1118', roughness: 0.6, metalness: 0.3 })
    for (const side of [-1, 1]) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.36), ventMat)
      vent.position.set(side * 0.72, 0.072, 1.38)
      vent.rotation.x = 0.13
      hoodPivot.add(vent)
    }

    // Hydraulic struts connecting fender rail to open hood underside
    const strutL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 1.0, 10), alloyMat)
    const strutR = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 1.0, 10), alloyMat)
    car.add(strutL)
    car.add(strutR)

    const updateStrut = (strut: THREE.Mesh, side: -1 | 1, hoodAngle: number) => {
      const base = new THREE.Vector3(side * 1.46, 0.12, 0.96)
      const localAttach = new THREE.Vector3(side * 1.46, -0.05, 1.24)
      localAttach.applyAxisAngle(new THREE.Vector3(1, 0, 0), hoodAngle)
      localAttach.add(hoodPivot.position)

      const dir = new THREE.Vector3().subVectors(localAttach, base)
      const len = Math.max(0.05, dir.length())
      strut.position.copy(base).addScaledVector(dir, 0.5)
      strut.scale.set(1, len, 1)
      strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
      strut.visible = hoodAngle < -0.06
    }

    const onResize = () => {
      if (!container) return
      const nw = container.clientWidth || 720
      const nh = container.clientHeight || 340
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
    }
    window.addEventListener('resize', onResize)

    let rafId = 0
    const clock = new THREE.Clock()
    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const t = clock.getElapsedTime()
      const s = stateRef.current
      s.smoothProgress += (s.targetProgress - s.smoothProgress) * 0.11
      const p = s.smoothProgress

      // Hood opens dramatically from 0.05 -> 0.34 to an iconic ~45° showroom angle
      const hoodOpen = easeOutCubic((p - 0.05) / 0.29)
      const hoodAngle = -hoodOpen * 0.78
      hoodPivot.rotation.x = hoodAngle
      updateStrut(strutL, -1, hoodAngle)
      updateStrut(strutR, 1, hoodAngle)

      // Subtle breathing idle rev micro-vibe on the 2JZ engine block
      engine.position.y = -0.06 + Math.sin(t * 26) * 0.004 * hoodOpen

      // Cinematic close-up camera framing keeping splitter, tires, glowing 2JZ bay & open hood unclipped
      const camMove = easeInOutQuad(p)
      const camX = THREE.MathUtils.lerp(3.3, 1.35, camMove) + Math.sin(t * 0.38) * 0.14
      const camY = THREE.MathUtils.lerp(1.42, 2.72, camMove) + Math.cos(t * 0.32) * 0.05
      const camZ = THREE.MathUtils.lerp(6.55, 6.75, camMove)
      camera.position.set(camX, camY, camZ)
      camera.lookAt(0, THREE.MathUtils.lerp(-0.22, 0.22, camMove), 0.78)

      // Engine-bay light powers up smoothly as hood rises
      bayLight.intensity = hoodOpen * 5.2
      bayAccent.color.set(s.accentHex)
      bayAccent.intensity = hoodOpen * 3.6 + Math.sin(t * 2.4) * 0.35 * hoodOpen

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement)
    }
  }, [])

  if (webglFailed) {
    return (
      <div className="flex h-[220px] w-full items-center justify-center rounded-3xl border border-white/15 bg-[#121633]/80 font-mono text-xs text-[#ffc93c]">
        Supra MKIV · 2JZ-GTE Bay (WebGL unavailable)
      </div>
    )
  }

  return (
    <div
      ref={mountRef}
      className={`relative w-full ${compact ? 'h-[210px] sm:h-[250px]' : 'h-[260px] xl:h-[300px]'}`}
      aria-label="Interactive 3D Toyota Supra MKIV hood opening revealing a glowing 2JZ engine bay"
    />
  )
}
