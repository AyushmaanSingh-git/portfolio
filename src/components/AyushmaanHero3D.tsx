import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Box } from 'lucide-react'
import { HERO_MODEL_GLB_URL } from '../data/portfolio'

interface AyushmaanHero3DProps {
  isNight: boolean
  compact?: boolean
}

/**
 * Drop-in 3D Hero centerpiece slot for Ayushmaan Singh.
 * - Default mode: clean minimalist 3D model placeholder plinth so you can
 *   plug in your own sculpted `.glb` later without touching layout code.
 * - Drop-in activation: place your file at `public/models/ayushmaan.glb` and
 *   set `HERO_MODEL_GLB_URL = '/models/ayushmaan.glb'` in `src/data/portfolio.ts`.
 */
export function AyushmaanHero3D({ isNight, compact = false }: AyushmaanHero3DProps) {
  const glbMountRef = useRef<HTMLDivElement | null>(null)
  const [glbReady, setGlbReady] = useState(false)

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 120, damping: 18 })
  const sy = useSpring(my, { stiffness: 120, damping: 18 })

  const rotateY = useTransform(sx, [-0.5, 0.5], [-10, 10])
  const rotateX = useTransform(sy, [-0.5, 0.5], [7, -7])
  const badgeShiftX = useTransform(sx, [-0.5, 0.5], [14, -14])
  const badgeShiftY = useTransform(sy, [-0.5, 0.5], [10, -10])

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

  const boxSize = compact
    ? 'h-[260px] w-[220px]'
    : 'h-[430px] w-[320px] xl:h-[470px] xl:w-[350px]'

  return (
    <div
      className="relative flex select-none items-center justify-center [perspective:1100px]"
      aria-label="3D model placeholder slot for Ayushmaan Singh"
    >
      {/* Subtle ambient backlight */}
      <div
        className={`pointer-events-none absolute left-1/2 top-1/2 h-[82%] w-[86%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-700 ${
          isNight
            ? 'bg-[radial-gradient(circle,rgba(30,115,255,0.28)_0%,rgba(255,201,60,0.1)_52%,rgba(13,16,38,0)_76%)]'
            : 'bg-[radial-gradient(circle,rgba(255,201,60,0.34)_0%,rgba(30,115,255,0.12)_52%,rgba(255,255,255,0)_76%)]'
        }`}
      />

      {HERO_MODEL_GLB_URL && (
        <div
          ref={glbMountRef}
          className={`relative z-20 ${boxSize} ${glbReady ? 'block' : 'hidden'}`}
        />
      )}

      {!glbReady && (
        <motion.div
          style={{ rotateY, rotateX, transformStyle: 'preserve-3d' }}
          className={`relative z-20 flex flex-col items-center justify-between overflow-hidden rounded-[2rem] border border-dashed border-[#f7f3e8]/32 bg-[#0d122d]/58 p-6 text-center shadow-[0_26px_60px_rgba(0,0,0,0.52)] backdrop-blur-md ${boxSize}`}
        >
          {/* Corner registration ticks */}
          <span className="absolute left-3.5 top-3.5 h-3.5 w-3.5 border-l-2 border-t-2 border-[#ffc93c]/70" />
          <span className="absolute right-3.5 top-3.5 h-3.5 w-3.5 border-r-2 border-t-2 border-[#ffc93c]/70" />
          <span className="absolute bottom-3.5 left-3.5 h-3.5 w-3.5 border-b-2 border-l-2 border-[#ffc93c]/70" />
          <span className="absolute bottom-3.5 right-3.5 h-3.5 w-3.5 border-b-2 border-r-2 border-[#ffc93c]/70" />

          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.22em] text-[#ffc93c]">
            3D MODEL SLOT
          </span>

          {/* Minimalist spinning wireframe turntable centerpiece */}
          <div className="relative flex flex-col items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              className="absolute h-28 w-28 rounded-full border border-dashed border-[#3b82f6]/45"
            />
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-[#3b82f6]/60 bg-[#0b2a73]/35 shadow-[0_0_28px_rgba(30,115,255,0.32)]"
            >
              <Box className="h-9 w-9 text-[#60a5fa]" strokeWidth={1.6} />
            </motion.div>
            {/* Elliptical turntable pedestal */}
            <div className="mt-5 h-3 w-36 rounded-[100%] border border-[#ffc93c]/35 bg-[#3b82f6]/12 shadow-[0_0_18px_rgba(59,130,246,0.28)]" />
          </div>

          <div className="space-y-1.5">
            <p className="font-display text-lg font-bold tracking-tight text-[#f7f3e8]">
              Your 3D model here
            </p>
            <p className="font-mono text-[10px] leading-relaxed text-[#b8bfd6]">
              Drop a <code className="rounded bg-white/10 px-1 py-0.5 text-[#ffc93c]">.glb</code> at{' '}
              <code className="rounded bg-white/10 px-1 py-0.5 text-[#e6eaf5]">public/models/ayushmaan.glb</code>
            </p>
          </div>
        </motion.div>
      )}

      {/* Subtle Floating Personal Tags */}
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
