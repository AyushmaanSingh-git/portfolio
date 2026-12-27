import { useRef, useState, useEffect } from 'react'
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion'
import {
  Sun,
  Moon,
  Music2,
  Volume2,
  MessageSquare,
  ArrowUpRight,
  Disc3,
  ChevronLeft,
  ChevronRight,
  Mail,
  Copy,
  Check,
  Code2,
  Briefcase,
  Camera,
} from 'lucide-react'
import { PORTFOLIO, VIDEO_ASSETS, type ProjectItem } from '../data/portfolio'
import { DynamicSkyLayer } from './DynamicSkyLayer'
import { JdmCarRig } from './JdmCarRig'
import { SonyWx150Viewer } from './SonyWx150Viewer'

interface HorizontalReelProps {
  isNight: boolean
  onToggleTheme: () => void
  musicPlaying: boolean
  onToggleMusic: () => void
  onOpenAsk: () => void
  onOpenResume: () => void
  onSelectProject: (p: ProjectItem) => void
}

const CHAPTERS = [
  { id: '00', label: 'Intro', at: 0.0 },
  { id: '01', label: 'About', at: 0.25 },
  { id: '02', label: 'Work', at: 0.43 },
  { id: '03', label: 'Journey', at: 0.59 },
  { id: '04', label: 'Toolkit', at: 0.72 },
  { id: '05', label: 'WX150', at: 0.85 },
  { id: '06', label: 'Contact', at: 0.99 },
]

export function HorizontalReel({
  isNight,
  onToggleTheme,
  musicPlaying,
  onToggleMusic,
  onOpenAsk,
  onOpenResume,
  onSelectProject,
}: HorizontalReelProps) {
  const outerRef = useRef<HTMLDivElement | null>(null)
  const reelRef = useRef<HTMLDivElement | null>(null)
  const [maxTranslate, setMaxTranslate] = useState(4600)
  const [activeChapter, setActiveChapter] = useState(0)
  const [carMoving, setCarMoving] = useState(false)
  const [carDir, setCarDir] = useState<1 | -1>(1)
  const [burstKey, setBurstKey] = useState(0)
  const [stopIdx, setStopIdx] = useState(0)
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

  // Main Left -> Right cinema rail
  const reelX = useTransform(scrollYProgress, [0, 1], [0, -maxTranslate])

  // Opening camera zoom & pan choreography inside Panel 00 (inspired by ex 3d.mov 00:01–00:09!)
  const heroZoomScale = useTransform(scrollYProgress, [0, 0.08, 0.16, 0.24], [1.0, 1.38, 1.48, 1.15])
  const heroPanX = useTransform(scrollYProgress, [0, 0.08, 0.16, 0.24], ['0%', '14%', '-14%', '-6%'])
  const heroPanY = useTransform(scrollYProgress, [0, 0.08, 0.16, 0.24], ['0%', '2%', '-10%', '-2%'])
  const introTitleOp = useTransform(scrollYProgress, [0, 0.055], [1, 0])
  const focusGarageOp = useTransform(scrollYProgress, [0.055, 0.08, 0.115, 0.13], [0, 1, 1, 0])
  const focusMeOp = useTransform(scrollYProgress, [0.13, 0.155, 0.195, 0.215], [0, 1, 1, 0])

  // Global mini JDM coupe scrubber sliding along bottom hairline road 0% -> 100%
  const scrubberLeft = useTransform(scrollYProgress, [0, 1], ['2%', '96%'])
  const scrubberFill = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setCarDir(v >= prevScrollRef.current ? 1 : -1)
    prevScrollRef.current = v
    setCarMoving(true)
    if (moveTimer.current) window.clearTimeout(moveTimer.current)
    moveTimer.current = window.setTimeout(() => setCarMoving(false), 160)

    let next = 0
    for (let i = 0; i < CHAPTERS.length; i++) {
      if (v >= CHAPTERS[i].at - 0.04) next = i
    }
    if (next !== activeChapter) {
      setActiveChapter(next)
      setBurstKey((k) => k + 1)
    }
  })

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

  const jumpToChapter = (idx: number) => {
    if (!outerRef.current) return
    const targetProgress = CHAPTERS[idx].at
    const top = outerRef.current.offsetTop
    const scrollable = outerRef.current.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + targetProgress * scrollable, behavior: 'smooth' })
  }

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

  const currentStop = PORTFOLIO.journey.stops[stopIdx]
  const off = PORTFOLIO.offHours

  return (
    <div ref={outerRef} className="relative hidden lg:block" style={{ height: '620vh' }}>
      {/* Quiet Fixed Top Bar (minimal ex 3d.mov restraint) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-8 py-5">
        <button
          type="button"
          onClick={() => jumpToChapter(0)}
          className="pointer-events-auto flex cursor-pointer items-center gap-3 group"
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
          {/* PANEL 00 — Full-Bleed Pixel Touge Camera-Zoom Opening (135vw)    */}
          {/* ================================================================ */}
          <section className="relative flex h-full w-[135vw] shrink-0 items-center justify-center overflow-hidden border-r border-white/10">
            <motion.div
              style={{ scale: heroZoomScale, x: heroPanX, y: heroPanY }}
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
              <div className="scanlines absolute inset-0 opacity-35" />
            </motion.div>

            {/* Subtle dark vignette for razor-sharp minimal editorial text */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0d1026]/45 via-transparent to-[#0d1026]/72" />

            {/* Opening Quiet Center Title (no pill clutter!) */}
            <motion.div
              style={{ opacity: introTitleOp }}
              className="pointer-events-none relative z-10 max-w-3xl -translate-x-[17vw] text-center"
            >
              <p className="font-hand text-[34px] text-[#ffc93c] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                hey, Ayushmaan here
              </p>
              <h1
                className={`mt-1 font-display text-[clamp(3.2rem,7vw,5.8rem)] font-bold leading-[0.98] tracking-[-0.04em] ${
                  isNight
                    ? 'text-[#f7f3e8] drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]'
                    : 'text-[#0d1026] drop-shadow-[0_2px_20px_rgba(255,248,232,0.95)]'
                }`}
              >
                Ayushmaan Singh
              </h1>
              <p
                className={`mx-auto mt-4 max-w-lg text-[16px] font-medium leading-relaxed ${
                  isNight
                    ? 'text-[#eef1fa]/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]'
                    : 'inline-block rounded-full bg-[#f7f3e8]/80 px-5 py-1.5 text-[#141938] backdrop-blur-sm'
                }`}
              >
                1st-year B.Tech CSE undergrad at Graphic Era, Dehradun — C, Python, software &amp; late-night JDM aesthetics.
              </p>
              <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.28em] text-[#ffc93c]">
                scroll down to move right →
              </p>
            </motion.div>
          </section>

          {/* ================================================================ */}
          {/* PANEL 01 — Résumé & Story (ex 3d.mov hairline column)            */}
          {/* ================================================================ */}
          <section className="flex h-full w-[66vw] shrink-0 flex-col justify-center border-r border-white/12 px-16 py-24">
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

            {/* Minimal Hairline Timeline (just like 00:02–00:08 of ex 3d.mov!) */}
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
          {/* PANEL 02 — Selected Work (Minimal Underlined Rows + Hover Preview)*/}
          {/* ================================================================ */}
          <section className="flex h-full w-[74vw] shrink-0 flex-col justify-center border-r border-white/12 px-16 py-24">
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
              {/* Hairline Underlined Rows (signature ex 3d.mov aesthetic!) */}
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

              {/* Floating Row-Hover Preview Card */}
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
          {/* PANEL 03 — Sunset Highway Journey (Interactive 7-Stop Strip)     */}
          {/* ================================================================ */}
          <section className="flex h-full w-[76vw] shrink-0 flex-col justify-center border-r border-white/12 px-16 py-20">
            <div className="flex items-end justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#e99824]">
                  03 · The Journey (Template)
                </p>
                <h2 className="mt-2 font-display text-5xl font-bold tracking-[-0.03em] text-[#f7f3e8]">
                  One chapter at a time.
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStopIdx((i) => Math.max(0, i - 1))}
                  disabled={stopIdx === 0}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 text-[#f7f3e8] hover:border-[#ffc93c] disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setStopIdx((i) => Math.min(PORTFOLIO.journey.stops.length - 1, i + 1))}
                  disabled={stopIdx === PORTFOLIO.journey.stops.length - 1}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#ffc93c] text-[#0d1026] disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative mt-6 overflow-hidden rounded-3xl border-2 border-[#f7f3e8]/85 shadow-2xl">
              <div className="relative aspect-[16/7.6] w-full overflow-hidden">
                <img
                  src="/images/journey-bg-pixel.jpg"
                  alt="Sunset Japanese coastal highway pixel art"
                  className="pixelated h-full w-full object-cover object-bottom"
                />
                <motion.div
                  animate={{ left: `clamp(12%, ${currentStop.position}%, 86%)` }}
                  transition={{ type: 'spring', stiffness: 150, damping: 22 }}
                  className="pointer-events-none absolute bottom-[10%] z-20 w-[20%] max-w-[200px] -translate-x-1/2"
                >
                  <JdmCarRig moving={false} direction={1} burstKey={stopIdx} isNight={isNight} />
                </motion.div>

                <div className="absolute right-6 top-6 w-[320px] rounded-2xl border border-white/20 bg-[#111633]/92 p-5 backdrop-blur-md">
                  <span className="rounded-full bg-[#ffc93c] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#0d1026]">
                    {currentStop.year}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-bold text-[#f7f3e8]">
                    {currentStop.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#cfd4e6]">
                    {currentStop.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              {PORTFOLIO.journey.stops.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStopIdx(idx)}
                  className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] font-bold transition ${
                    idx === stopIdx
                      ? 'border-[#ffc93c] bg-[#ffc93c] text-[#0d1026]'
                      : 'border-white/20 text-[#b8bfd6] hover:border-white/50'
                  }`}
                >
                  {s.year}
                </button>
              ))}
            </div>
          </section>

          {/* ================================================================ */}
          {/* PANEL 04 — Real GitHub Toolkit                                   */}
          {/* ================================================================ */}
          <section className="flex h-full w-[60vw] shrink-0 flex-col justify-center border-r border-white/12 px-16 py-24">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#a78bfa]">
              04 · Toolkit &amp; Rig
            </p>
            <h2 className="mt-2 font-display text-5xl font-bold tracking-[-0.03em] text-[#f7f3e8]">
              Stack &amp; tools.
            </h2>
            <p className="mt-3 max-w-lg text-sm text-[#b8bfd6]">
              Real languages, editors, and media tools pulled directly from GitHub (`AyushmaanSingh-git`).
            </p>

            <div className="mt-8 grid max-w-2xl grid-cols-4 gap-3.5">
              {PORTFOLIO.toolkit.map((tool) => (
                <button
                  key={tool.name}
                  type="button"
                  onClick={() => setSelectedTool(tool)}
                  className={`group flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition hover:-translate-y-1 ${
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
          {/* PANEL 05 — 3D Sony DSC-WX150 Cyber-shot + Off-the-Clock Board    */}
          {/* ================================================================ */}
          <section className="flex h-full w-[86vw] shrink-0 items-center gap-12 border-r border-white/12 px-16 py-24">
            {/* True Interactive Three.js 3D Sony Cyber-shot DSC-WX150! */}
            <div className="flex w-[48%] flex-col items-center">
              <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.24em] text-[#ff8aa3]">
                05 · Off the Clock · 3D Model
              </p>
              <SonyWx150Viewer isNight={isNight} />
            </div>

            {/* Clean Personal Cards */}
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
                  Drag the WX150 around — flip it to check the LCD!
                </p>
              </div>
            </div>
          </section>

          {/* ================================================================ */}
          {/* PANEL 06 — Contact Finale                                        */}
          {/* ================================================================ */}
          <section className="flex h-full w-[72vw] shrink-0 flex-col justify-center px-16 py-24">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#ffc93c]">
              06 · Contact
            </p>
            <h2 className="mt-3 font-display text-6xl font-bold leading-[1.02] tracking-[-0.035em] text-[#f7f3e8]">
              Let’s build something <span className="hl-yellow-pill">real.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm text-[#b8bfd6]">
              Reach out on any link below, or press <kbd className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[10px] text-[#ffc93c]">G</kbd>{' '}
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
                className="flex cursor-pointer items-center justify-between rounded-2xl bg-[#d93f5d] p-5 text-left text-white shadow-xl transition hover:-translate-y-1"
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
                className="flex items-center justify-between rounded-2xl bg-[#5549d6] p-5 text-white shadow-xl transition hover:-translate-y-1"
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
                className="flex items-center justify-between rounded-2xl bg-[#1c9e6c] p-5 text-white shadow-xl transition hover:-translate-y-1"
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
                className="flex items-center justify-between rounded-2xl bg-[#ffc93c] p-5 text-[#0d1026] shadow-xl transition hover:-translate-y-1"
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

        {/* Camera-Pan Story Beats pinned directly to the sticky stage (immune to reel transform!) */}
        <motion.div
          style={{ opacity: focusGarageOp }}
          className="pointer-events-none absolute left-[54%] top-[28%] z-30 max-w-sm rounded-2xl border-l-2 border-[#ffc93c] bg-[#0d1026]/55 p-5 pl-5 text-left backdrop-blur-sm"
        >
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#ffc93c]">
            00.1 · BASE
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold text-[#f7f3e8] drop-shadow-lg">
            Dehradun | Varanasi
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#e6eaf5]/95 drop-shadow">
            Building small sharp tools, mastering C &amp; Python fundamentals, and learning by shipping cleanly.
          </p>
        </motion.div>

        <motion.div
          style={{ opacity: focusMeOp }}
          className="pointer-events-none absolute left-[10%] top-[28%] z-30 max-w-sm rounded-2xl border-l-2 border-[#e04f6e] bg-[#0d1026]/55 p-5 pl-5 text-left backdrop-blur-sm"
        >
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#ff8aa3]">
            00.2 · PERSONA
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold text-[#f7f3e8] drop-shadow-lg">
            Software first. JDM vibe always.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#e6eaf5]/95 drop-shadow">
            Shooting vintage Sony CCD compact cameras, spinning late-night playlists, and keeping scale cars on the shelf.
          </p>
        </motion.div>

        {/* ================================================================== */}
        {/* GLOBAL BOTTOM MINI-CAR SCRUBBER RAIL (Concept C signature touch!)  */}
        {/* ================================================================== */}
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-8 pb-4 pt-2">
          <div className="relative mx-auto flex max-w-6xl items-center">
            {/* Hairline Highway Track */}
            <div className="relative h-[2px] w-full bg-white/15">
              <motion.div
                style={{ width: scrubberFill }}
                className="h-full bg-gradient-to-r from-[#3165ad] via-[#ffc93c] to-[#e04f6e]"
              />
              {/* Tiny sleek JDM coupe driving 0% -> 100% synced to entire website scroll! */}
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
              {activeChapter === CHAPTERS.length - 1 ? 'end of reel' : 'keep scrolling →'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
