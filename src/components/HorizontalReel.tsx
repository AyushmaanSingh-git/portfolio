import { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent } from 'framer-motion'
import {
  Sun,
  Moon,
  Music2,
  Volume2,
  MessageSquare,
  ArrowUpRight,
  Disc3,
  Mail,
  Copy,
  Check,
  Code2,
  Briefcase,
  Camera,
  Aperture,
} from 'lucide-react'
import { PORTFOLIO, VIDEO_ASSETS, type ProjectItem } from '../data/portfolio'
import { DynamicSkyLayer } from './DynamicSkyLayer'
import { JdmCarRig } from './JdmCarRig'
import { SonyWx150Viewer } from './SonyWx150Viewer'
import { AyushmaanHero3D } from './AyushmaanHero3D'
import { RpmShifterGauge } from './RpmShifterGauge'

interface HorizontalReelProps {
  isNight: boolean
  onToggleTheme: () => void
  musicPlaying: boolean
  onToggleMusic: () => void
  onOpenAsk: () => void
  onOpenResume: () => void
  onOpenCamera: () => void
  onSelectProject: (p: ProjectItem) => void
}

const CHAPTERS = [
  { id: '00', label: 'Intro' },
  { id: '01', label: 'About' },
  { id: '02', label: 'Work' },
  { id: '03', label: 'Gearbox' },
  { id: '04', label: 'Toolkit' },
  { id: '05', label: 'WX150' },
  { id: '06', label: 'Contact' },
]

// Piecewise scroll timeline (outer container is 860vh tall):
//   0.00 -> 0.06  : Hero showcase (Panel 00 holds flush at 0)
//   0.06 -> 0.34  : Horizontal glide Panel 00 -> Panel 03 (passes About & Work)
//   0.34 -> 0.68  : Panel 03 Gearbox HOLD — scrolling drives car through ALL 7 gears (0 -> 6)!
//   0.68 -> 1.00  : Horizontal glide Panel 03 -> Panel 06 (passes Toolkit, WX150, Contact)
const T_HERO_END = 0.06
const T_GEAR_START = 0.34
const T_GEAR_END = 0.68

export function HorizontalReel({
  isNight,
  onToggleTheme,
  musicPlaying,
  onToggleMusic,
  onOpenAsk,
  onOpenResume,
  onOpenCamera,
  onSelectProject,
}: HorizontalReelProps) {
  const outerRef = useRef<HTMLDivElement | null>(null)
  const reelRef = useRef<HTMLDivElement | null>(null)
  const panelRefs = useRef<(HTMLElement | null)[]>([])

  const [maxTranslate, setMaxTranslate] = useState(4600)
  const [journeyOffset, setJourneyOffset] = useState(2400)
  const [panelOffsets, setPanelOffsets] = useState<number[]>([0, 1440, 2390, 3456, 4896, 5760, 6998])

  const [activeChapter, setActiveChapter] = useState(0)
  const [carMoving, setCarMoving] = useState(false)
  const [carDir, setCarDir] = useState<1 | -1>(1)
  const [burstKey, setBurstKey] = useState(0)

  // Live scroll-driven gearbox state (0.0 -> 6.0)
  const [gearFloat, setGearFloat] = useState(0)
  const [gearIdx, setGearIdx] = useState(0)
  const [journeyMoving, setJourneyMoving] = useState(false)
  const prevGearIdxRef = useRef(0)

  const [hoveredWork, setHoveredWork] = useState<ProjectItem | null>(null)
  const [workFilter, setWorkFilter] = useState<(typeof PORTFOLIO.work.categories)[number]>('All')
  const [copied, setCopied] = useState(false)
  const [selectedTool, setSelectedTool] = useState<(typeof PORTFOLIO.toolkit)[number] | null>(null)

  const prevScrollRef = useRef(0)
  const moveTimer = useRef<number | null>(null)

  useEffect(() => {
    const measure = () => {
      if (!reelRef.current) return
      const extra = Math.max(0, reelRef.current.scrollWidth - window.innerWidth)
      setMaxTranslate(extra)
      const offsets = panelRefs.current.map((el) => el?.offsetLeft ?? 0)
      setPanelOffsets(offsets)
      if (offsets[3] !== undefined) setJourneyOffset(offsets[3])
    }
    measure()
    window.addEventListener('resize', measure)
    const ro = new ResizeObserver(measure)
    if (reelRef.current) ro.observe(reelRef.current)
    return () => {
      window.removeEventListener('resize', measure)
      ro.disconnect()
    }
  }, [])

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ['start start', 'end end'],
  })

  const stops = PORTFOLIO.journey.stops
  const maxGearIdx = stops.length - 1
  const gearLabels = stops.map((s) => s.gear)

  // Main Left -> Right cinema rail with clean hold on Panel 03 so scroll drives every gear!
  const reelX = useTransform(
    scrollYProgress,
    [0, T_HERO_END, T_GEAR_START, T_GEAR_END, 1],
    [0, 0, -journeyOffset, -journeyOffset, -maxTranslate],
  )

  // Subtle depth zoom on Hero backdrop as user begins scrolling
  const heroZoomScale = useTransform(scrollYProgress, [0, 0.14], [1.0, 1.1])

  // Continuous gearbox car progress inside Panel 03
  const gearFloatMV = useTransform(scrollYProgress, [T_GEAR_START, T_GEAR_END], [0, maxGearIdx], {
    clamp: true,
  })
  const carJourneyLeft = useTransform(gearFloatMV, [0, maxGearIdx], ['10%', '86%'])
  const journeyBgX = useTransform(gearFloatMV, [0, maxGearIdx], ['0%', '-6%'])
  const gearProgressFill = useTransform(gearFloatMV, [0, maxGearIdx], ['0%', '100%'])

  // Global mini JDM coupe scrubber sliding along bottom hairline road 0% -> 100%
  const scrubberLeft = useTransform(scrollYProgress, [0, 1], ['2%', '96%'])
  const scrubberFill = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  const progressForChapter = (idx: number): number => {
    if (idx <= 0) return 0
    if (idx === 3) return T_GEAR_START
    if (idx >= CHAPTERS.length - 1) return 1
    const offset = panelOffsets[idx] ?? 0
    if (idx < 3) {
      const ratio = journeyOffset > 0 ? Math.min(1, offset / journeyOffset) : 0
      return T_HERO_END + ratio * (T_GEAR_START - T_HERO_END)
    }
    const span = Math.max(1, maxTranslate - journeyOffset)
    const ratio = Math.min(1, Math.max(0, (offset - journeyOffset) / span))
    return T_GEAR_END + ratio * (1 - T_GEAR_END)
  }

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const dir: 1 | -1 = v >= prevScrollRef.current ? 1 : -1
    setCarDir(dir)
    prevScrollRef.current = v
    setCarMoving(true)

    const inJourney = v >= T_GEAR_START - 0.005 && v <= T_GEAR_END + 0.005
    setJourneyMoving(inJourney)

    if (moveTimer.current) window.clearTimeout(moveTimer.current)
    moveTimer.current = window.setTimeout(() => {
      setCarMoving(false)
      setJourneyMoving(false)
    }, 170)

    // Update live gear float & active gear index continuously from scroll
    const rawGear =
      v <= T_GEAR_START
        ? 0
        : v >= T_GEAR_END
          ? maxGearIdx
          : ((v - T_GEAR_START) / (T_GEAR_END - T_GEAR_START)) * maxGearIdx
    setGearFloat(rawGear)
    const nextGear = Math.min(maxGearIdx, Math.max(0, Math.round(rawGear)))
    if (nextGear !== prevGearIdxRef.current) {
      prevGearIdxRef.current = nextGear
      setGearIdx(nextGear)
      setBurstKey((k) => k + 1)
    }

    // Track active chapter indicator
    let nextCh = 0
    if (v >= T_GEAR_END + 0.01) {
      const span = Math.max(1, maxTranslate - journeyOffset)
      const currentX = journeyOffset + ((v - T_GEAR_END) / (1 - T_GEAR_END)) * span
      for (let i = 4; i < CHAPTERS.length; i++) {
        if (currentX >= (panelOffsets[i] ?? Infinity) - window.innerWidth * 0.45) nextCh = i
      }
    } else if (v >= T_GEAR_START - 0.02) {
      nextCh = 3
    } else if (v >= T_HERO_END) {
      const currentX = ((v - T_HERO_END) / (T_GEAR_START - T_HERO_END)) * journeyOffset
      for (let i = 1; i <= 2; i++) {
        if (currentX >= (panelOffsets[i] ?? Infinity) - window.innerWidth * 0.4) nextCh = i
      }
    }
    if (nextCh !== activeChapter) setActiveChapter(nextCh)
  })

  useEffect(() => {
    return () => {
      if (moveTimer.current) window.clearTimeout(moveTimer.current)
    }
  }, [])

  const jumpToProgress = (targetProgress: number) => {
    if (!outerRef.current) return
    const top = outerRef.current.offsetTop
    const scrollable = outerRef.current.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + targetProgress * scrollable, behavior: 'smooth' })
  }

  const jumpToChapter = (idx: number) => {
    jumpToProgress(progressForChapter(idx))
  }

  const jumpToGear = (idx: number) => {
    const clamped = Math.max(0, Math.min(maxGearIdx, idx))
    const p = T_GEAR_START + (clamped / maxGearIdx) * (T_GEAR_END - T_GEAR_START)
    jumpToProgress(p)
  }

  // Keyboard Left/Right + social shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === 'arrowright') jumpToChapter(Math.min(CHAPTERS.length - 1, activeChapter + 1))
      if (k === 'arrowleft') jumpToChapter(Math.max(0, activeChapter - 1))
      if (k === 'g') window.open('https://github.com/AyushmaanSingh-git', '_blank', 'noreferrer')
      if (k === 'i') window.open('https://www.instagram.com/teen.spiritphase/', '_blank', 'noreferrer')
      if (k === 'l') window.open('https://www.linkedin.com/in/ayushmaan-singh-73b710301', '_blank', 'noreferrer')
      if (k === 's') window.open('https://open.spotify.com/user/omq8jo4qm276n3a16tf1s8ecf?si=ca8eeda23ccc4a31', '_blank', 'noreferrer')
      if (k === 'e') window.location.href = `mailto:${PORTFOLIO.brand.email}`
      if (k === 'r') onOpenResume()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO.brand.email)
    } catch {
      // ignore restricted clipboard
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const filteredProjects =
    workFilter === 'All'
      ? PORTFOLIO.work.projects
      : PORTFOLIO.work.projects.filter((p) => p.category === workFilter)

  const currentGear = stops[gearIdx]
  const off = PORTFOLIO.offHours

  return (
    <div ref={outerRef} className="relative hidden lg:block" style={{ height: '860vh' }}>
      {/* Quiet Fixed Top Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-8 py-5">
        <button
          type="button"
          onClick={() => jumpToChapter(0)}
          className="pointer-events-auto group flex cursor-pointer items-center gap-3"
        >
          <img
            src="/images/avatar-pixel.jpg"
            alt="Ayushmaan pixel avatar"
            className="pixelated h-9 w-9 rounded-full border border-[#f7f3e8]/60 object-cover transition group-hover:scale-105"
          />
          <div className="text-left leading-tight">
            <p className="font-display text-sm font-bold tracking-wide text-[#f7f3e8] drop-shadow">
              Ayushmaan Singh
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#b8bfd6]">
              {CHAPTERS[activeChapter].id} · {CHAPTERS[activeChapter].label}
            </p>
          </div>
        </button>

        <nav className="pointer-events-auto flex items-center gap-5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e6eaf5]">
          <button
            type="button"
            onClick={onOpenCamera}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[#ff94ab] transition hover:text-[#ffc93c]"
          >
            <Aperture className="h-3.5 w-3.5" />
            <span>Snap</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#ffc93c]"
          >
            {isNight ? <Sun className="h-3.5 w-3.5 text-[#ffc93c]" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{isNight ? 'Day' : 'Night'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleMusic}
            className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#ffc93c]"
          >
            {musicPlaying ? <Volume2 className="h-3.5 w-3.5 text-[#ffc93c]" /> : <Music2 className="h-3.5 w-3.5" />}
            <span>{musicPlaying ? 'On' : 'Sound'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenAsk}
            className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#ffc93c]"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Ask</span>
          </button>
          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex cursor-pointer items-center gap-1 border-b border-[#ffc93c] pb-0.5 text-[#ffc93c] transition hover:opacity-80"
          >
            <span>Resume</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </nav>
      </header>

      {/* Sticky Full-Viewport Horizontal Stage */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#0d1026]">
        <motion.div
          ref={reelRef}
          style={{ x: reelX }}
          className="flex h-full w-max items-stretch will-change-transform"
        >
          {/* ================================================================ */}
          {/* PANEL 00 — Original JDM Touge Backdrop + 3D Ayushmaan Centerpiece */}
          {/* ================================================================ */}
          <section
            ref={(el) => { panelRefs.current[0] = el }}
            className="relative flex h-full w-[100vw] shrink-0 items-center overflow-hidden border-r border-white/10"
          >
            <motion.div
              style={{ scale: heroZoomScale }}
              className="pointer-events-none absolute inset-0 origin-center"
            >
              {VIDEO_ASSETS.heroNight ? (
                <video
                  src={VIDEO_ASSETS.heroNight}
                  poster="/images/hero-night-pixel.jpg"
                  autoPlay loop muted playsInline
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${isNight ? 'opacity-100' : 'opacity-0'}`}
                />
              ) : (
                <img
                  src="/images/hero-night-pixel.jpg"
                  alt="Midnight pixel-art JDM touge scene"
                  className={`pixelated absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${isNight ? 'opacity-100' : 'opacity-0'}`}
                />
              )}
              {VIDEO_ASSETS.heroDay ? (
                <video
                  src={VIDEO_ASSETS.heroDay}
                  poster="/images/hero-day-pixel.jpg"
                  autoPlay loop muted playsInline
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${isNight ? 'opacity-0' : 'opacity-100'}`}
                />
              ) : (
                <img
                  src="/images/hero-day-pixel.jpg"
                  alt="Golden-hour pixel-art Japanese coastal pass"
                  className={`pixelated absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${isNight ? 'opacity-0' : 'opacity-100'}`}
                />
              )}
              <DynamicSkyLayer isNight={isNight} variant="hero" />
              <div className="scanlines absolute inset-0 opacity-30" />
            </motion.div>

            {/* Atmospheric scrim keeping original JDM garage & cars vividly visible */}
            <div
              className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
                isNight
                  ? 'bg-gradient-to-r from-[#0d1026]/82 via-[#0d1026]/32 to-[#0d1026]/28'
                  : 'bg-gradient-to-r from-[#0d1026]/58 via-[#0d1026]/12 to-transparent'
              }`}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0d1026]/85 to-transparent" />

            <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-12 items-center gap-8 px-12 pt-10">
              {/* Left Editorial Intro */}
              <div className="col-span-6 text-left">
                <p className="font-hand text-[32px] text-[#ffc93c] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                  hey, Ayushmaan here
                </p>
                <h1 className="mt-1 font-display text-[clamp(3.2rem,5.4vw,5rem)] font-bold leading-[0.98] tracking-[-0.04em] text-[#f7f3e8] drop-shadow-[0_6px_26px_rgba(0,0,0,0.75)]">
                  Ayushmaan<br />Singh
                </h1>
                <p className="mt-4 max-w-md text-[15px] font-medium leading-relaxed text-[#eef1fa]/92 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                  1st-year B.Tech CSE undergrad at Graphic Era, Dehradun — C, Python, software &amp; late-night JDM aesthetics.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => jumpToChapter(3)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#ffc93c] px-5 py-2.5 font-mono text-xs font-extrabold uppercase tracking-wider text-[#0d1026] shadow-xl transition hover:brightness-105"
                  >
                    <span>Start the drive →</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCamera}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#f7f3e8]/45 bg-[#0d1026]/65 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#f7f3e8] backdrop-blur-sm transition hover:border-[#e04f6e] hover:text-[#ff94ab]"
                  >
                    <Aperture className="h-3.5 w-3.5" />
                    <span>Shutter</span>
                  </button>
                </div>

                <p className="mt-8 font-mono text-[10.5px] uppercase tracking-[0.26em] text-[#ffc93c]/90">
                  scroll down to move right →
                </p>
              </div>

              {/* Right 3D Character Centerpiece floating directly over the JDM Touge */}
              <div className="col-span-6 flex justify-center">
                <AyushmaanHero3D isNight={isNight} />
              </div>
            </div>
          </section>

          {/* ================================================================ */}
          {/* PANEL 01 — Résumé & Story                                        */}
          {/* ================================================================ */}
          <section
            ref={(el) => { panelRefs.current[1] = el }}
            className="flex h-full w-[66vw] shrink-0 flex-col justify-center border-r border-white/12 px-16 py-24"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#ffc93c]">
              01 · About &amp; Résumé
            </p>
            <h2 className="mt-3 font-display text-5xl font-bold tracking-[-0.03em] text-[#f7f3e8]">
              Calm focus, <span className="hl-yellow">clean code.</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#c4cae0]">
              1st-year B.Tech CSE undergrad at <span className="font-semibold text-[#f7f3e8]">Graphic Era, Dehradun</span>.
              Currently mastering the fundamentals of <span className="text-[#ffc93c]">C</span> and{' '}
              <span className="text-[#ffc93c]">Python</span>. All experience entries below are clean templates ready to fill in later.
            </p>

            <div className="mt-10 max-w-xl space-y-6 border-l border-white/20 pl-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#ffc93c]">2026 — PRESENT</p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#f7f3e8]">Graphic Era University</h3>
                <p className="text-sm text-[#b8bfd6]">B.Tech in Computer Science &amp; Engineering · Dehradun</p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#9aa3c2]">YYYY — YYYY · TEMPLATE</p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#f7f3e8]/85">[Experience / Club Slot]</h3>
                <p className="text-sm text-[#9aa3c2]">Swap in internships, hackathons, or roles later in portfolio.ts.</p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#9aa3c2]">NOW · TEMPLATE</p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#f7f3e8]/85">[Currently Building]</h3>
                <p className="text-sm text-[#9aa3c2]">Placeholder slot for your active project or focus area.</p>
              </div>
            </div>

            <div className="mt-10 flex items-center gap-6">
              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex cursor-pointer items-center gap-2 border-b-2 border-[#ffc93c] pb-1 font-mono text-xs font-bold uppercase tracking-wider text-[#ffc93c] transition hover:opacity-80"
              >
                <span>Open printable résumé</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <a
                href="https://github.com/AyushmaanSingh-git"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#b8bfd6] transition hover:text-white"
              >
                <span>github/AyushmaanSingh-git</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>

          {/* ================================================================ */}
          {/* PANEL 02 — Selected Work                                         */}
          {/* ================================================================ */}
          <section
            ref={(el) => { panelRefs.current[2] = el }}
            className="flex h-full w-[74vw] shrink-0 flex-col justify-center border-r border-white/12 px-16 py-24"
          >
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#2fd3b6]">
                  02 · Selected Work (Template)
                </p>
                <h2 className="mt-2 font-display text-5xl font-bold tracking-[-0.03em] text-[#f7f3e8]">
                  Works
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {PORTFOLIO.work.categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setWorkFilter(cat)}
                    className={`cursor-pointer rounded-full border px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                      workFilter === cat
                        ? 'border-[#f7f3e8] bg-[#f7f3e8] text-[#0d1026]'
                        : 'border-white/20 text-[#b8bfd6] hover:border-white/50 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-12 items-start gap-10">
              <div className="col-span-7 divide-y divide-white/15 border-t border-b border-white/15">
                {filteredProjects.map((project) => {
                  const isHov = hoveredWork?.id === project.id
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onMouseEnter={() => setHoveredWork(project)}
                      onClick={() => onSelectProject(project)}
                      className="group flex w-full cursor-pointer items-center justify-between py-4 text-left transition hover:pl-2"
                    >
                      <div>
                        <span className="font-mono text-[10px] text-[#ffc93c]">{project.code}</span>
                        <p className={`font-display text-2xl font-bold transition ${isHov ? 'text-[#ffc93c]' : 'text-[#f7f3e8]'}`}>
                          {project.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#9aa3c2]">
                          {project.category}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[#9aa3c2] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#ffc93c]" />
                      </div>
                    </button>
                  )
                })}
              </div>

              <div className="col-span-5">
                {(() => {
                  const p = hoveredWork ?? filteredProjects[0]
                  if (!p) return null
                  return (
                    <div className="rounded-2xl border border-white/20 bg-[#141938]/90 p-6 shadow-2xl">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-[#ffc93c] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0d1026]">
                          {p.status}
                        </span>
                        <span className="font-mono text-[11px] text-[#9aa3c2]">{p.year}</span>
                      </div>
                      <h3 className="mt-4 font-display text-2xl font-bold text-[#f7f3e8]">{p.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#cfd4e6]">{p.tagline}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {p.stack.map((s) => (
                          <span key={s} className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-[#b8bfd6]">
                            {s}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProject(p)}
                        className="mt-5 inline-flex cursor-pointer items-center gap-1.5 border-b border-[#ffc93c] pb-0.5 font-mono text-xs font-bold text-[#ffc93c]"
                      >
                        Open spec sheet <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )
                })()}
              </div>
            </div>
          </section>

          {/* ================================================================ */}
          {/* PANEL 03 — Scroll-Driven Gearbox (NO arrows! RPM + H-Shifter!)   */}
          {/* ================================================================ */}
          <section
            ref={(el) => { panelRefs.current[3] = el }}
            className="flex h-full w-[100vw] shrink-0 flex-col justify-center border-r border-white/12 px-14 pt-16 pb-16"
          >
            <div className="mx-auto w-full max-w-6xl">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#e99824]">
                    {PORTFOLIO.journey.eyebrow}
                  </p>
                  <h2 className="mt-1.5 font-display text-4xl font-bold tracking-[-0.03em] text-[#f7f3e8] xl:text-5xl">
                    Shift through the chapters.
                  </h2>
                  <p className="mt-1 font-mono text-[11px] text-[#9aa3c2]">
                    Keep scrolling — every gear from 1st through Overdrive advances automatically.
                  </p>
                </div>

                {/* Live Analog RPM Tachometer + H-Pattern Gear Shifter */}
                <RpmShifterGauge
                  gearFloat={gearFloat}
                  gearIndex={gearIdx}
                  gearLabels={gearLabels}
                />
              </div>

              <div className="relative mt-5 overflow-hidden rounded-3xl border-2 border-[#f7f3e8]/85 shadow-2xl">
                <div className="relative aspect-[16/7.0] w-full overflow-hidden">
                  <motion.div
                    style={{ x: journeyBgX }}
                    className="absolute inset-y-0 -left-[1%] w-[108%]"
                  >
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

                  {/* Scroll-synced Coupe cruising through Gears 1 -> Overdrive */}
                  <motion.div
                    style={{ left: carJourneyLeft }}
                    className="pointer-events-none absolute bottom-[10%] z-20 w-[18%] max-w-[200px] -translate-x-1/2"
                  >
                    <JdmCarRig
                      moving={journeyMoving}
                      direction={carDir}
                      burstKey={burstKey}
                      isNight={isNight}
                    />
                  </motion.div>

                  {/* Active Gear Milestone Card (smooth swap as each gear engages!) */}
                  <div className="absolute right-6 top-6 z-30 w-[330px]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentGear.id}
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{ duration: 0.22 }}
                        className="rounded-2xl border border-white/20 bg-[#111633]/92 p-5 shadow-2xl backdrop-blur-md"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#ffc93c] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#0d1026]">
                            {currentGear.year}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-widest text-[#9aa3c2]">
                            {currentGear.location}
                          </span>
                        </div>
                        <h3 className="mt-3 font-display text-2xl font-bold text-[#f7f3e8]">
                          {currentGear.title}
                        </h3>
                        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#ffc93c]">
                          {currentGear.subtitle}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-[#cfd4e6]">
                          {currentGear.description}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Clean Gear Indicator Strip (no Prev/Next arrows — scroll drives it, click optional) */}
              <div className="mt-4 flex items-center gap-3">
                <div className="relative flex flex-1 items-center justify-between rounded-full border border-white/15 bg-[#111633]/90 px-4 py-2">
                  <div className="pointer-events-none absolute inset-x-8 top-1/2 h-[2px] -translate-y-1/2 bg-white/12">
                    <motion.div
                      style={{ width: gearProgressFill }}
                      className="h-full bg-gradient-to-r from-[#ffc93c] via-[#1ea68f] to-[#e04f6e]"
                    />
                  </div>
                  {stops.map((s, idx) => {
                    const isActive = idx === gearIdx
                    const isPassed = idx < gearIdx
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => jumpToGear(idx)}
                        className={`relative z-10 cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] font-bold transition ${
                          isActive
                            ? 'border-[#ffc93c] bg-[#ffc93c] text-[#0d1026] shadow-[0_0_12px_rgba(255,201,60,0.45)]'
                            : isPassed
                              ? 'border-[#ffc93c]/60 bg-[#1c244f] text-[#ffc93c]'
                              : 'border-white/20 bg-[#111633] text-[#9aa3c2] hover:border-white/50 hover:text-white'
                        }`}
                      >
                        {s.year}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================ */}
          {/* PANEL 04 — Real GitHub Toolkit (flat clean hover, no pop-out!)   */}
          {/* ================================================================ */}
          <section
            ref={(el) => { panelRefs.current[4] = el }}
            className="flex h-full w-[60vw] shrink-0 flex-col justify-center border-r border-white/12 px-16 py-24"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#a78bfa]">
              04 · Toolkit &amp; Rig
            </p>
            <h2 className="mt-2 font-display text-5xl font-bold tracking-[-0.03em] text-[#f7f3e8]">
              Stack &amp; tools.
            </h2>
            <p className="mt-3 max-w-lg text-sm text-[#b8bfd6]">
              Real languages, editors, and media tools pulled directly from GitHub (AyushmaanSingh-git).
            </p>

            <div className="mt-8 grid max-w-2xl grid-cols-4 gap-3.5">
              {PORTFOLIO.toolkit.map((tool) => (
                <button
                  key={tool.name}
                  type="button"
                  onClick={() => setSelectedTool(tool)}
                  className={`flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-colors ${
                    selectedTool?.name === tool.name
                      ? 'border-[#ffc93c] bg-[#1a224d]'
                      : 'border-white/15 bg-[#141938]/80 hover:border-white/40'
                  }`}
                >
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl font-mono text-xs font-black"
                    style={{ backgroundColor: tool.bg, color: tool.color }}
                  >
                    {tool.abbr}
                  </span>
                  <span className="mt-3 text-sm font-bold text-[#f7f3e8]">{tool.name}</span>
                </button>
              ))}
            </div>
            <p className="mt-4 min-h-[20px] font-mono text-xs text-[#ffc93c]">
              {selectedTool ? `${selectedTool.name} — ${selectedTool.note}` : 'Click any tool to inspect.'}
            </p>
          </section>

          {/* ================================================================ */}
          {/* PANEL 05 — 3D Sony DSC-WX150 Cyber-shot + Live Shutter Feature   */}
          {/* ================================================================ */}
          <section
            ref={(el) => { panelRefs.current[5] = el }}
            className="flex h-full w-[86vw] shrink-0 items-center gap-12 border-r border-white/12 px-16 py-24"
          >
            <div className="flex w-[48%] flex-col items-center">
              <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.24em] text-[#ff8aa3]">
                05 · Off the Clock · 3D Model
              </p>
              <SonyWx150Viewer isNight={isNight} onOpenCamera={onOpenCamera} />
            </div>

            <div className="w-[52%] max-w-lg space-y-4">
              <h2 className="font-display text-4xl font-bold tracking-[-0.03em] text-[#f7f3e8]">
                Calm hands, <span className="hl-crimson">busy head.</span>
              </h2>
              <div className="grid grid-cols-2 gap-3.5">
                <div className="rounded-2xl border border-white/15 bg-[#fcf9f2] p-4 text-[#0d1026]">
                  <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#b83752]">
                    HOME ↔ CAMPUS
                  </p>
                  <p className="mt-2 font-display text-2xl font-extrabold">VNS ⇄ DDN</p>
                  <p className="mt-1 text-xs text-[#4f5670]">Varanasi · Dehradun</p>
                </div>

                <div className="rounded-2xl border border-white/15 bg-[#141938] p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] uppercase tracking-widest text-[#1ea68f]">
                      ON REPEAT
                    </span>
                    <Disc3 className="h-5 w-5 animate-spin text-[#1ea68f]" style={{ animationDuration: '9s' }} />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#dde2f2]">
                    {off.music.slice(0, 4).join(' · ')}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/15 bg-[#f7e58b] p-4 text-[#1d2238]">
                  <p className="font-mono text-[9px] font-bold uppercase tracking-widest opacity-65">
                    CINEMA &amp; GAMES
                  </p>
                  <p className="mt-1 font-hand text-[22px] leading-tight">
                    {off.cinema.slice(0, 3).join(' · ')}
                  </p>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-[#141938] p-4">
                  <p className="font-mono text-[9px] uppercase tracking-widest text-[#ffc93c]">
                    CAMERAS &amp; SCALE
                  </p>
                  <p className="mt-1 text-xs text-[#cfd4e6]">
                    Sony DSC-WX150 &amp; W110 · Hot Wheels · RC drift · CB350RS
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <img
                  src="/images/mascot.png"
                  alt="Ayushmaan pixel mascot"
                  className="pixelated h-16 w-auto"
                />
                <p className="font-hand text-[24px] text-[#ffc93c]">
                  Drag the WX150 around — or hit Shutter to snap a real photo!
                </p>
              </div>
            </div>
          </section>

          {/* ================================================================ */}
          {/* PANEL 06 — Contact Finale                                        */}
          {/* ================================================================ */}
          <section
            ref={(el) => { panelRefs.current[6] = el }}
            className="flex h-full w-[72vw] shrink-0 flex-col justify-center px-16 py-24"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#ffc93c]">
              06 · Contact
            </p>
            <h2 className="mt-3 font-display text-6xl font-bold leading-[1.02] tracking-[-0.035em] text-[#f7f3e8]">
              Let’s build something <span className="hl-yellow-pill">real.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm text-[#b8bfd6]">
              Reach out on any link below, or press{' '}
              <kbd className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[10px] text-[#ffc93c]">G</kbd>{' '}
              <kbd className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[10px] text-[#ffc93c]">I</kbd>{' '}
              <kbd className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[10px] text-[#ffc93c]">L</kbd>{' '}
              <kbd className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[10px] text-[#ffc93c]">S</kbd>{' '}
              <kbd className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[10px] text-[#ffc93c]">E</kbd>{' '}
              <kbd className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[10px] text-[#ffc93c]">R</kbd>.
            </p>

            <div className="mt-8 grid max-w-2xl grid-cols-2 gap-4">
              <button
                type="button"
                onClick={copyEmail}
                className="flex cursor-pointer items-center justify-between rounded-2xl bg-[#d93f5d] p-5 text-left text-white shadow-xl transition hover:brightness-105"
              >
                <div>
                  <p className="font-display text-lg font-bold">{copied ? 'Email copied!' : 'Email'}</p>
                  <p className="text-xs opacity-90">{PORTFOLIO.brand.email}</p>
                </div>
                {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
              </button>

              <a
                href="https://github.com/AyushmaanSingh-git"
                target="_blank" rel="noreferrer"
                className="flex items-center justify-between rounded-2xl bg-[#5549d6] p-5 text-white shadow-xl transition hover:brightness-105"
              >
                <div>
                  <p className="font-display text-lg font-bold">GitHub</p>
                  <p className="text-xs opacity-90">@AyushmaanSingh-git</p>
                </div>
                <Code2 className="h-5 w-5" />
              </a>

              <a
                href="https://www.linkedin.com/in/ayushmaan-singh-73b710301"
                target="_blank" rel="noreferrer"
                className="flex items-center justify-between rounded-2xl bg-[#1c9e6c] p-5 text-white shadow-xl transition hover:brightness-105"
              >
                <div>
                  <p className="font-display text-lg font-bold">LinkedIn</p>
                  <p className="text-xs opacity-90">in/ayushmaan-singh</p>
                </div>
                <Briefcase className="h-5 w-5" />
              </a>

              <a
                href="https://www.instagram.com/teen.spiritphase/"
                target="_blank" rel="noreferrer"
                className="flex items-center justify-between rounded-2xl bg-[#ffc93c] p-5 text-[#0d1026] shadow-xl transition hover:brightness-105"
              >
                <div>
                  <p className="font-display text-lg font-bold">Instagram</p>
                  <p className="text-xs opacity-85">@teen.spiritphase</p>
                </div>
                <Camera className="h-5 w-5" />
              </a>
            </div>

            <div className="mt-10 flex items-center gap-6 font-mono text-[11px] text-[#9aa3c2]">
              <button
                type="button"
                onClick={() => jumpToChapter(0)}
                className="cursor-pointer border-b border-white/25 pb-0.5 text-[#f7f3e8] hover:border-[#ffc93c] hover:text-[#ffc93c]"
              >
                ← Back to start
              </button>
              <a
                href={`mailto:${PORTFOLIO.brand.email}`}
                className="inline-flex items-center gap-1 hover:text-[#ffc93c]"
              >
                <Mail className="h-3.5 w-3.5" /> Mail directly
              </a>
            </div>
          </section>
        </motion.div>

        {/* Global Bottom Mini-Car Scrubber Rail */}
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-8 pb-4 pt-2">
          <div className="relative mx-auto flex max-w-6xl items-center">
            <div className="relative h-[2px] w-full bg-white/15">
              <motion.div
                style={{ width: scrubberFill }}
                className="h-full bg-gradient-to-r from-[#3165ad] via-[#ffc93c] to-[#e04f6e]"
              />
              <motion.div
                style={{ left: scrubberLeft }}
                className="pointer-events-none absolute -top-[21px] w-[58px] -translate-x-1/2"
              >
                <JdmCarRig
                  moving={carMoving}
                  direction={carDir}
                  burstKey={burstKey}
                  isNight={isNight}
                />
              </motion.div>
            </div>
          </div>
          <div className="mx-auto mt-2.5 flex max-w-6xl items-center justify-between">
            <div className="pointer-events-auto flex items-center gap-3">
              {CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  className={`cursor-pointer font-mono text-[10px] uppercase tracking-widest transition ${
                    activeChapter === idx
                      ? 'font-bold text-[#ffc93c]'
                      : 'text-[#8e97b6] hover:text-white'
                  }`}
                >
                  {ch.id} {ch.label}
                </button>
              ))}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#9aa3c2]">
              {activeChapter === 3
                ? `${currentGear.year} · scroll to shift`
                : activeChapter === CHAPTERS.length - 1
                  ? 'end of reel'
                  : 'keep scrolling →'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
