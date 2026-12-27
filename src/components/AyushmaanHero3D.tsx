import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { HERO_MODEL_GLB_URL } from '../data/portfolio'

interface AyushmaanHero3DProps {
  isNight: boolean
  /** Compact sizing for mobile hero */
  compact?: boolean
}

/**
 * Interactive 3D Hero centerpiece of Ayushmaan Singh.
 * - Default mode: high-craft stylized 3D character render (`/images/ayushmaan-3d.png`)
 *   floating in front of the JDM pixel-art background with cursor-linked 3D tilt,
 *   depth shadows, and gentle idle breathing.
 * - Drop-in upgrade: set `HERO_MODEL_GLB_URL = '/models/ayushmaan.glb'` in
 *   `src/data/portfolio.ts` to auto-switch to a live 360° Three.js GLB sculpt.
 */
export function AyushmaanHero3D({ isNight, compact = false }: AyushmaanHero3DProps) {
  const glbMountRef = useRef<HTMLDivElement | null>(null)
  const [glbReady, setGlbReady] = useState(false)

  // Normalized cursor parallax (-0.5 .. +0.5)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 120, damping: 18 })
  const sy = useSpring(my, { stiffness: 120, damping: 18 })

  const rotateY = useTransform(sx, [-0.5, 0.5], [-16, 16])
  const rotateX = useTransform(sy, [-0.5, 0.5], [10, -10])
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

  // Optional real .glb loader when HERO_MODEL_GLB_URL is configured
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

  const heightClass = compact
    ? 'h-[260px] sm:h-[320px]'
    : 'h-[58svh] max-h-[540px] min-h-[340px]'

  return (
    <div
      className="relative flex select-none items-end justify-center [perspective:1100px]"
      aria-label="3D stylized character model of Ayushmaan Singh"
    >
      {/* Subtle colored ambient backlight behind the figure so he pops cleanly off the pixel touge */}
      <div
        className={`pointer-events-none absolute left-1/2 top-1/2 h-[72%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-700 ${
          isNight
            ? 'bg-[radial-gradient(circle,rgba(95,135,255,0.38)_0%,rgba(255,201,60,0.16)_52%,rgba(13,16,38,0)_76%)]'
            : 'bg-[radial-gradient(circle,rgba(255,201,60,0.42)_0%,rgba(255,244,214,0.22)_50%,rgba(255,255,255,0)_76%)]'
        }`}
      />

      {/* Optional GLB mount */}
      {HERO_MODEL_GLB_URL && (
        <div
          ref={glbMountRef}
          className={`relative z-20 ${heightClass} w-[360px] ${glbReady ? 'block' : 'hidden'}`}
        />
      )}

      {/* Default Stylized 3D Vinyl Figurine Layer */}
      {!glbReady && (
        <motion.div
          style={{ rotateY, rotateX, transformStyle: 'preserve-3d' }}
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-20"
        >
          <img
            src="/images/ayushmaan-3d.png"
            alt="3D stylized character of Ayushmaan Singh holding a silver Sony compact camera"
            draggable={false}
            className={`${heightClass} w-auto object-contain object-bottom transition-[filter] duration-500`}
            style={{
              filter: isNight
                ? 'drop-shadow(0 26px 42px rgba(0,0,0,0.72)) drop-shadow(0 0 22px rgba(110,150,255,0.28))'
                : 'drop-shadow(0 24px 36px rgba(24,20,38,0.42))',
            }}
          />
        </motion.div>
      )}

      {/* Restrained Floating Personal Tags (parallax depth layer, desktop only) */}
      {!compact && (
        <>
          <motion.div
            style={{ x: badgeShiftX, y: badgeShiftY }}
            className="pointer-events-none absolute -left-8 top-[24%] z-30 rounded-full border border-[#ffc93c]/60 bg-[#0d1026]/82 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#ffc93c] shadow-xl backdrop-blur-sm"
          >
            DDN ⇄ VNS
          </motion.div>
          <motion.div
            style={{ x: badgeShiftX, y: badgeShiftY }}
            className="pointer-events-none absolute -right-10 top-[36%] z-30 rounded-full border border-white/25 bg-[#0d1026]/82 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#f7f3e8] shadow-xl backdrop-blur-sm"
          >
            C · PY · CSE
          </motion.div>
          <motion.div
            style={{ x: badgeShiftX, y: badgeShiftY }}
            className="pointer-events-none absolute -left-6 bottom-[18%] z-30 rounded-full border border-[#ff8aa3]/55 bg-[#0d1026]/82 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff8aa3] shadow-xl backdrop-blur-sm"
          >
            DSC-WX150
          </motion.div>
        </>
      )}
    </div>
  )
}
