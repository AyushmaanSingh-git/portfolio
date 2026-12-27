import { useState, useEffect, useRef } from 'react'
import { Sun, Moon, ArrowDown, Music2, Volume2, X } from 'lucide-react'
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
  /** Exact pixel-measured % point on the 16:9 image that the anchor dot kisses */
  dotX: number
  dotY: number
  /** Vertical stem height rising UP from the anchor dot to the pill bottom */
  stemLen: number
  /** Optional horizontal nudge of pill relative to dot (in px) to stay inside edges */
  pillShiftX?: number
  borderColor: string
  glowColor: string
  /** Soft radial aura + clickable hitbox over the actual landmark object (% of 16:9 image) */
  objectBox: { cx: number; cy: number; w: number; h: number }
  useAvatar?: boolean
}

const NIGHT_PINS: Record<string, PinPlacement> = {
  about: {
    dotX: 16.5,
    dotY: 39.5,
    stemLen: 36,
    borderColor: '#f5a623',
    glowColor: 'rgba(245, 166, 35, 0.62)',
    objectBox: { cx: 16.5, cy: 52.5, w: 23, h: 25 },
  },
  builds: {
    dotX: 31.8,
    dotY: 58.2,
    stemLen: 28,
    borderColor: '#1ea68f',
    glowColor: 'rgba(46, 224, 194, 0.65)',
    objectBox: { cx: 31.8, cy: 63.8, w: 12.5, h: 11 },
  },
  stops: {
    dotX: 15.8,
    dotY: 78.2,
    stemLen: 32,
    borderColor: '#ffc93c',
    glowColor: 'rgba(255, 201, 60, 0.55)',
    objectBox: { cx: 18, cy: 81, w: 27, h: 18 },
  },
  me: {
    dotX: 69.0,
    dotY: 61.5,
    stemLen: 38,
    borderColor: '#ffc93c',
    glowColor: 'rgba(255, 214, 102, 0.72)',
    objectBox: { cx: 69.0, cy: 71.0, w: 6.5, h: 19 },
    useAvatar: true,
  },
  now: {
    dotX: 81.2,
    dotY: 69.5,
    stemLen: 34,
    pillShiftX: 10,
    borderColor: '#e04f6e',
    glowColor: 'rgba(224, 79, 110, 0.66)',
    objectBox: { cx: 78.5, cy: 76.5, w: 19, h: 16 },
  },
  stack: {
    dotX: 90.0,
    dotY: 44.0,
    stemLen: 38,
    pillShiftX: -30,
    borderColor: '#867df0',
    glowColor: 'rgba(134, 125, 240, 0.68)',
    objectBox: { cx: 90.5, cy: 52.0, w: 9.5, h: 17 },
  },
}

const DAY_PINS: Record<string, PinPlacement> = {
  about: {
    dotX: 13.0,
    dotY: 46.5,
    stemLen: 36,
    borderColor: '#f5a623',
    glowColor: 'rgba(255, 190, 64, 0.68)',
    objectBox: { cx: 12.8, cy: 56.0, w: 19, h: 20 },
  },
  builds: {
    dotX: 22.8,
    dotY: 59.5,
    stemLen: 30,
    pillShiftX: 28,
    borderColor: '#1ea68f',
    glowColor: 'rgba(46, 224, 194, 0.65)',
    objectBox: { cx: 20.5, cy: 63.0, w: 11, h: 9.5 },
  },
  stops: {
    dotX: 16.0,
    dotY: 78.5,
    stemLen: 30,
    borderColor: '#ffc93c',
    glowColor: 'rgba(255, 214, 92, 0.6)',
    objectBox: { cx: 17.5, cy: 82.0, w: 26, h: 18 },
  },
  me: {
    dotX: 69.2,
    dotY: 65.2,
    stemLen: 38,
    borderColor: '#0d1026',
    glowColor: 'rgba(255, 214, 102, 0.72)',
    objectBox: { cx: 69.2, cy: 74.0, w: 6.5, h: 17 },
    useAvatar: true,
  },
  now: {
    dotX: 82.5,
    dotY: 73.5,
    stemLen: 34,
    pillShiftX: 6,
    borderColor: '#e04f6e',
    glowColor: 'rgba(224, 79, 110, 0.66)',
    objectBox: { cx: 81.5, cy: 80.0, w: 18.5, h: 15 },
  },
  stack: {
    dotX: 89.2,
    dotY: 42.5,
    stemLen: 38,
    pillShiftX: -26,
    borderColor: '#867df0',
    glowColor: 'rgba(134, 125, 240, 0.68)',
    objectBox: { cx: 89.8, cy: 52.0, w: 11, h: 19 },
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
  const sectionRef = useRef<HTMLElement | null>(null)
  const coverRect = useCoverRect(sectionRef)
  const [activePin, setActivePin] = useState<HeroPin | null>(null)
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })
  const [ctaRevving, setCtaRevving] = useState(false)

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
  const musicPin = PORTFOLIO.heroPins.find((p) => p.action === 'music')!
  const landmarkPins = PORTFOLIO.heroPins.filter((p) => p.action !== 'music')

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0d1026]"
    >
      {/* Desktop/Tablet Shared Image + Interactive Glow Hitboxes + Locked Pins */}
      <div
        className="pointer-events-none absolute hidden overflow-hidden sm:block"
        style={{
          left: coverRect.left,
          top: coverRect.top,
          width: coverRect.width,
          height: coverRect.height,
          transform: `translate3d(${-parallax.x * 0.6}px, ${-parallax.y * 0.6}px, 0)`,
          transition: 'transform 160ms ease-out',
        }}
      >
        {/* Night Pixel Scene */}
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

        {/* Day Pixel Scene */}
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

        <DynamicSkyLayer isNight={isNight} variant="hero" />
        <div className="scanlines absolute inset-0 opacity-50" />

        {/* INTERACTIVE OBJECT GLOW AURAS + HITBOXES (glow on object hover OR pill hover!) */}
        <div className="hero-pin-desktop absolute inset-0 z-10 hidden lg:block">
          {landmarkPins.map((pin) => {
            const p = activePinMap[pin.id]
            if (!p) return null
            const isHovered = hoveredPinId === pin.id || activePin?.id === pin.id
            return (
              <div
                key={`glow-${pin.id}`}
                role="button"
                tabIndex={-1}
                aria-label={`Inspect ${pin.label}`}
                onMouseEnter={() => setHoveredPinId(pin.id)}
                onMouseLeave={() => setHoveredPinId((cur) => (cur === pin.id ? null : cur))}
                onClick={() => handlePinClick(pin)}
                className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full"
                style={{
                  left: `${p.objectBox.cx}%`,
                  top: `${p.objectBox.cy}%`,
                  width: `${p.objectBox.w}%`,
                  height: `${p.objectBox.h}%`,
                }}
              >
                {/* Soft feathered warm aura bloom illuminating the landmark */}
                <span
                  className="pointer-events-none block h-full w-full rounded-full transition-all duration-300 ease-out"
                  style={{
                    opacity: isHovered ? 1 : 0,
                    transform: isHovered ? 'scale(1.12)' : 'scale(0.9)',
                    background: `radial-gradient(ellipse at center, ${p.glowColor} 0%, ${p.glowColor.replace(/[\d.]+\)$/, '0.26)')} 44%, rgba(255,255,255,0) 76%)`,
                    filter: 'blur(8px)',
                    mixBlendMode: 'screen',
                  }}
                />
                {/* Crisp subtle ring glint at core */}
                <span
                  className="pointer-events-none absolute inset-[14%] block rounded-full transition-opacity duration-300"
                  style={{
                    opacity: isHovered ? 0.5 : 0,
                    boxShadow: `0 0 28px 6px ${p.glowColor}`,
                  }}
                />
              </div>
            )
          })}
        </div>

        {/* IMAGE-LOCKED DESKTOP LANDMARK PINS — welded to exact pixels of the artwork */}
        <div className="hero-pin-desktop absolute inset-0 z-20 hidden lg:block">
          {landmarkPins.map((pin) => {
            const p = activePinMap[pin.id]
            if (!p) return null
            const isHovered = hoveredPinId === pin.id || activePin?.id === pin.id
            return (
              <div
                key={pin.id}
                className="pointer-events-auto absolute transition-all duration-700 ease-out"
                style={{
                  left: `${p.dotX}%`,
                  top: `${p.dotY}%`,
                }}
              >
                {/* Exact Anchor Dot right on the landmark */}
                <span
                  className={`absolute -left-1.5 -top-1.5 block h-3 w-3 rounded-full border-2 border-[#f7f3e8] transition-all duration-200 ${
                    isHovered ? 'scale-125' : ''
                  }`}
                  style={{
                    backgroundColor: p.borderColor,
                    boxShadow: isHovered
                      ? `0 0 0 4px ${p.glowColor.replace(/[\d.]+\)$/, '0.45)')}, 0 0 16px ${p.glowColor}`
                      : '0 0 10px rgba(0,0,0,0.65)',
                  }}
                />
                {/* Vertical Stem rising straight up from the dot */}
                <span
                  className="pointer-events-none absolute bottom-0 left-[-1px] block w-[2px] transition-all duration-200"
                  style={{
                    height: p.stemLen,
                    backgroundColor: p.borderColor,
                    opacity: isHovered ? 1 : 0.85,
                    boxShadow: isHovered ? `0 0 10px ${p.glowColor}` : 'none',
                  }}
                />
                {/* w-max prevents Safari shrink-wrap text overflow inside 0-width parent! */}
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
        </div>
      </div>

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
      </div>

      {/* Seamless Bottom Scrim */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          isNight ? 'hero-night-scrim opacity-100' : 'hero-day-scrim opacity-100'
        }`}
      />

      {/* Top Corner Controls */}
      <header className="relative z-30 flex items-center justify-between px-4 pt-4 sm:px-7 sm:pt-5">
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

      {/* Main Center Hero Copy — clean & high in the calm starry sky */}
      <div className="hero-landscape-compact relative z-20 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-start px-5 pb-28 pt-5 text-center sm:pt-3 lg:pt-2">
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

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-6">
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

        {/* Mobile/Tablet Compact Non-Overlapping Pin Strip */}
        <div className="mt-6 flex w-full max-w-md flex-wrap items-center justify-center gap-2 lg:hidden">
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
                  <img
                    src={avatarUrl}
                    alt=""
                    className="pixelated h-5 w-5 shrink-0 rounded-full object-cover"
                  />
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
                {pin.pillTag && (
                  <span
                    className="shrink-0 whitespace-nowrap rounded-full px-1.5 py-0.5 font-mono text-[9px] font-bold leading-none"
                    style={{ backgroundColor: pin.pillBg, color: pin.pillText }}
                  >
                    {pin.pillTag}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Desktop Floating Music Pill */}
      <div className="hero-pin-desktop pointer-events-auto absolute bottom-[106px] left-1/2 z-30 hidden -translate-x-1/2 lg:block">
        <button
          type="button"
          onClick={onToggleMusic}
          className="pin-pill flex w-max shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-1.5 pr-4 text-[13px] font-bold"
          style={{ ['--pin-accent' as string]: '#8b80f0' }}
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#7367d8] text-white">
            {musicPlaying ? <Volume2 className="h-3.5 w-3.5" /> : <Music2 className="h-3.5 w-3.5" />}
          </span>
          <span className="shrink-0 whitespace-nowrap">
            {musicPlaying ? 'Playing midnight synth…' : musicPin.label}
          </span>
        </button>
      </div>

      {/* Selected Pin Info Popover Card */}
      {activePin && (
        <div className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm rounded-2xl border-2 border-[#f7f3e8] bg-[#141938]/95 p-4 text-left shadow-[6px_6px_0_0_#0d1026] backdrop-blur-xl sm:bottom-28">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-extrabold"
                style={{ backgroundColor: activePin.badgeBg, color: activePin.badgeText }}
              >
                {activePin.badge}
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#f7f3e8]">{activePin.label}</h3>
                {activePin.pillTag && (
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ffc93c]">
                    {activePin.pillTag}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActivePin(null)}
              className="rounded-full p-1 text-[#b8bfd6] hover:bg-white/10 hover:text-white"
              aria-label="Close pin details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[#cfd4e6]">{activePin.description}</p>
          {activePin.target && (
            <button
              type="button"
              onClick={() => scrollTo(activePin.target!)}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#ffc93c] px-3.5 py-1.5 text-xs font-extrabold text-[#0d1026] transition hover:brightness-105"
            >
              Jump there →
            </button>
          )}
        </div>
      )}
    </section>
  )
}
