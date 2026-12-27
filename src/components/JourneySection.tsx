import { useState, useEffect, useRef } from 'react'
import { Map as MapIcon, ChevronLeft, ChevronRight, Gauge } from 'lucide-react'
import { PORTFOLIO, VIDEO_ASSETS } from '../data/portfolio'
import { JdmCarRig } from './JdmCarRig'
import { DynamicSkyLayer } from './DynamicSkyLayer'

interface JourneySectionProps {
  isNight: boolean
}

export function JourneySection({ isNight }: JourneySectionProps) {
  const stops = PORTFOLIO.journey.stops
  const [activeIndex, setActiveIndex] = useState(0)
  const [moving, setMoving] = useState(false)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [burstKey, setBurstKey] = useState(0)
  const moveTimer = useRef<number | null>(null)
  const sectionRef = useRef<HTMLElement | null>(null)

  const current = stops[activeIndex]
  const progressPct = (activeIndex / (stops.length - 1)) * 100

  const goToStop = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(stops.length - 1, nextIdx))
    if (clamped === activeIndex) {
      setBurstKey((k) => k + 1)
      return
    }
    setDirection(clamped > activeIndex ? 1 : -1)
    setMoving(true)
    setBurstKey((k) => k + 1)
    setActiveIndex(clamped)

    if (moveTimer.current) window.clearTimeout(moveTimer.current)
    moveTimer.current = window.setTimeout(() => setMoving(false), 900)
  }

  // Keyboard arrow navigation when Journey section is in view
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!sectionRef.current) return
      const rect = sectionRef.current.getBoundingClientRect()
      const inView = rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3
      if (!inView) return
      if (e.key === 'ArrowRight') goToStop(activeIndex + 1)
      if (e.key === 'ArrowLeft') goToStop(activeIndex - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    return () => {
      if (moveTimer.current) window.clearTimeout(moveTimer.current)
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="relative overflow-hidden bg-[#0d1026] px-4 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-5xl">
        {/* Eyebrow + Headline */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b8bfd6]">
            <MapIcon className="h-3.5 w-3.5 text-[#e99824]" />
            <span>{PORTFOLIO.journey.eyebrow}</span>
          </div>
          <h2 className="mt-4 font-display text-[clamp(2.1rem,5vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f7f3e8]">
            {PORTFOLIO.journey.titlePrefix}{' '}
            <span className="hl-blue">{PORTFOLIO.journey.titleHighlight}</span>
          </h2>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#b8bfd6] sm:text-[17px]">
            {PORTFOLIO.journey.subtitle}
          </p>
        </div>

        {/* Interactive Stamp / Checkpoint Route Bar */}
        <div className="mt-9 rounded-[2rem] border-2 border-[#f7f3e8]/85 bg-[#141938] px-4 py-4 shadow-[0_12px_30px_rgba(0,0,0,0.4)] sm:px-8 sm:py-5">
          <div className="relative flex items-center justify-between gap-2 overflow-x-auto no-scrollbar pb-1">
            {/* Progress Track Line behind stamps */}
            <div className="pointer-events-none absolute left-5 right-5 top-5 hidden h-[3px] rounded-full bg-white/15 sm:block">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#ffc93c] via-[#1ea68f] to-[#b83752] transition-all duration-700 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {stops.map((stop, idx) => {
              const isActive = idx === activeIndex
              const isPassed = idx < activeIndex
              return (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => goToStop(idx)}
                  className="group relative z-10 flex min-w-[54px] cursor-pointer flex-col items-center gap-1.5 focus:outline-none"
                  aria-label={`Drive to stop ${stop.id}: ${stop.year} ${stop.shortLabel}`}
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full font-mono text-xs font-extrabold transition-all duration-300 ${
                      isActive
                        ? 'scale-110 border-2 border-[#f7f3e8] bg-[#ffc93c] text-[#0d1026] shadow-[0_0_20px_rgba(255,201,60,0.6)]'
                        : isPassed
                          ? 'border-2 border-[#ffc93c]/80 bg-[#1d2552] text-[#ffc93c]'
                          : 'border-2 border-dashed border-white/40 bg-[#141938] text-[#b8bfd6] group-hover:border-white group-hover:text-white'
                    }`}
                  >
                    {stop.id}
                  </span>
                  <span
                    className={`font-mono text-[10px] font-semibold tracking-wider transition-colors ${
                      isActive ? 'text-[#ffc93c]' : 'text-[#9aa3c2]'
                    }`}
                  >
                    {stop.year}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[11px] text-[#9aa3c2]">
            <span>START → NOW</span>
            <span className="text-[#ffc93c]">
              STOP 0{current.id}/0{stops.length} · {current.location}
            </span>
          </div>
        </div>

        {/* Panoramic Pixel-Art Driving Stage (locked 16:9 so tires always match asphalt!) */}
        <div className="relative mt-6 overflow-hidden rounded-[2rem] border-2 border-[#f7f3e8] bg-[#141938] shadow-[0_24px_55px_rgba(0,0,0,0.55)]">
          {/* Scenic Driving Canvas */}
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            {/* Subtle horizontal parallax sunset panorama (video slot if configured, else pixel art) */}
            <div
              className="absolute inset-y-0 -left-[3%] w-[106%] transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `translate3d(${-(activeIndex / (stops.length - 1)) * 3}%, 0, 0)`,
              }}
            >
              {VIDEO_ASSETS.journeyBg ? (
                <video
                  src={VIDEO_ASSETS.journeyBg}
                  poster="/images/journey-bg-pixel.jpg"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <img
                  src="/images/journey-bg-pixel.jpg"
                  alt="Retro 16-bit pixel art sunset Japanese coastal highway and Mt. Fuji panorama"
                  className="pixelated h-full w-full object-cover object-center"
                />
              )}
              <DynamicSkyLayer isNight={isNight} variant="journey" />
              <div className="scanlines absolute inset-0 opacity-45" />
              <div
                className="absolute inset-0 transition-opacity duration-700"
                style={{
                  background: isNight
                    ? 'linear-gradient(to bottom, rgba(13,16,38,0.3) 0%, rgba(13,16,38,0.06) 65%, rgba(13,16,38,0.22) 100%)'
                    : 'linear-gradient(to bottom, rgba(255,214,160,0.1) 0%, rgba(13,16,38,0.04) 70%, rgba(13,16,38,0.15) 100%)',
                }}
              />
            </div>

            {/* Road Checkpoint Signpost Marker */}
            <div
              className="pointer-events-none absolute bottom-[22%] z-10 flex -translate-x-1/2 flex-col items-center transition-all duration-700 ease-out"
              style={{ left: `${current.position}%` }}
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#f7f3e8] bg-[#ffc93c] font-mono text-[11px] font-black text-[#0d1026] shadow-lg sm:h-9 sm:w-9 sm:text-sm">
                {current.id}
              </div>
              <span className="mt-1 hidden rounded-full bg-[#0d1026]/85 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#f7f3e8] backdrop-blur-sm sm:inline-block">
                {current.year}
              </span>
              <span className="h-4 w-[2.5px] bg-[#f7f3e8]/85 shadow sm:h-7 sm:w-[3px]" />
            </div>

            {/* Animated Pixel JDM Coupe — tires resting squarely on the asphalt lane */}
            <div
              className="pointer-events-none absolute bottom-[10%] z-20 w-[26%] min-w-[96px] max-w-[225px] -translate-x-1/2 transition-all duration-[850ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
              style={{
                left: `clamp(13%, ${current.position}%, 87%)`,
              }}
            >
              <JdmCarRig
                moving={moving}
                direction={direction}
                burstKey={burstKey}
                isNight={isNight}
              />
            </div>

            {/* Subtle Desktop Floating Telemetry Story Card */}
            <div className="card-offset absolute right-6 top-6 z-30 hidden w-[340px] rounded-3xl bg-[#111633]/92 p-5 backdrop-blur-md lg:block">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#ffc93c] px-2.5 py-1 font-mono text-[10px] font-extrabold text-[#0d1026]">
                    {current.year} · {current.gear}
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#b8bfd6]">
                    {current.location}
                  </span>
                </div>
                <Gauge className="h-4 w-4 text-[#ffc93c]" />
              </div>

              <div className="my-4 border-t border-dashed border-white/25" />

              <h3 className="font-display text-3xl font-bold tracking-tight text-[#f7f3e8]">
                {current.title}
              </h3>
              <p className="mt-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#ffc93c]">
                {current.subtitle}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#cfd4e6]">
                {current.description}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#9aa3c2]">
                    {current.statLabel}
                  </p>
                  <p className="font-mono text-sm font-extrabold text-[#f7f3e8]">
                    {current.statValue}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => goToStop(activeIndex - 1)}
                    disabled={activeIndex === 0}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white/25 bg-white/5 text-[#f7f3e8] transition hover:border-[#ffc93c] hover:text-[#ffc93c] disabled:cursor-not-allowed disabled:opacity-35"
                    aria-label="Previous stop"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStop(activeIndex + 1)}
                    disabled={activeIndex === stops.length - 1}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#0d1026] bg-[#ffc93c] text-[#0d1026] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Next stop"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile / Tablet Story Card Stacked Cleanly Underneath Road (Zero Clipping!) */}
          <div className="border-t-2 border-[#f7f3e8]/20 bg-[#111633] p-5 sm:p-6 lg:hidden">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#ffc93c] px-2.5 py-1 font-mono text-[10px] font-extrabold text-[#0d1026]">
                  {current.year} · {current.gear}
                </span>
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#b8bfd6]">
                  {current.location}
                </span>
              </div>
              <span className="font-mono text-[11px] font-bold text-[#1ea68f]">
                {current.statLabel}: {current.statValue}
              </span>
            </div>

            <div className="my-3.5 border-t border-dashed border-white/20" />

            <h3 className="font-display text-2xl font-bold tracking-tight text-[#f7f3e8]">
              {current.title}
            </h3>
            <p className="mt-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#ffc93c]">
              {current.subtitle}
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-[#cfd4e6]">{current.description}</p>

            <div className="mt-5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => goToStop(activeIndex - 1)}
                disabled={activeIndex === 0}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-white/25 bg-white/5 py-2.5 text-sm font-bold text-[#f7f3e8] transition hover:border-[#ffc93c] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => goToStop(activeIndex + 1)}
                disabled={activeIndex === stops.length - 1}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#0d1026] bg-[#ffc93c] py-2.5 text-sm font-extrabold text-[#0d1026] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next stop
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
