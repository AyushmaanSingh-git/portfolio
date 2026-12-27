import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useTransform } from 'framer-motion'
import { Gauge } from 'lucide-react'
import { PORTFOLIO, VIDEO_ASSETS } from '../data/portfolio'
import { JdmCarRig } from './JdmCarRig'
import { DynamicSkyLayer } from './DynamicSkyLayer'
import { RpmShifterGauge } from './RpmShifterGauge'

interface JourneySectionProps {
  isNight: boolean
}

/**
 * Scroll-driven Gearbox timeline for mobile & tablet portrait viewports.
 * Arrows removed — scrolling smoothly advances the car from 1st Gear -> Overdrive.
 */
export function JourneySection({ isNight }: JourneySectionProps) {
  const stops = PORTFOLIO.journey.stops
  const maxGearIdx = stops.length - 1
  const gearLabels = stops.map((s) => s.gear)

  const trackRef = useRef<HTMLDivElement | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [gearFloat, setGearFloat] = useState(0)
  const [moving, setMoving] = useState(false)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [burstKey, setBurstKey] = useState(0)
  const prevIdxRef = useRef(0)
  const prevVRef = useRef(0)
  const idleTimer = useRef<number | null>(null)

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  const carLeft = useTransform(scrollYProgress, [0, 1], ['14%', '86%'])
  const bgX = useTransform(scrollYProgress, [0, 1], ['0%', '-5%'])
  const progressBar = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setDirection(v >= prevVRef.current ? 1 : -1)
    prevVRef.current = v
    const gf = Math.max(0, Math.min(maxGearIdx, v * maxGearIdx))
    setGearFloat(gf)
    const idx = Math.min(maxGearIdx, Math.max(0, Math.round(gf)))
    if (idx !== prevIdxRef.current) {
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

  const scrollToGear = (idx: number) => {
    if (!trackRef.current) return
    const clamped = Math.max(0, Math.min(maxGearIdx, idx))
    const top = trackRef.current.offsetTop
    const scrollable = trackRef.current.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + (clamped / maxGearIdx) * scrollable, behavior: 'smooth' })
  }

  const current = stops[activeIndex]

  return (
    <section id="journey" className="relative bg-[#0d1026]">
      <div ref={trackRef} className="relative h-[300vh]">
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center px-4 py-14 sm:px-8">
          <div className="mx-auto w-full max-w-xl">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#e99824]">
              <Gauge className="h-3.5 w-3.5" />
              <span>{PORTFOLIO.journey.eyebrow}</span>
            </div>
            <h2 className="mt-1.5 font-display text-[clamp(1.7rem,5.5vw,2.6rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f7f3e8]">
              {PORTFOLIO.journey.titlePrefix}{' '}
              <span className="hl-blue">{PORTFOLIO.journey.titleHighlight}</span>
            </h2>

            {/* Compact RPM + H-Pattern Shifter */}
            <div className="mt-3 flex justify-start">
              <RpmShifterGauge
                gearFloat={gearFloat}
                gearIndex={activeIndex}
                gearLabels={gearLabels}
                compact
              />
            </div>

            {/* Highway Stage */}
            <div className="mt-4 overflow-hidden rounded-[1.5rem] border-2 border-[#f7f3e8] bg-[#141938] shadow-2xl">
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <motion.div style={{ x: bgX }} className="absolute inset-y-0 -left-[1%] w-[108%]">
                  {VIDEO_ASSETS.journeyBg ? (
                    <video
                      src={VIDEO_ASSETS.journeyBg}
                      poster="/images/journey-bg-pixel.jpg"
                      autoPlay loop muted playsInline
                      className="h-full w-full object-cover object-bottom"
                    />
                  ) : (
                    <img
                      src="/images/journey-bg-pixel.jpg"
                      alt="Sunset Japanese coastal highway pixel art"
                      className="pixelated h-full w-full object-cover object-bottom"
                    />
                  )}
                  <DynamicSkyLayer isNight={isNight} variant="journey" />
                  <div className="scanlines absolute inset-0 opacity-30" />
                </motion.div>

                <motion.div
                  style={{ left: carLeft }}
                  className="pointer-events-none absolute bottom-[9.5%] z-20 w-[26%] min-w-[92px] -translate-x-1/2"
                >
                  <JdmCarRig
                    moving={moving}
                    direction={direction}
                    burstKey={burstKey}
                    isNight={isNight}
                  />
                </motion.div>
              </div>

              <div className="border-t-2 border-[#f7f3e8]/15 bg-[#111633] p-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#ffc93c] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#0d1026]">
                        {current.year}
                      </span>
                      <span className="font-mono text-[10px] text-[#b8bfd6]">{current.location}</span>
                    </div>
                    <h3 className="mt-2.5 font-display text-xl font-bold text-[#f7f3e8]">
                      {current.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#cfd4e6]">
                      {current.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom Gear Rail (scroll-driven, clickable — no arrows!) */}
            <div className="relative mt-4 flex items-center justify-between rounded-full border border-white/20 bg-[#141938]/95 px-3 py-2">
              <div className="pointer-events-none absolute inset-x-6 top-1/2 h-[2px] -translate-y-1/2 bg-white/15">
                <motion.div
                  style={{ width: progressBar }}
                  className="h-full bg-gradient-to-r from-[#ffc93c] via-[#1ea68f] to-[#e04f6e]"
                />
              </div>
              {stops.map((stop, idx) => (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => scrollToGear(idx)}
                  className={`relative z-10 flex h-8 min-w-[38px] cursor-pointer items-center justify-center rounded-full border px-2 font-mono text-[10px] font-extrabold transition ${
                    idx === activeIndex
                      ? 'border-[#ffc93c] bg-[#ffc93c] text-[#0d1026]'
                      : idx < activeIndex
                        ? 'border-[#ffc93c]/60 bg-[#1c244f] text-[#ffc93c]'
                        : 'border-white/20 bg-[#141938] text-[#9aa3c2]'
                  }`}
                >
                  {stop.gear}
                </button>
              ))}
            </div>
            <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-widest text-[#9aa3c2]">
              scroll down to shift gears ↓
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
