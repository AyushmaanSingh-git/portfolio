import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { ZoomIn, Camera, RotateCcw, Aperture } from 'lucide-react'

interface SonyWx150ViewerProps {
  isNight: boolean
  /** Optional handler to open the live webcam shutter modal */
  onOpenCamera?: () => void
}

function makeRoundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const hw = w / 2
  const hh = h / 2
  s.moveTo(-hw + r, -hh)
  s.lineTo(hw - r, -hh)
  s.quadraticCurveTo(hw, -hh, hw, -hh + r)
  s.lineTo(hw, hh - r)
  s.quadraticCurveTo(hw, hh, hw - r, hh)
  s.lineTo(-hw + r, hh)
  s.quadraticCurveTo(-hw, hh, -hw, hh - r)
  s.lineTo(-hw, -hh + r)
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh)
  return s
}

/** High-DPI brushed metallic vibrant lava-blue front faceplate texture with real WX150 typography */
function createFrontTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 604
  const ctx = c.getContext('2d')!

  // Vibrant anodized Sony "Lava / Electric Blue" metallic gradient
  const grad = ctx.createLinearGradient(0, 0, 1024, 604)
  grad.addColorStop(0, '#298cff')
  grad.addColorStop(0.45, '#0b5cff')
  grad.addColorStop(0.85, '#073ec7')
  grad.addColorStop(1, '#042785')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1024, 604)

  // Glossy diagonal studio sheen band
  const sheen = ctx.createLinearGradient(120, 0, 740, 604)
  sheen.addColorStop(0, 'rgba(130, 212, 255, 0)')
  sheen.addColorStop(0.45, 'rgba(160, 224, 255, 0.22)')
  sheen.addColorStop(0.55, 'rgba(160, 224, 255, 0.08)')
  sheen.addColorStop(1, 'rgba(0, 20, 80, 0)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, 1024, 604)

  // Fine horizontal brushed aluminum grain lines
  ctx.strokeStyle = 'rgba(200,235,255,0.11)'
  for (let y = 0; y < 604; y += 3) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(1024, y)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(2,14,56,0.12)'
  for (let y = 1; y < 604; y += 5) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(1024, y)
    ctx.stroke()
  }

  // Crisp platinum-white SONY branding (matches real blue WX150!)
  ctx.fillStyle = '#f2f7ff'
  ctx.font = '800 50px "Space Grotesk", sans-serif'
  ctx.fillText('SONY', 56, 130)

  // Cyber-shot subtitle
  ctx.fillStyle = '#dbeafe'
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif'
  ctx.fillText('Cyber-shot', 56, 540)

  // 18.2 MP Exmor R badge (lower right corner)
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 24px "JetBrains Mono", monospace'
  ctx.fillText('18.2', 882, 505)
  ctx.font = '600 13px "JetBrains Mono", monospace'
  ctx.fillStyle = '#bfdbfe'
  ctx.fillText('MEGA PIXELS', 862, 526)
  ctx.fillText('Exmor R', 880, 546)

  // Small subtle personal vinyl stickers on corners
  const stickers = [
    { x: 66, y: 270, r: -0.14, text: 'DDN', bg: '#ffc93c', fg: '#0d1026' },
    { x: 108, y: 342, r: 0.12, text: 'VNS', bg: '#e04f6e', fg: '#fff8f2' },
    { x: 928, y: 120, r: 0.1, text: 'GE', bg: '#5549d6', fg: '#ffffff' },
  ]
  stickers.forEach((st) => {
    ctx.save()
    ctx.translate(st.x, st.y)
    ctx.rotate(st.r)
    ctx.fillStyle = '#fcf9f2'
    ctx.beginPath()
    ctx.roundRect(-42, -22, 84, 44, 10)
    ctx.fill()
    ctx.fillStyle = st.bg
    ctx.beginPath()
    ctx.roundRect(-36, -16, 72, 32, 7)
    ctx.fill()
    ctx.fillStyle = st.fg
    ctx.font = '800 20px "JetBrains Mono", monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(st.text, 0, 1)
    ctx.restore()
  })

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Authentic Sony G 10x Optical Zoom Lens bezel ring markings */
function createLensRingTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#12151e'
  ctx.fillRect(0, 0, 512, 512)

  // Concentric brushed anodized rings
  for (let r = 115; r < 252; r += 3) {
    ctx.strokeStyle = r % 6 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.4)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(256, 256, r, 0, Math.PI * 2)
    ctx.stroke()
  }

  // Sony G ring markings
  ctx.save()
  ctx.translate(256, 256)
  ctx.fillStyle = '#e5e9f0'
  ctx.font = '700 20px "JetBrains Mono", monospace'
  ctx.textAlign = 'center'
  ctx.fillText('SONY  G  LENS', 0, -198)
  ctx.fillStyle = '#ffc93c'
  ctx.font = '700 18px "JetBrains Mono", monospace'
  ctx.fillText('10× OPTICAL ZOOM', 0, 212)
  ctx.fillStyle = '#b8bfd6'
  ctx.font = '600 15px "JetBrains Mono", monospace'
  ctx.fillText('3.3–5.9 / 4.45–44.5', 0, -168)
  ctx.restore()

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Rear 3.0" Clear Photo LCD displaying pixel touge viewfinder + authentic HUD */
function createLcdTexture(bgSrc: string, zoomed: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 640
  c.height = 480
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#0d1026'
  ctx.fillRect(0, 0, 640, 480)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace

  const drawHud = () => {
    // Camera viewfinder HUD overlay
    ctx.fillStyle = 'rgba(0,0,0,0.35)'
    ctx.fillRect(0, 0, 640, 42)
    ctx.fillRect(0, 438, 640, 42)

    ctx.fillStyle = '#ffc93c'
    ctx.font = '700 18px "JetBrains Mono", monospace'
    ctx.fillText('iSCN', 18, 28)
    ctx.fillStyle = '#ffffff'
    ctx.fillText('18M  4:3', 84, 28)
    ctx.fillText(zoomed ? 'T 10.0×' : 'W 1.0×', 420, 28)

    // Battery icon
    ctx.strokeStyle = '#4ade80'
    ctx.lineWidth = 2.5
    ctx.strokeRect(566, 13, 44, 18)
    ctx.fillStyle = '#4ade80'
    ctx.fillRect(570, 17, 30, 10)
    ctx.fillRect(611, 18, 4, 8)

    // Center focus brackets
    ctx.strokeStyle = '#4ade80'
    ctx.lineWidth = 3
    const b = 34
    const x1 = 260, y1 = 190, x2 = 380, y2 = 290
    ctx.beginPath()
    ctx.moveTo(x1, y1 + b); ctx.lineTo(x1, y1); ctx.lineTo(x1 + b, y1)
    ctx.moveTo(x2 - b, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1 + b)
    ctx.moveTo(x1, y2 - b); ctx.lineTo(x1, y2); ctx.lineTo(x1 + b, y2)
    ctx.moveTo(x2 - b, y2); ctx.lineTo(x2, y2); ctx.lineTo(x2, y2 - b)
    ctx.stroke()

    ctx.fillStyle = '#f7f3e8'
    ctx.font = '600 17px "JetBrains Mono", monospace'
    ctx.fillText('1/125  F3.3  ISO 400', 18, 466)
    ctx.fillStyle = '#ffc93c'
    ctx.fillText('DSC_WX150.JPG', 462, 466)
    tex.needsUpdate = true
  }

  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.onload = () => {
    // Draw cropped preview (zoomed cuts in tighter like 10x optical zoom!)
    const iw = img.width
    const ih = img.height
    const crop = zoomed ? 0.52 : 1.0
    const sw = iw * crop
    const sh = ih * crop
    const sx = (iw - sw) * 0.65
    const sy = (ih - sh) * 0.62
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 640, 480)
    drawHud()
  }
  img.src = bgSrc
  drawHud()
  return tex
}

/**
 * Interactive procedural Three.js 3D model of the Sony Cyber-shot DSC-WX150
 * using accurate real-world proportions (95 x 56 x 22 mm).
 */
export function SonyWx150Viewer({ isNight, onOpenCamera }: SonyWx150ViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const [flashBurst, setFlashBurst] = useState(false)
  const [previewNight, setPreviewNight] = useState(isNight)

  const stateRef = useRef({
    targetRotY: -0.32,
    targetRotX: 0.14,
    rotY: -0.32,
    rotX: 0.14,
    dragging: false,
    lastX: 0,
    lastY: 0,
    autoSpin: true,
    zoomed: false,
    lensZ: 0,
  })
  const lcdMatRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const flashLightRef = useRef<THREE.PointLight | null>(null)

  useEffect(() => {
    setPreviewNight(isNight)
  }, [isNight])

  useEffect(() => {
    stateRef.current.zoomed = zoomed
  }, [zoomed])

  useEffect(() => {
    if (!lcdMatRef.current) return
    const src = previewNight ? '/images/hero-night-pixel.jpg' : '/images/hero-day-pixel.jpg'
    const oldTex = lcdMatRef.current.map
    lcdMatRef.current.map = createLcdTexture(src, zoomed)
    lcdMatRef.current.needsUpdate = true
    if (oldTex) oldTex.dispose()
  }, [previewNight, zoomed])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const w = container.clientWidth || 420
    const h = container.clientHeight || 340

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100)
    camera.position.set(0, 0.2, 8.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(w, h)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    container.appendChild(renderer.domElement)

    // Studio 3-point soft lighting tuned for vibrant metallic lava-blue shell
    const hemi = new THREE.HemisphereLight('#dcecff', '#14224a', 1.35)
    scene.add(hemi)
    const key = new THREE.DirectionalLight('#fff6e5', 2.6)
    key.position.set(5, 6, 7)
    scene.add(key)
    const rim = new THREE.DirectionalLight('#4da6ff', 2.1)
    rim.position.set(-6, 3, -5)
    scene.add(rim)
    const fill = new THREE.DirectionalLight('#38bdf8', 0.95)
    fill.position.set(4, -3, -4)
    scene.add(fill)

    const flashLight = new THREE.PointLight('#fffdf0', 0, 14)
    flashLight.position.set(-1.55, 0.85, 1.4)
    scene.add(flashLight)
    flashLightRef.current = flashLight

    // Camera assembly root
    const rig = new THREE.Group()
    scene.add(rig)

    // Exact DSC-WX150 proportions: 95 x 56 x 22 mm -> 4.75 x 2.80 x 1.10
    const W = 4.75, H = 2.8, D = 1.1
    const bodyShape = makeRoundedRectShape(W, H, 0.34)
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: D - 0.16,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 5,
    })
    bodyGeo.center()

    // Vibrant electric / "lava blue" glossy anodized aluminum chassis (Sony WX150 Blue!)
    const lavaBlueMat = new THREE.MeshPhysicalMaterial({
      color: '#0a5cff',
      metalness: 0.76,
      roughness: 0.2,
      clearcoat: 0.95,
      clearcoatRoughness: 0.12,
      emissive: '#052a94',
      emissiveIntensity: 0.22,
    })
    // Brushed silver-chrome trim (lens collar, shutter button, wheel)
    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#d8dee8',
      metalness: 0.86,
      roughness: 0.2,
    })
    const darkAnodized = new THREE.MeshStandardMaterial({
      color: '#0c1c42',
      metalness: 0.65,
      roughness: 0.3,
    })
    const body = new THREE.Mesh(bodyGeo, lavaBlueMat)
    rig.add(body)

    // Front brushed lava-blue faceplate decal
    const frontTex = createFrontTexture()
    const frontPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(W - 0.12, H - 0.12),
      new THREE.MeshPhysicalMaterial({
        map: frontTex,
        metalness: 0.56,
        roughness: 0.24,
        clearcoat: 0.85,
        clearcoatRoughness: 0.16,
      }),
    )
    frontPlate.position.z = D / 2 + 0.006
    rig.add(frontPlate)

    // Back deep cobalt-navy matte bezel plate
    const backPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(W - 0.08, H - 0.08),
      new THREE.MeshStandardMaterial({ color: '#0a1f52', metalness: 0.38, roughness: 0.45 }),
    )
    backPlate.position.z = -D / 2 - 0.006
    backPlate.rotation.y = Math.PI
    rig.add(backPlate)

    // Built-in Xenon Flash (front top-left when facing camera)
    const flashWin = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.34, 0.06),
      new THREE.MeshStandardMaterial({
        color: '#eef2ff',
        metalness: 0.3,
        roughness: 0.15,
        emissive: '#ffffff',
        emissiveIntensity: 0.12,
      }),
    )
    flashWin.position.set(-1.52, 0.92, D / 2 + 0.02)
    rig.add(flashWin)

    // AF Illuminator tiny LED lamp
    const afLed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16),
      new THREE.MeshStandardMaterial({ color: '#ffad42', emissive: '#ff9020', emissiveIntensity: 0.45 }),
    )
    afLed.rotation.x = Math.PI / 2
    afLed.position.set(-0.78, 0.88, D / 2 + 0.02)
    rig.add(afLed)

    // Sony G 10x Optical Zoom Lens (front, shifted right of center as on real WX150)
    const lensGroup = new THREE.Group()
    lensGroup.position.set(0.45, -0.04, D / 2 + 0.01)
    rig.add(lensGroup)

    // Stationary outer brushed chrome collar
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(1.06, 1.12, 0.16, 48),
      chromeMat,
    )
    collar.rotation.x = Math.PI / 2
    collar.position.z = 0.08
    lensGroup.add(collar)

    // Telescoping Stage 1 barrel
    const barrel1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.97, 0.56, 48),
      darkAnodized,
    )
    barrel1.rotation.x = Math.PI / 2
    barrel1.position.z = 0.08
    lensGroup.add(barrel1)

    // Telescoping Stage 2 barrel (extends forward on 10x Zoom!)
    const barrel2Group = new THREE.Group()
    lensGroup.add(barrel2Group)
    const barrel2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.86, 0.62, 48),
      chromeMat,
    )
    barrel2.rotation.x = Math.PI / 2
    barrel2.position.z = 0.1
    barrel2Group.add(barrel2)

    const lensRingTex = createLensRingTexture()
    const ringFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.84, 48),
      new THREE.MeshStandardMaterial({ map: lensRingTex, metalness: 0.45, roughness: 0.35 }),
    )
    ringFace.position.z = 0.415
    barrel2Group.add(ringFace)

    // Multicoated recessed glass optic
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(0.54, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshPhysicalMaterial({
        color: '#0e1e48',
        metalness: 0.1,
        roughness: 0.06,
        reflectivity: 1,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
      }),
    )
    glass.rotation.x = Math.PI / 2
    glass.position.z = 0.04
    barrel2Group.add(glass)

    // Top controls: Shutter button + W/T Zoom Lever + Power button (left when facing front)
    const shutterCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.12, 32), darkAnodized)
    shutterCollar.position.set(-1.35, H / 2 + 0.06, 0.05)
    rig.add(shutterCollar)

    const shutterBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.18, 32), chromeMat)
    shutterBtn.position.set(-1.35, H / 2 + 0.1, 0.05)
    rig.add(shutterBtn)

    const powerBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: '#2b3242', emissive: '#22c55e', emissiveIntensity: 0.55 }),
    )
    powerBtn.position.set(-0.68, H / 2 + 0.05, 0.05)
    rig.add(powerBtn)

    // Rear 3.0" Clear Photo LCD Screen
    const lcdTex = createLcdTexture(
      previewNight ? '/images/hero-night-pixel.jpg' : '/images/hero-day-pixel.jpg',
      zoomed,
    )
    const lcdMat = new THREE.MeshStandardMaterial({
      map: lcdTex,
      roughness: 0.16,
      metalness: 0.1,
      emissive: '#ffffff',
      emissiveMap: lcdTex,
      emissiveIntensity: 0.38,
    })
    lcdMatRef.current = lcdMat
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.25), lcdMat)
    lcd.position.set(0.62, 0.02, -D / 2 - 0.014)
    lcd.rotation.y = Math.PI
    rig.add(lcd)

    // Rear red Movie Record button
    const recBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: '#e63946', emissive: '#b91c1c', emissiveIntensity: 0.5 }),
    )
    recBtn.rotation.x = Math.PI / 2
    recBtn.position.set(-1.42, 0.72, -D / 2 - 0.02)
    rig.add(recBtn)

    // Rear Control Wheel / D-Pad
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 32), chromeMat)
    wheel.rotation.x = Math.PI / 2
    wheel.position.set(-1.58, -0.35, -D / 2 - 0.02)
    rig.add(wheel)
    const okBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 24), darkAnodized)
    okBtn.rotation.x = Math.PI / 2
    okBtn.position.set(-1.58, -0.35, -D / 2 - 0.025)
    rig.add(okBtn)

    // Drag-to-orbit handlers
    const dom = renderer.domElement
    const onDown = (e: PointerEvent) => {
      stateRef.current.dragging = true
      stateRef.current.autoSpin = false
      stateRef.current.lastX = e.clientX
      stateRef.current.lastY = e.clientY
      dom.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (!stateRef.current.dragging) return
      const dx = e.clientX - stateRef.current.lastX
      const dy = e.clientY - stateRef.current.lastY
      stateRef.current.lastX = e.clientX
      stateRef.current.lastY = e.clientY
      stateRef.current.targetRotY += dx * 0.009
      stateRef.current.targetRotX = Math.max(-0.85, Math.min(0.85, stateRef.current.targetRotX + dy * 0.007))
    }
    const onUp = () => {
      stateRef.current.dragging = false
    }
    dom.addEventListener('pointerdown', onDown)
    dom.addEventListener('pointermove', onMove)
    dom.addEventListener('pointerup', onUp)
    dom.addEventListener('pointercancel', onUp)

    const onResize = () => {
      if (!container) return
      const nw = container.clientWidth || 420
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

      if (s.autoSpin && !s.dragging) {
        s.targetRotY = Math.sin(t * 0.42) * 0.58 - 0.12
        s.targetRotX = Math.cos(t * 0.35) * 0.12 + 0.1
      }
      s.rotY += (s.targetRotY - s.rotY) * 0.08
      s.rotX += (s.targetRotX - s.rotX) * 0.08
      rig.rotation.y = s.rotY
      rig.rotation.x = s.rotX
      rig.position.y = Math.sin(t * 1.1) * 0.06

      // Smooth telescoping Sony G lens extension
      const targetLens = s.zoomed ? 0.62 : 0.0
      s.lensZ += (targetLens - s.lensZ) * 0.12
      barrel1.position.z = 0.08 + s.lensZ * 0.55
      barrel2Group.position.z = s.lensZ

      // Flash decay
      if (flashLightRef.current && flashLightRef.current.intensity > 0.05) {
        flashLightRef.current.intensity *= 0.84
      }

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      dom.removeEventListener('pointerdown', onDown)
      dom.removeEventListener('pointermove', onMove)
      dom.removeEventListener('pointerup', onUp)
      dom.removeEventListener('pointercancel', onUp)
      renderer.dispose()
      if (dom.parentNode === container) container.removeChild(dom)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const triggerSnap = () => {
    setFlashBurst(true)
    if (flashLightRef.current) flashLightRef.current.intensity = 24
    setPreviewNight((v) => !v)
    window.setTimeout(() => setFlashBurst(false), 260)
  }

  const resetView = () => {
    stateRef.current.autoSpin = true
    stateRef.current.targetRotY = -0.32
    stateRef.current.targetRotX = 0.14
  }

  return (
    <div className="relative flex flex-col items-center">
      {/* Subtle flash pulse */}
      {flashBurst && (
        <div className="pointer-events-none absolute inset-0 z-20 rounded-3xl bg-white/55 blur-xl transition-opacity" />
      )}

      <div
        ref={mountRef}
        className="h-[290px] w-full max-w-[460px] cursor-grab touch-none active:cursor-grabbing sm:h-[340px]"
        aria-label="Interactive 3D Sony Cyber-shot DSC-WX150 camera — drag to rotate"
      />

      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setZoomed((v) => !v)}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold transition ${
            zoomed
              ? 'border-[#ffc93c] bg-[#ffc93c] text-[#0d1026]'
              : 'border-white/20 bg-white/5 text-[#e6eaf5] hover:border-[#ffc93c]'
          }`}
        >
          <ZoomIn className="h-3.5 w-3.5" />
          <span>{zoomed ? '10× Tele' : '10× Zoom'}</span>
        </button>

        <button
          type="button"
          onClick={triggerSnap}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] font-bold text-[#e6eaf5] transition hover:border-[#e04f6e] hover:text-[#ff94ab]"
        >
          <Camera className="h-3.5 w-3.5" />
          <span>Snap LCD</span>
        </button>

        {onOpenCamera && (
          <button
            type="button"
            onClick={onOpenCamera}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e04f6e] bg-[#e04f6e] px-4 py-1.5 font-mono text-[11px] font-extrabold text-white shadow-[0_0_18px_rgba(224,79,110,0.4)] transition hover:brightness-110 active:scale-95"
          >
            <Aperture className="h-3.5 w-3.5" />
            <span>Shutter · Take photo</span>
          </button>
        )}

        <button
          type="button"
          onClick={resetView}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-[11px] text-[#9aa3c2] transition hover:text-white"
          aria-label="Reset camera view"
          title="Auto-orbit"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="mt-2 font-mono text-[10px] tracking-wider text-[#9aa3c2]">
        Sony Cyber-shot DSC-WX150 (Blue) · 95×56×22 mm · drag 360° (see LCD on back)
      </p>
    </div>
  )
}
