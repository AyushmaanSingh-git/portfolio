import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { HERO_MODEL_GLB_URL } from '../data/portfolio'

interface AyushmaanHero3DProps {
  isNight: boolean
  compact?: boolean
}

/**
 * Hero bust showcase for Ayushmaan Singh.
 * - Default: stylized 3D bust render framed in a quiet Ink card with subtle
 *   cursor-linked tilt (no idle bobbing, no orbiting chips, no colored glow).
 * - Drop-in upgrade: set `HERO_MODEL_GLB_URL = '/models/ayushmaan.glb'` in
 *   `src/data/portfolio.ts` to switch to a 360° rotatable Three.js mesh.
 */
export function AyushmaanHero3D({ compact = false }: AyushmaanHero3DProps) {
  const glbMountRef = useRef<HTMLDivElement | null>(null)
  const [glbReady, setGlbReady] = useState(false)

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 120, damping: 24 })
  const sy = useSpring(my, { stiffness: 120, damping: 24 })

  const rotateY = useTransform(sx, [-0.5, 0.5], [-8, 8])
  const rotateX = useTransform(sy, [-0.5, 0.5], [6, -6])
  const imgShiftX = useTransform(sx, [-0.5, 0.5], [-6, 6])
  const imgShiftY = useTransform(sy, [-0.5, 0.5], [-4, 4])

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

        scene.add(new THREE.HemisphereLight('#e6ebf5', '#1a1e28', 1.25))
        const key = new THREE.DirectionalLight('#fff5e0', 2.2)
        key.position.set(3, 5, 4)
        scene.add(key)
        const rim = new THREE.DirectionalLight('#a3b8e0', 1.2)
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

            const loop = () => {
              rafId = window.requestAnimationFrame(loop)
              root.rotation.y += (mx.get() * 1.1 - root.rotation.y) * 0.06
              root.rotation.x += (my.get() * 0.25 - root.rotation.x) * 0.06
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
    ? 'h-[304px] w-[240px]'
    : 'h-[448px] w-[352px] xl:h-[480px] xl:w-[368px]'

  return (
    <div
      className="relative flex select-none items-center justify-center [perspective:1200px]"
      aria-label="Stylized 3D portrait of Ayushmaan Singh"
    >
      {HERO_MODEL_GLB_URL && (
        <div
          ref={glbMountRef}
          className={`relative z-20 ${cardSize} ${glbReady ? 'block' : 'hidden'}`}
        />
      )}

      {!glbReady && (
        <motion.div
          style={{ rotateY, rotateX, transformStyle: 'preserve-3d' }}
          className={`relative z-20 overflow-hidden rounded-2xl border border-[#eef0f5]/10 bg-[#11141c]/90 shadow-[0_24px_48px_rgba(0,0,0,0.48)] backdrop-blur-sm ${cardSize}`}
        >
          {/* Quiet top metadata strip */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-4 font-mono text-xs tabular-nums text-[#7a8296]">
            <span>Dehradun</span>
            <span>00</span>
          </div>

          <motion.img
            src="/images/ayushmaan-bust.png?v=2"
            alt="Ayushmaan Singh Spider-Verse style 3D portrait"
            draggable={false}
            style={{ x: imgShiftX, y: imgShiftY }}
            className="absolute bottom-0 left-[-2%] z-10 h-[96%] w-[104%] max-w-none object-cover object-top"
          />

          {/* One-shot diagonal specular sheen sweep on mount */}
          <motion.div
            initial={{ x: '-140%' }}
            animate={{ x: '220%' }}
            transition={{ duration: 1.05, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#eef0f5]/18 to-transparent"
            aria-hidden="true"
          />

          {/* Soft base fade into the Ink card */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-[#11141c] via-[#11141c]/56 to-transparent" />
          <div className="pointer-events-none absolute bottom-4 left-4 z-30 font-mono text-xs text-[#a3a9b8]">
            B.Tech CSE · Graphic Era
          </div>
        </motion.div>
      )}
    </div>
  )
}
