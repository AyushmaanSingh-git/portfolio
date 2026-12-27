import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useTransform } from 'framer-motion'
import { Map as MapIcon, ChevronLeft, ChevronRight, Gauge } from 'lucide-react'
import { PORTFOLIO, VIDEO_ASSETS } from '../data/portfolio'
import { JdmCarRig } from './JdmCarRig'
import { DynamicSkyLayer } from './DynamicSkyLayer'

interface JourneySectionProps {
  isNight: boolean
}

export function JourneySection({ isNight }: JourneySectionProps) {
  const stops = PORTFOLIO.journey.stops
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [moving, setMoving] = useState(false)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [burstKey, setBurstKey] = useState(0)
  const prevIdxRef = useRef(0)
  const idleTimer = useRef<number | null>(null)

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  // Continuous buttery scroll-linked motion values for desktop
  const carLeft = useTransform(scrollYProgress, [0, 1], ['13%', '86%'])
  const bgX = useTransform(scrollYProgress, [0, 1], ['0%', '-5.5%'])
  const progressBar = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const idx = Math.min(stops.length - 1, Math.max(0, Math.round(v * (stops.length - 1))))
    if (idx !== prevIdxRef.current) {
      setDirection(idx > prevIdxRef.current ? 1 : -1)
      prevIdxRef.current = idx
      setActiveIndex(idx)
      setBurstKey((k) => k + 1)
    }
    setMoving(true)
    if (idleTimer.current) window.clearTimeout(idleTimer.current)
    idleTimer.current = window.setTimeout(() => setMoving(false), 180)
  })

  useEffect(() => {
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current)
    }
  }, [])

  const scrollToStop = (idx: number) => {
    const clamped = Math.max(0, Math.min(stops.length - 1, idx))
    setDirection(clamped >= activeIndex ? 1 : -1)
    setActiveIndex(clamped)
    setBurstKey((k) => k + 1)
    if (trackRef.current && window.innerWidth >= 1024) {
      const rect = trackRef.current.getBoundingClientRect()
      const trackTop = rect.top + window.scrollY
      const scrollable = trackRef.current.offsetHeight - window.innerHeight
      const targetY = trackTop + (clamped / (stops.length - 1)) * scrollable
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }

  const current = stops[activeIndex]

  return (
    <section id="journey" className="relative bg-[#0d1026]">
      {/* Desktop Sticky Scroll-Driven Cinema Track (scroll drives the car across all 7 stops!) */}
      <div ref={trackRef} className="relative hidden lg:block lg:h-[390vh]">
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center px-8">
          <div className="mx-auto w-full max-w-5xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b8bfd6]">
                  <MapIcon className="h-3.5 w-3.5 text-[#e99824]" />
                  <span>{PORTFOLIO.journey.eyebrow}</span>
                </div>
                <h2 className="mt-2 font-display text-[clamp(2rem,4vw,3.15rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f7f3e8]">
                  {PORTFOLIO.journey.titlePrefix}{' '}
                  <span className="hl-blue">{PORTFOLIO.journey.titleHighlight}</span>
                </h2>
              </div>
              <p className="font-hand text-[24px] text-[#ffc93c]">
                scroll to drive the line ↓
              </p>
            </div>

            {/* Panoramic Highway Stage */}
            <div className="relative mt-5 overflow-hidden rounded-[2rem] border-2 border-[#f7f3e8] bg-[#141938] shadow-[0_24px_60px_rgba(0,0,0,0.58)]">
              <div className="relative aspect-[16/8.6] w-full overflow-hidden">
                <motion.div
                  style={{ x: bgX }}
                  className="absolute inset-y-0 -left-[1%] w-[108%]"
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
                  <div className="scanlines absolute inset-0 opacity-40" />
                  <div
                    className="absolute inset-0 transition-opacity duration-700"
                    style={{
                      background: isNight
                        ? 'linear-gradient(to bottom, rgba(13,16,38,0.28) 0%, rgba(13,16,38,0.05) 65%, rgba(13,16,38,0.2) 100%)'
                        : 'linear-gradient(to bottom, rgba(255,214,160,0.08) 0%, rgba(13,16,38,0.04) 70%, rgba(13,16,38,0.14) 100%)',
                    }}
                  />
                </motion.div>

                {/* Scroll-synced Road Signpost Marker */}
                <motion.div
                  style={{ left: carLeft }}
                  className="pointer-events-none absolute bottom-[22%] z-10 flex -translate-x-1/2 flex-col items-center"
                >
                  <motion.div
                    key={current.id}
                    initial={{ scale: 0.7, y: 6 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#f7f3e8] bg-[#ffc93c] font-mono text-sm font-black text-[#0d1026] shadow-lg"
                  >
                    {current.id}
                  </motion.div>
                  <span className="mt-1 rounded-full bg-[#0d1026]/85 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#f7f3e8] backdrop-blur-sm">
                    {current.year}
                  </span>
                  <span className="h-7 w-[3px] bg-[#f7f3e8]/85 shadow" />
                </motion.div>

                {/* Sleek JDM Coupe smoothly scrubbed across the asphalt lane */}
                <motion.div
                  style={{ left: carLeft }}
                  className="pointer-events-none absolute bottom-[9.8%] z-20 w-[23%] max-w-[230px] -translate-x-1/2"
                >
                  <JdmCarRig
                    moving={moving}
                    direction={direction}
                    burstKey={burstKey}
                    isNight={isNight}
                  />
                </motion.div>

                {/* 3D Flipping Milestone Card (matches reference video 00:19–00:41!) */}
                <div className="absolute right-6 top-6 z-30 w-[335px] [perspective:1100px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.id}
                      initial={{ rotateY: -28, opacity: 0, x: 20, scale: 0.96 }}
                      animate={{ rotateY: 0, opacity: 1, x: 0, scale: 1 }}
                      exit={{ rotateY: 22, opacity: 0, x: -16, scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                      className="card-offset rounded-3xl bg-[#111633]/93 p-5 backdrop-blur-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-[#ffc93c] px-2.5 py-1 font-mono text-[10px] font-extrabold text-[#0d1026]">
                            {current.year}
                          </span>
                          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#b8bfd6]">
                            {current.location}
                          </span>
                        </div>
                        <Gauge className="h-4 w-4 text-[#ffc93c]" />
                      </div>

                      <div className="my-3.5 border-t border-dashed border-white/25" />

                      <h3 className="font-display text-2xl font-bold tracking-tight text-[#f7f3e8]">
                        {current.title}
                      </h3>
                      <p className="mt-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#ffc93c]">
                        {current.subtitle}
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#cfd4e6]">
                        {current.description}
                      </p>

                      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5">
                        <div>
                          <p className="font-mono text-[9.5px] uppercase tracking-widest text-[#9aa3c2]">
                            {current.statLabel}
                          </p>
                          <p className="font-mono text-xs font-extrabold text-[#f7f3e8]">
                            {current.statValue}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => scrollToStop(activeIndex - 1)}
                            disabled={activeIndex === 0}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-white/25 bg-white/5 text-[#f7f3e8] transition hover:border-[#ffc93c] hover:text-[#ffc93c] disabled:cursor-not-allowed disabled:opacity-35"
                            aria-label="Previous stop"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => scrollToStop(activeIndex + 1)}
                            disabled={activeIndex === stops.length - 1}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#0d1026] bg-[#ffc93c] text-[#0d1026] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Next stop"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Bottom Checkpoint Progress Pill Bar */}
            <div className="mx-auto mt-4 flex max-w-2xl items-center justify-between rounded-full border-2 border-white/20 bg-[#141938]/95 px-5 py-2.5 shadow-xl">
              <div className="relative flex flex-1 items-center justify-between">
                <div className="pointer-events-none absolute inset-x-3 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-white/15">
                  <motion.div
                    style={{ width: progressBar }}
                    className="h-full rounded-full bg-gradient-to-r from-[#ffc93c] via-[#1ea68f] to-[#b83752]"
                  />
                </div>
                {stops.map((stop, idx) => {
                  const isActive = idx === activeIndex
                  const isPassed = idx < activeIndex
                  return (
                    <button
                      key={stop.id}
                      type="button"
                      onClick={() => scrollToStop(idx)}
                      className={`relative z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full font-mono text-[11px] font-extrabold transition-all duration-200 ${
                        isActive
                          ? 'scale-115 border-2 border-[#f7f3e8] bg-[#ffc93c] text-[#0d1026] shadow-[0_0_16px_rgba(255,201,60,0.65)]'
                          : isPassed
                            ? 'border-2 border-[#ffc93c] bg-[#1e2654] text-[#ffc93c]'
                            : 'border-2 border-dashed border-white/40 bg-[#141938] text-[#9aa3c2] hover:border-white hover:text-white'
                      }`}
                      aria-label={`Jump to stop ${stop.id}`}
                    >
                      {stop.id}
                    </button>
                  )
                })}
              </div>
              <span className="ml-5 font-mono text-[11px] font-bold text-[#ffc93c]">
                {current.year}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Compact Interactive Version */}
      <div className="px-4 py-20 sm:px-8 lg:hidden">
        <div className="mx-auto max-w-2xl">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b8bfd6]">
            <MapIcon className="h-3.5 w-3.5 text-[#e99824]" />
            <span>{PORTFOLIO.journey.eyebrow}</span>
          </div>
          <h2 className="mt-3 font-display text-[clamp(2rem,6vw,3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f7f3e8]">
            {PORTFOLIO.journey.titlePrefix}{' '}
            <span className="hl-blue">{PORTFOLIO.journey.titleHighlight}</span>
          </h2>

          <div className="mt-6 flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar rounded-full border-2 border-white/20 bg-[#141938] px-3 py-2">
            {stops.map((stop, idx) => (
              <button
                key={stop.id}
                type="button"
                onClick={() => scrollToStop(idx)}
                className={`flex h-9 min-w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full font-mono text-xs font-extrabold transition ${
                  idx === activeIndex
                    ? 'bg-[#ffc93c] text-[#0d1026]'
                    : 'border border-white/25 text-[#b8bfd6]'
                }`}
              >
                {stop.id}
              </button>
            ))}
          </div>

          <div className="mt-5 overflow-hidden rounded-[1.5rem] border-2 border-[#f7f3e8] bg-[#141938] shadow-2xl">
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <img
                src="/images/journey-bg-pixel.jpg"
                alt="Sunset Japanese coastal highway pixel art"
                className="pixelated h-full w-full object-cover object-center"
              />
              <motion.div
                animate={{ left: `clamp(15%, ${current.position}%, 85%)` }}
                transition={{ type: 'spring', stiffness: 160, damping: 22 }}
                className="pointer-events-none absolute bottom-[9.5%] z-20 w-[28%] min-w-[96px] -translate-x-1/2"
              >
                <JdmCarRig
                  moving={moving}
                  direction={direction}
                  burstKey={burstKey}
                  isNight={isNight}
                />
              </motion.div>
            </div>
            <div className="border-t-2 border-[#f7f3e8]/20 bg-[#111633] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#ffc93c] px-2.5 py-1 font-mono text-[10px] font-extrabold text-[#0d1026]">
                  {current.year}
                </span>
                <span className="font-mono text-[10px] text-[#b8bfd6]">{current.location}</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold text-[#f7f3e8]">
                {current.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#cfd4e6]">{current.description}</p>
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => scrollToStop(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  className="flex-1 rounded-full border-2 border-white/25 py-2.5 text-sm font-bold text-[#f7f3e8] disabled:opacity-35"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() => scrollToStop(activeIndex + 1)}
                  disabled={activeIndex === stops.length - 1}
                  className="flex-1 rounded-full bg-[#ffc93c] py-2.5 text-sm font-extrabold text-[#0d1026] disabled:opacity-40"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
