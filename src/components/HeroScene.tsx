import { useState, useEffect, useRef } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { Sun, Moon, ArrowDown, Music2, Volume2, X, ArrowUpRight } from 'lucide-react'
import { PORTFOLIO, VIDEO_ASSETS, type HeroPin } from '../data/portfolio'
import { DynamicSkyLayer } from './DynamicSkyLayer'

interface HeroSceneProps {
  isNight: boolean
  onToggleTheme: () => void
  musicPlaying: boolean
  onToggleMusic: () => void
  onOpenResume: () => void
  avatarUrl: string
  mobileNightUrl: string
}

interface PinPlacement {
  dotX: number
  dotY: number
  stemLen: number
  pillShiftX?: number
  borderColor: string
  glowColor: string
  poly: [number, number][]
  useAvatar?: boolean
}

const NIGHT_PINS: Record<string, PinPlacement> = {
  about: {
    dotX: 16.5,
    dotY: 39.5,
    stemLen: 36,
    borderColor: '#f5a623',
    glowColor: '#ffb84d',
    poly: [
      [2.0, 54.5], [5.5, 51.0], [8.6, 39.2], [14.5, 39.0], [26.6, 41.2],
      [30.4, 48.6], [32.4, 52.0], [30.6, 54.5], [29.8, 57.5], [25.6, 59.8],
      [25.4, 65.5], [16.0, 66.2], [2.2, 65.2],
    ],
  },
  stops: {
    dotX: 15.8,
    dotY: 78.2,
    stemLen: 32,
    borderColor: '#ffc93c',
    glowColor: '#ffd866',
    poly: [
      [-1.0, 74.0], [9.0, 70.0], [19.5, 67.8], [27.5, 68.6], [26.5, 71.5],
      [21.5, 75.0], [20.8, 80.5], [24.5, 86.0], [34.5, 92.5], [38.0, 102.0],
      [-1.0, 102.0],
    ],
  },
  builds: {
    dotX: 31.8,
    dotY: 58.2,
    stemLen: 28,
    borderColor: '#1ea68f',
    glowColor: '#3ef0d0',
    poly: [
      [25.9, 61.5], [26.8, 59.4], [29.2, 58.3], [32.8, 58.4], [35.0, 61.8],
      [37.6, 62.6], [38.1, 65.0], [37.0, 67.2], [33.0, 68.1], [28.5, 67.4],
      [26.1, 65.2],
    ],
  },
  me: {
    dotX: 69.0,
    dotY: 61.5,
    stemLen: 38,
    borderColor: '#ffc93c',
    glowColor: '#ffe178',
    poly: [
      [68.2, 63.0], [69.6, 62.8], [70.3, 64.5], [70.1, 67.2], [70.7, 70.0],
      [70.5, 74.0], [69.8, 79.4], [68.5, 79.8], [67.8, 75.5], [67.2, 71.2],
      [67.4, 67.8], [67.6, 65.0],
    ],
    useAvatar: true,
  },
  now: {
    dotX: 81.2,
    dotY: 69.5,
    stemLen: 34,
    pillShiftX: 10,
    borderColor: '#e04f6e',
    glowColor: '#ff6f8c',
    poly: [
      [69.5, 79.2], [70.8, 76.6], [74.6, 74.4], [77.8, 69.8], [81.6, 69.5],
      [85.2, 71.8], [86.8, 71.5], [87.8, 74.0], [88.0, 78.2], [85.6, 81.6],
      [81.0, 83.6], [76.0, 84.8], [71.2, 83.6],
    ],
  },
  stack: {
    dotX: 90.0,
    dotY: 44.0,
    stemLen: 38,
    pillShiftX: -30,
    borderColor: '#867df0',
    glowColor: '#a89fff',
    poly: [
      [86.2, 44.5], [90.5, 45.2], [94.9, 44.4], [94.5, 46.8], [93.1, 47.4],
      [93.2, 59.8], [92.1, 60.0], [92.0, 49.4], [89.2, 49.4], [89.1, 60.2],
      [87.9, 60.2], [87.9, 47.6], [86.4, 46.6],
    ],
  },
}

const DAY_PINS: Record<string, PinPlacement> = {
  about: {
    dotX: 13.0,
    dotY: 46.5,
    stemLen: 36,
    borderColor: '#f5a623',
    glowColor: '#ffb84d',
    poly: [
      [4.2, 54.0], [6.0, 48.8], [7.8, 46.5], [13.0, 46.5], [19.0, 48.4],
      [20.6, 52.0], [19.8, 53.8], [19.6, 58.6], [15.4, 59.8], [14.6, 63.6],
      [6.4, 63.6], [4.0, 61.5],
    ],
  },
  stops: {
    dotX: 16.0,
    dotY: 78.5,
    stemLen: 30,
    borderColor: '#ffc93c',
    glowColor: '#ffd866',
    poly: [
      [4.0, 82.0], [8.5, 75.5], [16.0, 71.2], [24.5, 70.5], [27.5, 72.5],
      [21.0, 78.5], [20.5, 84.5], [25.5, 91.5], [34.0, 99.0], [3.5, 99.5],
    ],
  },
  builds: {
    dotX: 20.5,
    dotY: 59.2,
    stemLen: 30,
    pillShiftX: 30,
    borderColor: '#1ea68f',
    glowColor: '#3ef0d0',
    poly: [
      [15.2, 61.8], [16.6, 60.0], [19.0, 59.3], [21.6, 59.6], [23.4, 62.2],
      [25.2, 63.2], [25.5, 65.4], [23.8, 67.0], [20.4, 67.4], [17.2, 66.6],
      [15.2, 64.6],
    ],
  },
  me: {
    dotX: 69.2,
    dotY: 65.2,
    stemLen: 38,
    borderColor: '#0d1026',
    glowColor: '#ffe178',
    poly: [
      [68.2, 66.4], [69.6, 66.3], [70.4, 68.0], [70.6, 72.5], [70.4, 77.2],
      [70.1, 81.8], [68.3, 81.9], [67.6, 76.5], [67.5, 72.0], [67.9, 68.5],
    ],
    useAvatar: true,
  },
  now: {
    dotX: 82.5,
    dotY: 73.5,
    stemLen: 34,
    pillShiftX: 6,
    borderColor: '#e04f6e',
    glowColor: '#ff6f8c',
    poly: [
      [72.4, 78.5], [74.2, 76.6], [78.0, 75.2], [80.6, 73.7], [85.2, 74.4],
      [88.6, 77.8], [90.6, 80.0], [90.5, 84.8], [87.4, 87.2], [82.0, 89.0],
      [76.4, 86.2], [72.6, 83.0],
    ],
  },
  stack: {
    dotX: 89.2,
    dotY: 42.5,
    stemLen: 38,
    pillShiftX: -26,
    borderColor: '#867df0',
    glowColor: '#a89fff',
    poly: [
      [84.4, 42.6], [90.0, 43.4], [95.8, 42.6], [95.6, 45.2], [93.8, 46.2],
      [93.9, 61.6], [92.3, 62.0], [92.1, 49.0], [88.3, 49.0], [88.1, 62.0],
      [86.5, 61.6], [86.5, 46.2], [84.4, 45.2],
    ],
  },
}

/**
 * Converts control points (% of 1600x900) into a silky-smooth closed cubic Bezier
 * SVG path using Catmull-Rom interpolation — eliminating every sharp jagged corner!
 */
function smoothClosedPath(pts: [number, number][]): string {
  const scaled = pts.map(([x, y]) => [x * 16, y * 9] as const)
  const n = scaled.length
  if (n < 3) return ''
  let d = `M ${scaled[0][0].toFixed(1)} ${scaled[0][1].toFixed(1)}`
  for (let i = 0; i < n; i++) {
    const p0 = scaled[(i - 1 + n) % n]
    const p1 = scaled[i]
    const p2 = scaled[(i + 1) % n]
    const p3 = scaled[(i + 2) % n]
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return `${d} Z`
}

const HITBOX_ORDER = ['about', 'stops', 'builds', 'now', 'me', 'stack'] as const

const DRAWER_DETAILS: Record<string, { eyebrow: string; title: string; subtitle: string; chips: string[]; target: string; cta: string }> = {
  about: {
    eyebrow: 'ABOUT',
    title: 'Hey, I’m Ayushmaan',
    subtitle: '1st-year B.Tech CSE undergrad at Graphic Era, Dehradun.',
    chips: ['C & Python', 'Dehradun | Varanasi', 'Vintage CCDs', 'Late-night builds'],
    target: '#story',
    cta: 'Read my story',
  },
  me: {
    eyebrow: "THAT'S ME",
    title: 'Ayushmaan Singh',
    subtitle: 'Learning fast, building practical software, and keeping things clean.',
    chips: ['Graphic Era CSE', '@AyushmaanSingh-git', 'RC Drift & Die-Cast', 'Music & Cinema'],
    target: '#off-clock',
    cta: 'See off-the-clock board',
  },
  builds: {
    eyebrow: 'SELECTED WORK',
    title: 'Project bay (template)',
    subtitle: '6 clean placeholder cards ready for your real repos, apps, and experiments.',
    chips: ['Apps', 'Systems', 'Experiments', 'Slot 01–06'],
    target: '#work',
    cta: 'Open project crate',
  },
  stops: {
    eyebrow: 'THE JOURNEY',
    title: '7 milestone slots',
    subtitle: 'Scroll continuously to drive the coupe along the sunset coastal highway.',
    chips: ['Scroll-driven', '7 Checkpoints', 'Template Mode', '3D Flip Cards'],
    target: '#journey',
    cta: 'Start the drive',
  },
  now: {
    eyebrow: 'WORKING ON',
    title: 'Now & Experience',
    subtitle: 'Clean horizontal scroll track ready for your active builds, roles, and goals.',
    chips: ['Template Slots', 'Open for Collab', 'TBD Status'],
    target: '#experience',
    cta: 'Jump there',
  },
  stack: {
    eyebrow: 'GRAPHIC ERA · CSE',
    title: 'Toolkit & setup',
    subtitle: 'Real tools & languages from your GitHub profile — unwrapped from the gift box below.',
    chips: ['C', 'Python', 'SwiftUI', 'FFmpeg', 'ExifTool', 'Git'],
    target: '#toolkit',
    cta: 'Unwrap toolkit',
  },
}

function useCoverRect(containerRef: React.RefObject<HTMLElement | null>) {
  const [rect, setRect] = useState({ left: 0, top: 0, width: 1440, height: 810 })

  useEffect(() => {
    const update = () => {
      const el = containerRef.current
      if (!el) return
      const cw = el.clientWidth
      const ch = el.clientHeight
      if (cw <= 0 || ch <= 0) return

      const scale = Math.max(cw / 1600, ch / 900) * 1.03
      const width = 1600 * scale
      const height = 900 * scale
      setRect({
        left: (cw - width) / 2,
        top: (ch - height) / 2,
        width,
        height,
      })
    }
    update()
    window.addEventListener('resize', update)
    const ro = new ResizeObserver(update)
    if (containerRef.current) ro.observe(containerRef.current)
    return () => {
      window.removeEventListener('resize', update)
      ro.disconnect()
    }
  }, [containerRef])

  return rect
}

export function HeroScene({
  isNight,
  onToggleTheme,
  musicPlaying,
  onToggleMusic,
  onOpenResume,
  avatarUrl,
  mobileNightUrl,
}: HeroSceneProps) {
  const outerRef = useRef<HTMLElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const coverRect = useCoverRect(stageRef)
  const [activePin, setActivePin] = useState<HeroPin | null>(null)
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })
  const [ctaRevving, setCtaRevving] = useState(false)

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ['start start', 'end start'],
  })

  const sceneScale = useTransform(scrollYProgress, [0, 1], [1, 1.12])
  const sceneY = useTransform(scrollYProgress, [0, 1], ['0%', '14%'])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0])
  const copyY = useTransform(scrollYProgress, [0, 0.55], [0, -72])
  const cloudY = useTransform(scrollYProgress, [0.15, 0.95], ['100%', '0%'])
  const scrollHintOpacity = useTransform(scrollYProgress, [0, 0.18], [1, 0])

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 10
      const ny = (e.clientY / window.innerHeight - 0.5) * 7
      setParallax({ x: nx, y: ny })
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  const handlePinClick = (pin: HeroPin) => {
    if (pin.action === 'music') {
      onToggleMusic()
      return
    }
    if (pin.action === 'resume') {
      onOpenResume()
      return
    }
    setActivePin((prev) => (prev?.id === pin.id ? null : pin))
  }

  const scrollTo = (selector: string) => {
    setActivePin(null)
    const el = document.querySelector(selector)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const activePinMap = isNight ? NIGHT_PINS : DAY_PINS
  const activeBgSrc = isNight ? '/images/hero-night-pixel.jpg' : '/images/hero-day-pixel.jpg'
  const musicPin = PORTFOLIO.heroPins.find((p) => p.action === 'music')!
  const landmarkPins = PORTFOLIO.heroPins.filter((p) => p.action !== 'music')
  const drawerInfo = activePin ? DRAWER_DETAILS[activePin.id] : null

  return (
    <section
      ref={outerRef}
      id="top"
      className="relative h-[135svh] w-full bg-[#0d1026] sm:h-[145svh]"
    >
      <div
        ref={stageRef}
        className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0d1026]"
      >
        <motion.div
          style={{ scale: sceneScale, y: sceneY }}
          className="pointer-events-none absolute inset-0 z-20 hidden sm:block"
        >
          <div
            className="pointer-events-none absolute overflow-hidden"
            style={{
              left: coverRect.left,
              top: coverRect.top,
              width: coverRect.width,
              height: coverRect.height,
              transform: `translate3d(${-parallax.x * 0.6}px, ${-parallax.y * 0.6}px, 0)`,
              transition: 'transform 160ms ease-out',
            }}
          >
            {VIDEO_ASSETS.heroNight ? (
              <video
                src={VIDEO_ASSETS.heroNight}
                poster="/images/hero-night-pixel.jpg"
                autoPlay
                loop
                muted
                playsInline
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  isNight ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ) : (
              <img
                src="/images/hero-night-pixel.jpg"
                alt="Retro 16-bit pixel art midnight Japanese touge mountain pass"
                className={`pixelated absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  isNight ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}

            {VIDEO_ASSETS.heroDay ? (
              <video
                src={VIDEO_ASSETS.heroDay}
                poster="/images/hero-day-pixel.jpg"
                autoPlay
                loop
                muted
                playsInline
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  isNight ? 'opacity-0' : 'opacity-100'
                }`}
              />
            ) : (
              <img
                src="/images/hero-day-pixel.jpg"
                alt="Retro 16-bit pixel art golden-hour Japanese coastal mountain pass"
                className={`pixelated absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  isNight ? 'opacity-0' : 'opacity-100'
                }`}
              />
            )}

            {/* SILKY-SMOOTH CURVED & FEATHERED OBJECT GLOWS (zero sharp edges or white outlines!) */}
            <svg
              viewBox="0 0 1600 900"
              preserveAspectRatio="none"
              className="hero-pin-desktop pointer-events-none absolute inset-0 z-10 hidden h-full w-full lg:block"
              aria-hidden="true"
            >
              <defs>
                {/* Soft edge feathering for spotlight masks */}
                <filter id="feather-cutout" filterUnits="userSpaceOnUse" x="-40" y="-40" width="1680" height="980">
                  <feGaussianBlur stdDeviation="5.5" />
                </filter>
                {/* Lush soft outer aura bloom */}
                <filter id="soft-aura" filterUnits="userSpaceOnUse" x="-80" y="-80" width="1760" height="1060">
                  <feGaussianBlur stdDeviation="13" />
                </filter>
                {HITBOX_ORDER.map((id) => {
                  const p = activePinMap[id]
                  if (!p) return null
                  return (
                    <mask
                      key={`mask-${id}`}
                      id={`soft-mask-${id}`}
                      maskUnits="userSpaceOnUse"
                      x="0"
                      y="0"
                      width="1600"
                      height="900"
                    >
                      <rect x="0" y="0" width="1600" height="900" fill="black" />
                      <path
                        d={smoothClosedPath(p.poly)}
                        fill="white"
                        filter="url(#feather-cutout)"
                      />
                    </mask>
                  )
                })}
              </defs>

              {/* Softly feathered outer bloom + naturally illuminated object pixels */}
              {HITBOX_ORDER.map((id) => {
                const p = activePinMap[id]
                if (!p) return null
                const isHovered = hoveredPinId === id || activePin?.id === id
                const smoothD = smoothClosedPath(p.poly)
                return (
                  <g
                    key={`cutout-fx-${id}`}
                    style={{
                      opacity: isHovered ? 1 : 0,
                      transition: 'opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    {/* Soft outer warm glow bloom wrapping smoothly around the object */}
                    <path
                      d={smoothD}
                      fill={p.glowColor}
                      filter="url(#soft-aura)"
                      opacity={isNight ? 0.42 : 0.34}
                    />
                    {/* Real object pixels softly illuminated inside feathered mask */}
                    <image
                      href={activeBgSrc}
                      width="1600"
                      height="900"
                      mask={`url(#soft-mask-${id})`}
                      preserveAspectRatio="none"
                      style={{
                        filter: isNight
                          ? 'brightness(1.36) saturate(1.22) contrast(1.04)'
                          : 'brightness(1.16) saturate(1.2) contrast(1.04)',
                        imageRendering: 'pixelated',
                      }}
                    />
                    {/* Gentle blurred colored sheen kissing the curved rim (zero sharp line!) */}
                    <path
                      d={smoothD}
                      fill="none"
                      stroke={p.glowColor}
                      strokeWidth="9"
                      strokeLinejoin="round"
                      filter="url(#feather-cutout)"
                      opacity={isNight ? 0.45 : 0.35}
                    />
                  </g>
                )
              })}

              {/* Smooth curved invisible hitboxes */}
              {HITBOX_ORDER.map((id) => {
                const pin = landmarkPins.find((item) => item.id === id)
                const p = activePinMap[id]
                if (!pin || !p) return null
                return (
                  <path
                    key={`hit-${id}`}
                    d={smoothClosedPath(p.poly)}
                    fill="rgba(0,0,0,0.001)"
                    className="pointer-events-auto cursor-pointer"
                    onMouseEnter={() => setHoveredPinId(id)}
                    onMouseLeave={() => setHoveredPinId((cur) => (cur === id ? null : cur))}
                    onClick={() => handlePinClick(pin)}
                  />
                )
              })}
            </svg>

            <DynamicSkyLayer isNight={isNight} variant="hero" />
            <div className="scanlines absolute inset-0 opacity-45" />
            <div
              className={`pointer-events-none absolute inset-0 z-[5] transition-opacity duration-700 ${
                isNight ? 'hero-night-scrim opacity-100' : 'hero-day-scrim opacity-100'
              }`}
            />

            {/* Image-locked Desktop Pins */}
            <motion.div
              style={{ opacity: copyOpacity }}
              className="hero-pin-desktop pointer-events-none absolute inset-0 z-20 hidden lg:block"
            >
              {landmarkPins.map((pin) => {
                const p = activePinMap[pin.id]
                if (!p) return null
                const isHovered = hoveredPinId === pin.id || activePin?.id === pin.id
                return (
                  <div
                    key={pin.id}
                    className="pointer-events-auto absolute transition-all duration-700 ease-out"
                    style={{ left: `${p.dotX}%`, top: `${p.dotY}%` }}
                  >
                    <span
                      className={`pointer-events-none absolute -left-1.5 -top-1.5 block h-3 w-3 rounded-full border-2 border-[#f7f3e8] transition-all duration-200 ${
                        isHovered ? 'scale-125' : ''
                      }`}
                      style={{
                        backgroundColor: p.borderColor,
                        boxShadow: isHovered
                          ? `0 0 0 4px ${p.glowColor}70, 0 0 16px ${p.glowColor}`
                          : '0 0 10px rgba(0,0,0,0.65)',
                      }}
                    />
                    <span
                      className="pointer-events-none absolute bottom-0 left-[-1px] block w-[2px] transition-all duration-200"
                      style={{
                        height: p.stemLen,
                        backgroundColor: p.borderColor,
                        opacity: isHovered ? 1 : 0.85,
                        boxShadow: isHovered ? `0 0 10px ${p.glowColor}` : 'none',
                      }}
                    />
                    <div
                      className="absolute w-max -translate-x-1/2"
                      style={{
                        bottom: p.stemLen,
                        left: p.pillShiftX ? `${p.pillShiftX}px` : '0px',
                      }}
                    >
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredPinId(pin.id)}
                        onMouseLeave={() => setHoveredPinId((cur) => (cur === pin.id ? null : cur))}
                        onClick={() => handlePinClick(pin)}
                        className={`pin-pill flex w-max shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-1.5 pr-3.5 text-[13px] font-bold leading-none tracking-tight ${
                          isHovered ? 'pin-pill-active' : ''
                        }`}
                        style={{ ['--pin-accent' as string]: p.borderColor }}
                      >
                        {p.useAvatar ? (
                          <img
                            src={avatarUrl}
                            alt=""
                            className="pixelated h-6 w-6 shrink-0 rounded-full border border-[#0d1026]/20 object-cover"
                          />
                        ) : (
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-extrabold shadow-inner"
                            style={{ backgroundColor: pin.badgeBg, color: pin.badgeText }}
                          >
                            {pin.badge}
                          </span>
                        )}
                        <span className="shrink-0 whitespace-nowrap">{pin.label}</span>
                        {pin.pillTag && (
                          <span
                            className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[10px] font-bold leading-none"
                            style={{ backgroundColor: pin.pillBg, color: pin.pillText }}
                          >
                            {pin.pillTag}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                )
              })}
            </motion.div>
          </div>
        </motion.div>

        {/* Mobile Portrait Full-Bleed Background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden sm:hidden">
          {VIDEO_ASSETS.heroNightMobile ? (
            <video
              src={VIDEO_ASSETS.heroNightMobile}
              poster={mobileNightUrl}
              autoPlay
              loop
              muted
              playsInline
              className={`h-full w-full object-cover object-bottom transition-opacity duration-700 ${
                isNight ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : (
            <img
              src={mobileNightUrl}
              alt="Vertical retro pixel art midnight Japanese touge mountain pass"
              className={`pixelated h-full w-full object-cover object-bottom transition-opacity duration-700 ${
                isNight ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
          <img
            src="/images/hero-day-pixel.jpg"
            alt="Golden-hour Japanese coastal mountain pass pixel art"
            className={`pixelated absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
              isNight ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <DynamicSkyLayer isNight={isNight} variant="hero" />
          <div className="scanlines absolute inset-0 opacity-45" />
          <div
            className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
              isNight ? 'hero-night-scrim opacity-100' : 'hero-day-scrim opacity-100'
            }`}
          />
        </div>

        {/* Top Corner Controls */}
        <header className="relative z-40 flex items-center justify-between px-4 pt-4 sm:px-7 sm:pt-5">
          <button
            type="button"
            onClick={() => scrollTo('#story')}
            className="group flex cursor-pointer items-center gap-2.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffc93c]"
            aria-label="Jump to about section"
          >
            <span className="relative h-11 w-11 overflow-hidden rounded-full border-2 border-[#f7f3e8]/95 bg-[#141938] shadow-lg transition-transform duration-200 group-hover:scale-105 sm:h-12 sm:w-12">
              <img src={avatarUrl} alt="Ayushmaan pixel avatar" className="pixelated h-full w-full object-cover" />
            </span>
            <span
              className={`hidden rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide backdrop-blur-md transition-colors sm:inline-flex ${
                isNight
                  ? 'border border-white/20 bg-[#0d1026]/60 text-[#f7f3e8]'
                  : 'border border-[#0d1026]/15 bg-[#f7f3e8]/80 text-[#0d1026]'
              }`}
            >
              Ayushmaan Singh
            </span>
          </button>

          <div className="flex items-center gap-2">
            {musicPlaying && (
              <button
                type="button"
                onClick={onToggleMusic}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#ffc93c]/70 bg-[#0d1026]/80 px-3 py-2 text-xs font-semibold text-[#ffc93c] shadow-lg backdrop-blur-md transition hover:bg-[#192045]"
                aria-label="Pause music"
              >
                <span className="flex h-3 items-end gap-[2px]">
                  <span className="eq-bar w-[2.5px] rounded-full bg-[#ffc93c]" style={{ height: '100%', animationDelay: '0s' }} />
                  <span className="eq-bar w-[2.5px] rounded-full bg-[#ffc93c]" style={{ height: '100%', animationDelay: '0.25s' }} />
                  <span className="eq-bar w-[2.5px] rounded-full bg-[#ffc93c]" style={{ height: '100%', animationDelay: '0.5s' }} />
                </span>
                <span className="hidden sm:inline">Playing</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              className={`flex h-10 cursor-pointer items-center gap-2 rounded-full border-2 px-3.5 text-xs font-bold shadow-lg backdrop-blur-md transition duration-200 hover:scale-105 sm:h-11 ${
                isNight
                  ? 'border-white/25 bg-[#111633]/75 text-[#f7f3e8] hover:bg-[#1b224a]'
                  : 'border-[#0d1026]/15 bg-[#f7f3e8]/90 text-[#0d1026] hover:bg-white'
              }`}
              aria-label={isNight ? 'Switch to golden-hour day scene' : 'Switch to midnight night scene'}
            >
              {isNight ? <Sun className="h-4 w-4 text-[#ffc93c]" /> : <Moon className="h-4 w-4" />}
              <span className="hidden sm:inline">{isNight ? 'Day' : 'Night'}</span>
            </button>
          </div>
        </header>

        {/* Main Center Hero Copy */}
        <motion.div
          style={{ opacity: copyOpacity, y: copyY }}
          className="hero-landscape-compact pointer-events-none relative z-30 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-start px-5 pb-28 pt-5 text-center sm:pt-3 lg:pt-2"
        >
          <p
            className={`font-hand text-[28px] font-semibold leading-none tracking-wide sm:text-[34px] ${
              isNight
                ? 'text-[#f7f3e8] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]'
                : 'text-[#0d1026] drop-shadow-[0_1px_10px_rgba(255,255,255,0.8)]'
            }`}
          >
            {PORTFOLIO.brand.greeting}
          </p>

          <h1
            className={`mt-2 font-display text-[clamp(2.25rem,6.2vw,4.35rem)] font-bold leading-[1.03] tracking-[-0.035em] ${
              isNight
                ? 'text-[#f7f3e8] drop-shadow-[0_4px_24px_rgba(9,12,28,0.85)]'
                : 'text-[#0d1026] drop-shadow-[0_2px_18px_rgba(255,248,232,0.9)]'
            }`}
          >
            {PORTFOLIO.brand.headlineTop}
            <br />
            <span>{PORTFOLIO.brand.headlineBottomPrefix} </span>
            <span className="hl-yellow-pill">{PORTFOLIO.brand.headlineHighlight}</span>
          </h1>

          <p
            className={`mt-3.5 max-w-xl text-[15px] font-medium leading-[1.52] sm:text-[17.5px] ${
              isNight
                ? 'text-[#f3efe4]/95 drop-shadow-[0_2px_14px_rgba(9,12,28,0.9)]'
                : 'rounded-2xl bg-[#f7f3e8]/75 px-4 py-1.5 text-[#141938] backdrop-blur-sm'
            }`}
          >
            {PORTFOLIO.brand.subheadLead}{' '}
            <span className="underline decoration-[#ffc93c] decoration-[3px] underline-offset-[4px]">
              {PORTFOLIO.brand.subheadUnderline1}
            </span>
            {PORTFOLIO.brand.subheadMid}{' '}
            <span className="underline decoration-[#d94865] decoration-[3px] underline-offset-[4px]">
              {PORTFOLIO.brand.subheadUnderline2}
            </span>
            {PORTFOLIO.brand.subheadEnd}
          </p>

          <div className="pointer-events-auto mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-6">
            <button
              type="button"
              onClick={() => scrollTo('#work')}
              onMouseEnter={() => setCtaRevving(true)}
              onMouseLeave={() => setCtaRevving(false)}
              className="group relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border-2 border-[#0d1026] bg-[#ffc93c] px-7 py-3 text-[15px] font-extrabold text-[#0d1026] shadow-[0_5px_0_0_#0d1026] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_7px_0_0_#0d1026] active:translate-y-0.5 active:shadow-[0_2px_0_0_#0d1026]"
            >
              <span>{PORTFOLIO.brand.ctaLabel}</span>
              <ArrowDown className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
              <span
                className="pointer-events-none absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-[#1ea68f] via-[#ff7b00] to-[#d93f5d] transition-all duration-300"
                style={{ width: ctaRevving ? '100%' : '0%' }}
              />
            </button>
          </div>

          <div className="pointer-events-auto mt-6 flex w-full max-w-md flex-wrap items-center justify-center gap-2 lg:hidden">
            {PORTFOLIO.heroPins.map((pin) => {
              const isMusicPin = pin.action === 'music'
              const isMe = pin.id === 'me'
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => handlePinClick(pin)}
                  className="pin-pill inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-1 pr-2.5 text-[11.5px] font-bold"
                >
                  {isMe ? (
                    <img src={avatarUrl} alt="" className="pixelated h-5 w-5 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-extrabold"
                      style={{ backgroundColor: pin.badgeBg, color: pin.badgeText }}
                    >
                      {isMusicPin ? (
                        musicPlaying ? <Volume2 className="h-3 w-3" /> : <Music2 className="h-3 w-3" />
                      ) : (
                        pin.badge
                      )}
                    </span>
                  )}
                  <span className="shrink-0 whitespace-nowrap">
                    {isMusicPin && musicPlaying ? 'Playing' : pin.label}
                  </span>
                </button>
              )
            })}
          </div>
        </motion.div>

        <motion.div
          style={{ opacity: scrollHintOpacity }}
          className="hero-pin-desktop pointer-events-none absolute bottom-[106px] left-1/2 z-30 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex"
        >
          <button
            type="button"
            onClick={onToggleMusic}
            className="pin-pill pointer-events-auto flex w-max shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-1.5 pr-4 text-[13px] font-bold"
            style={{ ['--pin-accent' as string]: '#8b80f0' }}
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#7367d8] text-white">
              {musicPlaying ? <Volume2 className="h-3.5 w-3.5" /> : <Music2 className="h-3.5 w-3.5" />}
            </span>
            <span className="shrink-0 whitespace-nowrap">
              {musicPlaying ? 'Playing midnight synth…' : musicPin.label}
            </span>
          </button>
          <span className="font-hand text-[19px] text-[#f7f3e8]/80 drop-shadow">
            scroll to drive in ↓
          </span>
        </motion.div>

        {/* Wavy Cloud Curtain Transition */}
        <motion.div
          style={{ y: cloudY }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[35] w-full overflow-hidden"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1440 240"
            className="block w-full translate-y-[2px]"
            preserveAspectRatio="none"
          >
            <path
              d="M0 160 C90 95, 190 95, 270 145 C360 80, 480 85, 570 135 C680 65, 820 75, 910 130 C1020 70, 1140 85, 1240 135 C1320 95, 1390 105, 1440 140 L1440 240 L0 240 Z"
              fill="#31396e"
              opacity="0.72"
            />
            <path
              d="M0 185 C110 130, 230 135, 320 175 C420 120, 560 125, 650 172 C760 118, 900 125, 990 175 C1110 125, 1250 130, 1340 172 C1390 150, 1420 155, 1440 168 L1440 240 L0 240 Z"
              fill="#0d1026"
            />
          </svg>
        </motion.div>

        {/* Left Slide-Over Glass Drawer */}
        <AnimatePresence>
          {activePin && drawerInfo && (
            <motion.aside
              key={activePin.id}
              initial={{ x: -380, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -380, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed bottom-24 left-4 top-20 z-50 flex w-[calc(100vw-2rem)] max-w-[360px] flex-col justify-between rounded-3xl border-2 border-[#f7f3e8]/30 bg-[#111633]/92 p-6 text-left shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:bottom-28 sm:left-6 sm:top-24"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-extrabold"
                      style={{ backgroundColor: activePin.badgeBg, color: activePin.badgeText }}
                    >
                      {activePin.badge}
                    </span>
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#ffc93c]">
                      {drawerInfo.eyebrow}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePin(null)}
                    className="cursor-pointer rounded-full border border-white/15 p-1.5 text-[#b8bfd6] transition hover:bg-white/10 hover:text-white"
                    aria-label="Close drawer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="mt-5 font-display text-3xl font-bold tracking-tight text-[#f7f3e8]">
                  {drawerInfo.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#cfd4e6]">
                  {drawerInfo.subtitle}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#9aa3c2]">
                  {activePin.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {drawerInfo.chips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] font-semibold text-[#e6eaf5]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => scrollTo(drawerInfo.target)}
                className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0d1026] bg-[#ffc93c] py-3 text-sm font-extrabold text-[#0d1026] shadow-[0_4px_0_0_#0d1026] transition hover:-translate-y-0.5 hover:brightness-105"
              >
                <span>{drawerInfo.cta}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
