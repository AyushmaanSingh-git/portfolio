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
  useAvatar?: boolean
}

/**
 * Coordinates measured directly against the 5%-gridded 1600x900 images:
 *  - hero-night-pixel.jpg
 *  - hero-day-pixel.jpg
 * Both pins AND the background image share the exact same computed cover rect,
 * so dots stay LOCKED onto every landmark across every screen aspect ratio!
 */
const NIGHT_PINS: Record<string, PinPlacement> = {
  about: { dotX: 16.5, dotY: 39.5, stemLen: 36, borderColor: '#f5a623' },
  builds: { dotX: 31.8, dotY: 58.2, stemLen: 28, borderColor: '#1ea68f' },
  stops: { dotX: 15.8, dotY: 78.2, stemLen: 32, borderColor: '#ffc93c' },
  me: { dotX: 69.0, dotY: 61.5, stemLen: 38, borderColor: '#f7f3e8', useAvatar: true },
  now: { dotX: 81.2, dotY: 69.5, stemLen: 34, pillShiftX: 10, borderColor: '#d94865' },
  stack: { dotX: 90.0, dotY: 44.0, stemLen: 38, pillShiftX: -30, borderColor: '#7c73e6' },
}

const DAY_PINS: Record<string, PinPlacement> = {
  about: { dotX: 13.0, dotY: 46.5, stemLen: 36, borderColor: '#f5a623' },
  builds: { dotX: 22.8, dotY: 59.5, stemLen: 30, pillShiftX: 28, borderColor: '#1ea68f' },
  stops: { dotX: 16.0, dotY: 78.5, stemLen: 30, borderColor: '#ffc93c' },
  me: { dotX: 69.2, dotY: 65.2, stemLen: 38, borderColor: '#0d1026', useAvatar: true },
  now: { dotX: 82.5, dotY: 73.5, stemLen: 34, pillShiftX: 6, borderColor: '#d94865' },
  stack: { dotX: 89.2, dotY: 42.5, stemLen: 38, pillShiftX: -26, borderColor: '#7c73e6' },
}

const IMG_ASPECT = 16 / 9

function useCoverRect(containerRef: React.RefObject<HTMLElement | null>) {
  const [rect, setRect] = useState({ left: 0, top: 0, width: 1440, height: 810 })

  useEffect(() => {
    const update = () => {
      const el = containerRef.current
      if (!el) return
      const cw = el.clientWidth
      const ch = el.clientHeight
      if (cw <= 0 || ch <= 0) return

      // Exact replica of CSS object-cover object-center math (+ tiny 1.03x parallax buffer)
      const scale = Math.max(cw / (16 * 100), ch / (9 * 100)) * 1.03
      const width = 16 * 100 * scale
      const height = 9 * 100 * scale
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

  // Unused constant referenced for clarity
  void IMG_ASPECT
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
      {/* Desktop/Tablet Shared Image + Pin Cover Stage (100% locked coordinates!) */}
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
        {/* Night Pixel Scene (Video if configured, else retro pixel image) */}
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

        {/* IMAGE-LOCKED DESKTOP LANDMARK PINS — welded to exact pixels of the artwork */}
        <div className="hero-pin-desktop absolute inset-0 z-20 hidden lg:block">
          {landmarkPins.map((pin) => {
            const p = activePinMap[pin.id]
            if (!p) return null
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
                  className="absolute -left-1.5 -top-1.5 block h-3 w-3 rounded-full border-2 border-[#f7f3e8] shadow-[0_0_10px_rgba(0,0,0,0.65)]"
                  style={{ backgroundColor: p.borderColor }}
                />
                {/* Vertical Stem rising straight up from the dot */}
                <span
                  className="pointer-events-none absolute bottom-0 left-[-1px] block w-[2px] opacity-90"
                  style={{
                    height: p.stemLen,
                    backgroundColor: p.borderColor,
                  }}
                />
                {/* Clean Rounded Floating Pill sitting squarely atop the stem */}
                <div
                  className="absolute -translate-x-1/2"
                  style={{
                    bottom: p.stemLen,
                    left: p.pillShiftX ? `${p.pillShiftX}px` : '0px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handlePinClick(pin)}
                    className="pin-pill flex cursor-pointer items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 text-[13px] font-bold tracking-tight"
                    style={{ ['--pin-accent' as string]: p.borderColor }}
                  >
                    {p.useAvatar ? (
                      <img
                        src={avatarUrl}
                        alt=""
                        className="pixelated h-6 w-6 rounded-full border border-[#0d1026]/20 object-cover"
                      />
                    ) : (
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-extrabold shadow-inner"
                        style={{ backgroundColor: pin.badgeBg, color: pin.badgeText }}
                      >
                        {pin.badge}
                      </span>
                    )}
                    <span className="whitespace-nowrap">{pin.label}</span>
                    {pin.pillTag && (
                      <span
                        className="rounded-full px-2 py-0.5 font-mono text-[10px] font-bold leading-none"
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

      {/* Main Center Hero Copy — Positioned clean & high in the calm starry sky! */}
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
                className="pin-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full py-1 pl-1 pr-2.5 text-[11.5px] font-bold"
              >
                {isMe ? (
                  <img
                    src={avatarUrl}
                    alt=""
                    className="pixelated h-5 w-5 rounded-full object-cover"
                  />
                ) : (
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full font-mono text-[9px] font-extrabold"
                    style={{ backgroundColor: pin.badgeBg, color: pin.badgeText }}
                  >
                    {isMusicPin ? (
                      musicPlaying ? <Volume2 className="h-3 w-3" /> : <Music2 className="h-3 w-3" />
                    ) : (
                      pin.badge
                    )}
                  </span>
                )}
                <span>{isMusicPin && musicPlaying ? 'Playing' : pin.label}</span>
                {pin.pillTag && (
                  <span
                    className="rounded-full px-1.5 py-0.5 font-mono text-[9px] font-bold leading-none"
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

      {/* Desktop Floating Music Pill (centered cleanly above bottom dock over bay) */}
      <div className="hero-pin-desktop pointer-events-auto absolute bottom-[106px] left-1/2 z-30 hidden -translate-x-1/2 lg:block">
        <button
          type="button"
          onClick={onToggleMusic}
          className="pin-pill flex cursor-pointer items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-[13px] font-bold"
          style={{ ['--pin-accent' as string]: '#8b80f0' }}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#7367d8] text-white">
            {musicPlaying ? <Volume2 className="h-3.5 w-3.5" /> : <Music2 className="h-3.5 w-3.5" />}
          </span>
          <span>{musicPlaying ? 'Playing midnight synth…' : musicPin.label}</span>
        </button>
      </div>

      {/* Selected Pin Info Popover Card */}
      {activePin && (
        <div className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm rounded-2xl border-2 border-[#f7f3e8] bg-[#141938]/95 p-4 text-left shadow-[6px_6px_0_0_#0d1026] backdrop-blur-xl sm:bottom-28">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full font-mono text-[11px] font-extrabold"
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
