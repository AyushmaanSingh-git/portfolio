import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { HERO_MODEL_GLB_URL } from '../data/portfolio'

interface AyushmaanHero3DProps {
  isNight: boolean
  compact?: boolean
}

/**
 * Interactive 3D Hero centerpiece of Ayushmaan Singh.
 * - Default mode: realistic 3D-lit bust render (`/images/ayushmaan-bust.png`)
 *   framed cleanly inside a frosted midnight collector card with cursor-linked
 *   3D tilt, moving glass sheen, and parallax depth tags.
 * - Upgrade slot: drop a real 360° `.glb` at `public/models/ayushmaan.glb` and
 *   set `HERO_MODEL_GLB_URL = '/models/ayushmaan.glb'` in `src/data/portfolio.ts`.
 */
export function AyushmaanHero3D({ isNight, compact = false }: AyushmaanHero3DProps) {
  const glbMountRef = useRef<HTMLDivElement | null>(null)
  const [glbReady, setGlbReady] = useState(false)

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 120, damping: 18 })
  const sy = useSpring(my, { stiffness: 120, damping: 18 })

  const rotateY = useTransform(sx, [-0.5, 0.5], [-12, 12])
  const rotateX = useTransform(sy, [-0.5, 0.5], [9, -9])
  const imgShiftX = useTransform(sx, [-0.5, 0.5], [-8, 8])
  const imgShiftY = useTransform(sy, [-0.5, 0.5], [-5, 5])
  const glareX = useTransform(sx, [-0.5, 0.5], ['18%', '82%'])
  const glareY = useTransform(sy, [-0.5, 0.5], ['18%', '82%'])
  const badgeShiftX = useTransform(sx, [-0.5, 0.5], [16, -16])
  const badgeShiftY = useTransform(sy, [-0.5, 0.5], [12, -12])

  const glareBg = useTransform(
    [glareX, glareY],
    ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(180,218,255,0.22), transparent 55%)`,
  )

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5)
      my.set(e.clientY / window.innerHeight - 0.5)
    }
    const onLeave = () => {
      mx.set(0)
      my.set(0)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
    }
  }, [mx, my])

  // Real .glb loader when HERO_MODEL_GLB_URL is configured
  useEffect(() => {
    if (!HERO_MODEL_GLB_URL || !glbMountRef.current) return
    let cancelled = false
    let rafId = 0
    let rendererDispose: (() => void) | null = null

    ;(async () => {
      try {
        const THREE = await import('three')
        const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
        if (cancelled || !glbMountRef.current) return

        const el = glbMountRef.current
        const w = el.clientWidth || 360
        const h = el.clientHeight || 460
        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 100)
        camera.position.set(0, 0.4, 3.6)

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
        renderer.setSize(w, h)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        el.innerHTML = ''
        el.appendChild(renderer.domElement)

        scene.add(new THREE.HemisphereLight('#dce8ff', '#241c38', 1.25))
        const key = new THREE.DirectionalLight('#fff2d6', 2.4)
        key.position.set(3, 5, 4)
        scene.add(key)
        const rim = new THREE.DirectionalLight('#5f87ff', 1.6)
        rim.position.set(-4, 2, -4)
        scene.add(rim)

        const loader = new GLTFLoader()
        loader.load(
          HERO_MODEL_GLB_URL!,
          (gltf) => {
            if (cancelled) return
            const root = gltf.scene
            const box = new THREE.Box3().setFromObject(root)
            const size = box.getSize(new THREE.Vector3())
            const center = box.getCenter(new THREE.Vector3())
            const scale = 2.0 / Math.max(size.x, size.y, size.z, 0.001)
            root.scale.setScalar(scale)
            root.position.sub(center.multiplyScalar(scale))
            scene.add(root)
            setGlbReady(true)

            const clock = new THREE.Clock()
            const loop = () => {
              rafId = window.requestAnimationFrame(loop)
              const t = clock.getElapsedTime()
              root.rotation.y = Math.sin(t * 0.45) * 0.42 + mx.get() * 0.9
              root.rotation.x = my.get() * 0.25
              renderer.render(scene, camera)
            }
            loop()
          },
          undefined,
          () => setGlbReady(false),
        )

        rendererDispose = () => {
          renderer.dispose()
          if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement)
        }
      } catch {
        setGlbReady(false)
      }
    })()

    return () => {
      cancelled = true
      window.cancelAnimationFrame(rafId)
      if (rendererDispose) rendererDispose()
    }
  }, [mx, my])

  const cardSize = compact
    ? 'h-[300px] w-[235px]'
    : 'h-[450px] w-[345px] xl:h-[490px] xl:w-[375px]'

  return (
    <div
      className="relative flex select-none items-center justify-center [perspective:1200px]"
      aria-label="Interactive 3D bust showcase of Ayushmaan Singh"
    >
      {/* Ambient midnight blue/amber aura behind card */}
      <div
        className={`pointer-events-none absolute left-1/2 top-1/2 h-[86%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-700 ${
          isNight
            ? 'bg-[radial-gradient(circle,rgba(30,115,255,0.34)_0%,rgba(255,201,60,0.12)_52%,rgba(13,16,38,0)_76%)]'
            : 'bg-[radial-gradient(circle,rgba(255,201,60,0.38)_0%,rgba(30,115,255,0.14)_52%,rgba(255,255,255,0)_76%)]'
        }`}
      />

      {HERO_MODEL_GLB_URL && (
        <div
          ref={glbMountRef}
          className={`relative z-20 ${cardSize} ${glbReady ? 'block' : 'hidden'}`}
        />
      )}

      {!glbReady && (
        <motion.div
          style={{ rotateY, rotateX, transformStyle: 'preserve-3d' }}
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
          className={`relative z-20 overflow-hidden rounded-[2.2rem] border border-white/22 bg-gradient-to-b from-[#17214a]/62 via-[#0f1636]/72 to-[#090d22]/90 shadow-[0_32px_70px_rgba(0,0,0,0.65)] backdrop-blur-md ${cardSize}`}
        >
          {/* Subtle top/corner rim glow inside glass frame */}
          <div className="pointer-events-none absolute inset-0 rounded-[2.2rem] ring-1 ring-inset ring-white/15" />

          {/* Moving cursor-linked specular glass sheen */}
          <motion.div
            style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 z-20"
          />

          {/* Subtle top spec label */}
          <div className="pointer-events-none absolute left-4 top-4 z-30 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#3b82f6] shadow-[0_0_8px_#3b82f6]" />
            <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#e6eaf5]/85">
              B.TECH CSE · GEU
            </span>
          </div>

          {/* Parallax stylized 3D bust centered cleanly inside glass card */}
          <motion.img
            src="/images/ayushmaan-bust.png"
            alt="Ayushmaan Singh stylized 3D character"
            draggable={false}
            style={{ x: imgShiftX, y: imgShiftY }}
            className="absolute bottom-[-6px] inset-x-0 z-10 mx-auto h-[93%] w-auto max-w-[108%] object-contain object-bottom drop-shadow-[0_18px_32px_rgba(0,0,0,0.55)]"
          />

          {/* Soft bottom gradient fade grounding torso into the card base */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-[#090d22]/92 via-[#090d22]/40 to-transparent" />
          <div className="pointer-events-none absolute bottom-4 left-5 z-30">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#ffc93c]">
              DEHRADUN · VARANASI
            </p>
          </div>
        </motion.div>
      )}

      {/* Subtle Floating Personal Depth Tags */}
      {!compact && (
        <>
          <motion.div
            style={{ x: badgeShiftX, y: badgeShiftY }}
            className="pointer-events-none absolute -left-8 top-[20%] z-30 rounded-full border border-[#ffc93c]/60 bg-[#0d1026]/85 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#ffc93c] shadow-xl backdrop-blur-sm"
          >
            DDN ⇄ VNS
          </motion.div>
          <motion.div
            style={{ x: badgeShiftX, y: badgeShiftY }}
            className="pointer-events-none absolute -right-10 top-[36%] z-30 rounded-full border border-white/25 bg-[#0d1026]/85 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#f7f3e8] shadow-xl backdrop-blur-sm"
          >
            C · PY · CSE
          </motion.div>
          <motion.div
            style={{ x: badgeShiftX, y: badgeShiftY }}
            className="pointer-events-none absolute -left-6 bottom-[18%] z-30 rounded-full border border-[#60a5fa]/65 bg-[#0d1026]/85 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#60a5fa] shadow-xl backdrop-blur-sm"
          >
            WX150 · BLUE
          </motion.div>
        </>
      )}
    </div>
  )
}
