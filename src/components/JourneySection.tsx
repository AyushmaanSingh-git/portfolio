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
    <section id="journey" className="relative bg-[#0b0d14]">
      <div ref={trackRef} className="relative h-[300vh]">
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center px-4 py-12 sm:px-8">
          <div className="mx-auto w-full max-w-xl">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[#7a8296]">
              <Gauge className="h-4 w-4" strokeWidth={1.5} />
              <span>03 · {PORTFOLIO.journey.eyebrow}</span>
            </div>
            <h2 className="mt-2 text-[clamp(1.65rem,5vw,2.25rem)] font-medium leading-[1.1] tracking-[-0.025em] text-[#eef0f5]">
              {PORTFOLIO.journey.titlePrefix} {PORTFOLIO.journey.titleHighlight}
            </h2>

            <div className="mt-3 flex justify-start">
              <RpmShifterGauge
                gearFloat={gearFloat}
                gearIndex={activeIndex}
                gearLabels={gearLabels}
                compact
              />
            </div>

            <div className="ink-card mt-4 overflow-hidden rounded-2xl">
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <motion.div style={{ x: bgX }} className="absolute inset-y-0 -left-[1%] w-[108%]">
                  {VIDEO_ASSETS.journeyBg ? (
                    <video
                      src={VIDEO_ASSETS.journeyBg}
                      poster={isNight ? '/images/journey-bg-night-pixel.jpg' : '/images/journey-bg-pixel.jpg'}
                      autoPlay loop muted playsInline
                      className="h-full w-full object-cover object-bottom"
                    />
                  ) : (
                    <>
                      <img
                        src="/images/journey-bg-pixel.jpg"
                        alt="Sunset Japanese coastal highway pixel art"
                        className={`pixelated absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-500 ${
                          isNight ? 'opacity-0' : 'opacity-100'
                        }`}
                      />
                      <img
                        src="/images/journey-bg-night-pixel.jpg"
                        alt="Midnight Japanese coastal highway pixel art"
                        className={`pixelated absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-500 ${
                          isNight ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    </>
                  )}
                  <DynamicSkyLayer isNight={isNight} variant="journey" />
                </motion.div>

                <motion.div
                  style={{ left: carLeft }}
                  className="pointer-events-none absolute bottom-[15%] z-20 w-[26%] min-w-[92px] -translate-x-1/2"
                >
                  <JdmCarRig
                    moving={moving}
                    direction={direction}
                    burstKey={burstKey}
                    isNight={isNight}
                  />
                </motion.div>
              </div>

              <div className="border-t border-[#eef0f5]/8 bg-[#11141c] p-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-xs tabular-nums">
                      <span className="text-[#e8b84b]">{current.year}</span>
                      <span className="text-[#7a8296]">{current.location}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-medium text-[#eef0f5]">{current.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#a3a9b8]">
                      {current.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="ink-card relative mt-4 flex items-center justify-between rounded-xl px-3 py-2">
              <div className="pointer-events-none absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-[#eef0f5]/10">
                <motion.div style={{ width: progressBar }} className="h-full bg-[#e8b84b]" />
              </div>
              {stops.map((stop, idx) => (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => scrollToGear(idx)}
                  className={`relative z-10 flex h-8 min-w-[36px] cursor-pointer items-center justify-center rounded-md border px-2 font-mono text-xs tabular-nums transition-colors ${
                    idx === activeIndex
                      ? 'border-[#e8b84b] bg-[#e8b84b] text-[#0b0d14]'
                      : idx < activeIndex
                        ? 'border-[#e8b84b]/40 bg-[#1a1e28] text-[#e8b84b]'
                        : 'border-[#eef0f5]/10 bg-[#11141c] text-[#7a8296]'
                  }`}
                >
                  {stop.gear}
                </button>
              ))}
            </div>
            <p className="mt-2 text-center font-mono text-xs text-[#7a8296]">
              Scroll down to shift gears
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
