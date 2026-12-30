import { useRef, useState, useEffect, useCallback } from 'react'
import {
  motion,
  AnimatePresence,
  useMotionValue,
  animate,
  useTransform,
  useMotionValueEvent,
} from 'framer-motion'
import {
  Sun,
  Moon,
  Volume2,
  VolumeX,
  ChevronDown,
  Music,
  Zap,
  Upload,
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
import { synthRadio } from '../utils/synthRadio'
import { DynamicSkyLayer } from './DynamicSkyLayer'
import { JdmCarRig } from './JdmCarRig'
import { SonyWx150Viewer } from './SonyWx150Viewer'
import { AyushmaanHero3D } from './AyushmaanHero3D'
import {
  TachRedlineSmashOverlay,
  CameraFlashBurnOverlay,
  WarpSpeedLinesOverlay,
  OdometerHeading,
} from './ReelShowstoppers'
import { RpmShifterGauge } from './RpmShifterGauge'
import { ToolkitGiftStage } from './ToolkitGiftStage'

interface HorizontalReelProps {
  isNight: boolean
  onToggleTheme: () => void
  musicOn: boolean
  sfxOn: boolean
  trackName: string
  startAtVerse: boolean
  onToggleAllAudio: () => void
  onToggleMusicOnly: () => void
  onToggleSfxOnly: () => void
  onToggleStartAtVerse: () => void
  onLoadTrack: (file: File) => void
  modalOpen: boolean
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

// Discrete stop timeline (1 wheel gesture = strictly 1 stop):
//   Stop  0       : 00 Intro (0.00)
//   Stop  1       : 01 About
//   Stop  2       : 02 Work
//   Stops 3 .. 9  : 03 Gearbox (1st -> Overdrive, 7 discrete shifts)
//   Stop  10      : 04 Supra Hood entry (0.62)
//   Stop  11      : 04 Supra Hood wide open + 12 tools raised (0.82)
//   Stop  12      : 05 Blue Sony DSC-WX150 (iris opens cleanly)
//   Stop  13      : 06 Contact (1.00)
const T_HERO_END = 0
const T_GEAR_START = 0.25
const T_GEAR_END = 0.54
const T_TOOL_START = 0.62
const T_TOOL_END = 0.82
const TOTAL_STOPS = 14

export function HorizontalReel({
  isNight,
  onToggleTheme,
  musicOn,
  sfxOn,
  trackName,
  startAtVerse,
  onToggleAllAudio,
  onToggleMusicOnly,
  onToggleSfxOnly,
  onToggleStartAtVerse,
  onLoadTrack,
  modalOpen,
  onOpenAsk,
  onOpenResume,
  onOpenCamera,
  onSelectProject,
}: HorizontalReelProps) {
  const outerRef = useRef<HTMLDivElement | null>(null)
  const reelRef = useRef<HTMLDivElement | null>(null)
  const panelRefs = useRef<(HTMLElement | null)[]>([])
  const audioMenuRef = useRef<HTMLDivElement | null>(null)
  const trackInputRef = useRef<HTMLInputElement | null>(null)

  const [maxTranslate, setMaxTranslate] = useState(4980)
  const [journeyOffset, setJourneyOffset] = useState(2400)
  const [toolkitOffset, setToolkitOffset] = useState(3400)
  const [panelOffsets, setPanelOffsets] = useState<number[]>([0, 1440, 2390, 3456, 4896, 6336, 7574])

  const [stopIdx, setStopIdx] = useState(0)
  const [activeChapter, setActiveChapter] = useState(0)
  const [carMoving, setCarMoving] = useState(false)
  const [carDir, setCarDir] = useState<1 | -1>(1)
  const [burstKey, setBurstKey] = useState(0)
  const [tachBurstKey, setTachBurstKey] = useState(0)
  const [flashBurstKey, setFlashBurstKey] = useState(0)
  const [whipKey, setWhipKey] = useState(0)
  const [audioMenuOpen, setAudioMenuOpen] = useState(false)

  const [gearFloat, setGearFloat] = useState(0)
  const [gearIdx, setGearIdx] = useState(0)
  const [journeyMoving, setJourneyMoving] = useState(false)
  const prevGearIdxRef = useRef(0)

  const [hoveredWork, setHoveredWork] = useState<ProjectItem | null>(null)
  const [workFilter, setWorkFilter] = useState<(typeof PORTFOLIO.work.categories)[number]>('All')
  const [copied, setCopied] = useState(false)

  const stopIdxRef = useRef(0)
  const prevProgressRef = useRef(0)
  const ignitionScrollFiredRef = useRef(false)
  const lastStepTimeRef = useRef(0)
  const lastWheelDirRef = useRef<1 | -1 | 0>(0)
  const scrollAccumRef = useRef(0)
  const wheelIdleTimerRef = useRef<number | null>(null)
  const moveTimer = useRef<number | null>(null)
  const animControlsRef = useRef<ReturnType<typeof animate> | null>(null)

  const reelProgressMV = useMotionValue(0)
  const scrollYProgress = reelProgressMV

  useEffect(() => {
    const measure = () => {
      if (!reelRef.current) return
      const extra = Math.max(0, reelRef.current.scrollWidth - window.innerWidth)
      setMaxTranslate(extra)
      const offsets = panelRefs.current.map((el) => el?.offsetLeft ?? 0)
      setPanelOffsets(offsets)
      if (offsets[3] !== undefined) setJourneyOffset(offsets[3])
      if (offsets[4] !== undefined) setToolkitOffset(offsets[4])
    }
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('load', measure)
    const settleId = window.setTimeout(measure, 350)
    const ro = new ResizeObserver(measure)
    if (reelRef.current) ro.observe(reelRef.current)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('load', measure)
      window.clearTimeout(settleId)
      ro.disconnect()
    }
  }, [])

  const stops = PORTFOLIO.journey.stops
  const maxGearIdx = stops.length - 1
  const gearLabels = stops.map((s) => s.gear)

  const reelX = useTransform(
    scrollYProgress,
    [0, T_GEAR_START, T_GEAR_END, T_TOOL_START, T_TOOL_END, 1],
    [0, -journeyOffset, -journeyOffset, -toolkitOffset, -toolkitOffset, -maxTranslate],
  )

  // Per-section kinetic scroll choreography (distinct showstopper transition per chapter)
  // #3 Hero -> About: 3D depth warp punch-through paired with radial speed-lines
  const heroScale = useTransform(scrollYProgress, [0, 0.095], [1, 1.48])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.075, 0.11], [1, 0.52, 0])
  const heroRotateY = useTransform(scrollYProgress, [0, 0.095], [0, -14])
  const heroShutterEdgeOp = useTransform(scrollYProgress, [0, 0.025, 0.095], [0, 0.9, 0.25])
  const smokeX = useTransform(scrollYProgress, [0, 0.075], ['100%', '-120%'])
  const smokeOp = useTransform(scrollYProgress, [0, 0.018, 0.05, 0.085], [0, 0.78, 0.52, 0])
  const aboutLineScale = useTransform(scrollYProgress, [0.05, 0.16], [0, 1])
  const workTilt = useTransform(scrollYProgress, [0.12, 0.22], [4, 0])
  // #4 Supra Hood -> WX150: mechanical 6-blade aperture iris opening as Panel 05 enters
  const irisBladeRotate = useTransform(scrollYProgress, [0.80, 0.90], [0, 72], { clamp: true })
  const irisOp = useTransform(scrollYProgress, [0.80, 0.875, 0.915], [0.96, 0.86, 0], { clamp: true })
  const irisRingScale = useTransform(scrollYProgress, [0.80, 0.905], [0.58, 1.12], { clamp: true })
  const wxGlowOp = useTransform(scrollYProgress, [0.80, 0.90, 0.98], [0, 0.9, 0.2])
  const contactLineScale = useTransform(scrollYProgress, [0.90, 0.99], [0, 1])

  const gearFloatMV = useTransform(scrollYProgress, [T_GEAR_START, T_GEAR_END], [0, maxGearIdx], {
    clamp: true,
  })
  const carJourneyLeft = useTransform(gearFloatMV, [0, maxGearIdx], ['10%', '86%'])
  const journeyBgX = useTransform(gearFloatMV, [0, maxGearIdx], ['0%', '-6%'])
  const gearProgressFill = useTransform(gearFloatMV, [0, maxGearIdx], ['0%', '100%'])
  // #3 Work -> Gearbox: twin rubber tire-skid tracks drawn behind the car from launch to OD
  const skidScaleX = useTransform(gearFloatMV, [0, maxGearIdx], [0.03, 1])
  const launchStripOp = useTransform(
    scrollYProgress,
    [T_GEAR_START - 0.03, T_GEAR_START + 0.015, T_GEAR_START + 0.14],
    [0.15, 0.9, 0.3],
    { clamp: true },
  )

  const toolkitProgress = useTransform(scrollYProgress, [T_TOOL_START, T_TOOL_END], [0, 1], {
    clamp: true,
  })

  const scrubberLeft = useTransform(scrollYProgress, [0, 1], ['2%', '96%'])
  const scrubberFill = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  const progressForChapter = useCallback(
    (idx: number): number => {
      if (idx <= 0) return 0
      if (idx === 3) return T_GEAR_START
      if (idx === 4) return T_TOOL_START
      if (idx >= CHAPTERS.length - 1) return 1
      const offset = panelOffsets[idx] ?? 0
      if (idx < 3) {
        const ratio = journeyOffset > 0 ? Math.min(1, offset / journeyOffset) : 0
        return T_HERO_END + ratio * (T_GEAR_START - T_HERO_END)
      }
      const span = Math.max(1, maxTranslate - toolkitOffset)
      const ratio = Math.min(1, Math.max(0, (offset - toolkitOffset) / span))
      return T_TOOL_END + ratio * (1 - T_TOOL_END)
    },
    [panelOffsets, journeyOffset, maxTranslate, toolkitOffset],
  )

  const progressForStop = useCallback(
    (s: number): number => {
      const clamped = Math.max(0, Math.min(TOTAL_STOPS - 1, s))
      if (clamped === 0) return 0
      if (clamped === 1) return progressForChapter(1)
      if (clamped === 2) return progressForChapter(2)
      if (clamped >= 3 && clamped <= 9) {
        return T_GEAR_START + ((clamped - 3) / maxGearIdx) * (T_GEAR_END - T_GEAR_START)
      }
      if (clamped === 10) return T_TOOL_START
      if (clamped === 11) return T_TOOL_END
      if (clamped === 12) return progressForChapter(5)
      return 1
    },
    [maxGearIdx, progressForChapter],
  )

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const dir: 1 | -1 = v >= prevProgressRef.current ? 1 : -1
    setCarDir(dir)
    prevProgressRef.current = v
    setCarMoving(true)

    const inJourney = v >= T_GEAR_START - 0.005 && v <= T_GEAR_END + 0.005
    setJourneyMoving(inJourney)

    if (moveTimer.current) window.clearTimeout(moveTimer.current)
    moveTimer.current = window.setTimeout(() => {
      setCarMoving(false)
      setJourneyMoving(false)
    }, 170)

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

    let nextCh = 0
    if (v >= T_TOOL_END + 0.01) {
      const span = Math.max(1, maxTranslate - toolkitOffset)
      const currentX = toolkitOffset + ((v - T_TOOL_END) / (1 - T_TOOL_END)) * span
      for (let i = 5; i < CHAPTERS.length; i++) {
        if (currentX >= (panelOffsets[i] ?? Infinity) - window.innerWidth * 0.45) nextCh = i
      }
    } else if (v >= T_TOOL_START - 0.02) {
      nextCh = 4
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
      if (wheelIdleTimerRef.current) window.clearTimeout(wheelIdleTimerRef.current)
      animControlsRef.current?.stop()
    }
  }, [])

  const goToStop = useCallback(
    (targetIdx: number, opts?: { forceIgnition?: boolean }) => {
      const clamped = Math.max(0, Math.min(TOTAL_STOPS - 1, targetIdx))
      const from = stopIdxRef.current
      if (clamped === from && !opts?.forceIgnition) return

      const movingForward = clamped > from

      // Context-matched audio ONLY moving forward — scrolling back stays completely quiet
      // (no gear sound, no rev, no ignition on reverse!).
      // Scroll ignition fires strictly ONCE per page load; View work button can still trigger it.
      if (opts?.forceIgnition) {
        ignitionScrollFiredRef.current = true
        synthRadio.playIgnition({ force: true })
      } else if (from === 0 && movingForward && !ignitionScrollFiredRef.current) {
        ignitionScrollFiredRef.current = true
        synthRadio.playIgnition()
      } else if (from === 0 && movingForward) {
        synthRadio.playUiTick()
      } else if (movingForward && clamped >= 3 && clamped <= 9) {
        synthRadio.playGearShift(clamped - 3)
      } else if (movingForward && clamped === 11) {
        synthRadio.playOverdriveRev()
      } else if (movingForward && clamped === TOTAL_STOPS - 1) {
        synthRadio.playGearIdle()
      } else if (movingForward) {
        synthRadio.playUiTick()
      }

      // Trigger one-shot cinematic transition overlays
      if (clamped !== from) {
        setWhipKey((k) => k + 1)
      }
      if (from < 3 && clamped >= 3 && clamped <= 9) {
        setTachBurstKey((k) => k + 1) // #1 Full-screen Tachometer Redline Smash-Cut
      }
      if ((from < 12 && clamped === 12) || (from > 12 && clamped === 12)) {
        setFlashBurstKey((k) => k + 1) // #2 Camera-Flash & Film-Burn entering WX150
      }

      stopIdxRef.current = clamped
      setStopIdx(clamped)
      setCarDir(movingForward ? 1 : -1)
      setBurstKey((k) => k + 1)

      const isGearShift = from >= 3 && from <= 9 && clamped >= 3 && clamped <= 9
      const isHoodReveal = (from === 10 && clamped === 11) || (from === 11 && clamped === 10)
      const duration = isHoodReveal ? 1.15 : isGearShift ? 0.62 : from === 0 ? 0.88 : 0.82

      animControlsRef.current?.stop()
      animControlsRef.current = animate(reelProgressMV, progressForStop(clamped), {
        duration,
        ease: [0.22, 1, 0.36, 1],
      })
    },
    [progressForStop, reelProgressMV],
  )

  const jumpToChapter = useCallback(
    (idx: number, opts?: { forceIgnition?: boolean }) => {
      const chapterToStop = [0, 1, 2, 3, 10, 12, 13]
      goToStop(chapterToStop[Math.max(0, Math.min(CHAPTERS.length - 1, idx))] ?? 0, opts)
    },
    [goToStop],
  )

  const jumpToGear = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(maxGearIdx, idx))
      goToStop(3 + clamped)
    },
    [goToStop, maxGearIdx],
  )

  // Weighted 1-scroll = strictly 1-stop stepper with hard cooldown (fast flick NEVER skips 3 gears!)
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (!window.matchMedia('(min-width: 1024px)').matches) return
      if (modalOpen) return

      e.preventDefault()

      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      const absDelta = Math.abs(delta)
      if (absDelta < 4) return

      const dir: 1 | -1 = delta > 0 ? 1 : -1
      const now = performance.now()
      const elapsed = now - lastStepTimeRef.current
      const inGearbox = stopIdxRef.current >= 3 && stopIdxRef.current <= 9
      const lockMs = inGearbox ? 780 : 880
      const stepThreshold = 90

      // Reset accumulator if user pauses briefly or switches direction
      if (lastWheelDirRef.current !== 0 && dir !== lastWheelDirRef.current) {
        scrollAccumRef.current = 0
      }
      if (wheelIdleTimerRef.current) window.clearTimeout(wheelIdleTimerRef.current)
      wheelIdleTimerRef.current = window.setTimeout(() => {
        scrollAccumRef.current = 0
      }, 220)

      // Hard lock: ignore fast flick spikes & inertia during the step cooldown
      const dirFlipReady = lastWheelDirRef.current !== 0 && dir !== lastWheelDirRef.current && elapsed >= 340
      if (elapsed < lockMs && !dirFlipReady) {
        return
      }

      scrollAccumRef.current += absDelta
      // Wait until deliberate scroll distance accumulates (so brushing trackpad does nothing)
      if (scrollAccumRef.current < stepThreshold && absDelta < 75) return

      scrollAccumRef.current = 0
      lastStepTimeRef.current = now
      lastWheelDirRef.current = dir
      goToStop(stopIdxRef.current + dir)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [goToStop, modalOpen])

  // Close audio dropdown on outside click
  useEffect(() => {
    if (!audioMenuOpen) return
    const onDown = (e: MouseEvent) => {
      if (audioMenuRef.current && !audioMenuRef.current.contains(e.target as Node)) {
        setAudioMenuOpen(false)
      }
    }
    window.addEventListener('mousedown', onDown)
    return () => window.removeEventListener('mousedown', onDown)
  }, [audioMenuOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (modalOpen) return
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === 'arrowright' || k === 'arrowdown') {
        e.preventDefault()
        goToStop(stopIdxRef.current + 1)
      }
      if (k === 'arrowleft' || k === 'arrowup') {
        e.preventDefault()
        goToStop(stopIdxRef.current - 1)
      }
      if (k === 'g') window.open('https://github.com/AyushmaanSingh-git', '_blank', 'noreferrer')
      if (k === 'i') window.open('https://www.instagram.com/teen.spiritphase/', '_blank', 'noreferrer')
      if (k === 'l') window.open('https://www.linkedin.com/in/ayushmaan-singh-73b710301', '_blank', 'noreferrer')
      if (k === 's') window.open('https://open.spotify.com/user/omq8jo4qm276n3a16tf1s8ecf?si=ca8eeda23ccc4a31', '_blank', 'noreferrer')
      if (k === 'e') window.location.href = `mailto:${PORTFOLIO.brand.email}`
      if (k === 'r') onOpenResume()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goToStop, modalOpen, onOpenResume])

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

  const audioActive = musicOn || sfxOn

  return (
    <div ref={outerRef} className="relative hidden h-[100svh] overflow-hidden bg-[#0b0d14] lg:block">
      {/* Quiet Fixed Top Bar (60px) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-[#eef0f5]/8 bg-[#0b0d14]/72 px-8 backdrop-blur-md">
        <button
          type="button"
          onClick={() => jumpToChapter(0)}
          className="pointer-events-auto flex cursor-pointer items-center gap-3"
        >
          <img
            src="/images/avatar.jpg"
            alt="Ayushmaan Singh"
            className="h-8 w-8 rounded-full border border-[#eef0f5]/16 object-cover"
          />
          <div className="text-left leading-tight">
            <p className="text-sm font-medium text-[#eef0f5]">Ayushmaan Singh</p>
            <p className="font-mono text-xs tabular-nums text-[#7a8296]">
              {CHAPTERS[activeChapter].id} · {CHAPTERS[activeChapter].label}
            </p>
          </div>
        </button>

        <nav className="pointer-events-auto flex items-center gap-6 text-sm text-[#a3a9b8]">
          <button
            type="button"
            onClick={onOpenCamera}
            className="inline-flex cursor-pointer items-center gap-2 transition-colors duration-150 hover:text-[#eef0f5]"
          >
            <Aperture className="h-4 w-4 text-[#7a8296]" strokeWidth={1.5} />
            <span>Camera</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex cursor-pointer items-center gap-2 transition-colors duration-150 hover:text-[#eef0f5]"
          >
            {isNight
              ? <Sun className="h-4 w-4 text-[#7a8296]" strokeWidth={1.5} />
              : <Moon className="h-4 w-4 text-[#7a8296]" strokeWidth={1.5} />}
            <span>{isNight ? 'Day' : 'Night'}</span>
          </button>
          <div ref={audioMenuRef} className="relative flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                const turningOn = !(musicOn || sfxOn)
                onToggleAllAudio()
                if (turningOn && stopIdxRef.current === 0 && !ignitionScrollFiredRef.current) {
                  ignitionScrollFiredRef.current = true
                  synthRadio.playIgnition({ force: true })
                }
              }}
              className="inline-flex cursor-pointer items-center gap-2 transition-colors duration-150 hover:text-[#eef0f5]"
            >
              {audioActive
                ? <Volume2 className="h-4 w-4 text-[#e8b84b]" strokeWidth={1.5} />
                : <VolumeX className="h-4 w-4 text-[#7a8296]" strokeWidth={1.5} />}
              <span>{audioActive ? 'Audio on' : 'Audio'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAudioMenuOpen((v) => !v)}
              aria-label="Audio settings"
              className="inline-flex h-7 w-5 cursor-pointer items-center justify-center rounded text-[#7a8296] transition-colors hover:text-[#eef0f5]"
            >
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>

            <AnimatePresence>
              {audioMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 top-10 z-50 w-60 rounded-xl border border-[#eef0f5]/12 bg-[#11141c]/96 p-3 shadow-2xl backdrop-blur-md"
                >
                  <button
                    type="button"
                    onClick={onToggleMusicOnly}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[#eef0f5] transition-colors hover:bg-[#1a1e28]"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Music className="h-3.5 w-3.5 shrink-0 text-[#7a8296]" strokeWidth={1.5} />
                      <span className="truncate">{trackName}</span>
                    </span>
                    <span className={`font-mono ${musicOn ? 'text-[#e8b84b]' : 'text-[#7a8296]'}`}>
                      {musicOn ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleSfxOnly}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[#eef0f5] transition-colors hover:bg-[#1a1e28]"
                  >
                    <span className="flex items-center gap-2">
                      <Zap className="h-3.5 w-3.5 text-[#7a8296]" strokeWidth={1.5} />
                      <span>Car SFX</span>
                    </span>
                    <span className={`font-mono ${sfxOn ? 'text-[#e8b84b]' : 'text-[#7a8296]'}`}>
                      {sfxOn ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleStartAtVerse}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[#eef0f5] transition-colors hover:bg-[#1a1e28]"
                  >
                    <span className="truncate text-[#a3a9b8]">Start @ 0:24</span>
                    <span className={`font-mono ${startAtVerse ? 'text-[#e8b84b]' : 'text-[#7a8296]'}`}>
                      {startAtVerse ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <div className="my-2 border-t border-[#eef0f5]/8" />

                  <button
                    type="button"
                    onClick={() => trackInputRef.current?.click()}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-[#a3a9b8] transition-colors hover:bg-[#1a1e28] hover:text-[#eef0f5]"
                  >
                    <Upload className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                    <span>Load local track (.mp3)</span>
                  </button>
                  <input
                    ref={trackInputRef}
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        onLoadTrack(file)
                        setAudioMenuOpen(false)
                      }
                      e.target.value = ''
                    }}
                  />
                  <p className="px-2.5 pt-1 font-mono text-[10px] leading-snug text-[#7a8296]">
                    Plays locally in your browser. Zero upload.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button
            type="button"
            onClick={onOpenAsk}
            className="inline-flex cursor-pointer items-center gap-2 transition-colors duration-150 hover:text-[#eef0f5]"
          >
            <MessageSquare className="h-4 w-4 text-[#7a8296]" strokeWidth={1.5} />
            <span>Ask</span>
          </button>
          <button
            type="button"
            onClick={onOpenResume}
            className="ink-raised inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium text-[#eef0f5] transition-colors duration-150 hover:border-[#eef0f5]/24"
          >
            <span>Resume</span>
            <ArrowUpRight className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
          </button>
        </nav>
      </header>

      {/* Sticky Full-Viewport Horizontal Stage */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#0b0d14]">
        <motion.div
          ref={reelRef}
          style={{ x: reelX }}
          className="flex h-full w-max items-stretch will-change-transform"
        >
          {/* PANEL 00 — JDM Pixel Touge Scene + Stylized 3D Bust */}
          <motion.section
            ref={(el) => { panelRefs.current[0] = el }}
            style={{
              scale: heroScale,
              opacity: heroOpacity,
              rotateY: heroRotateY,
              transformPerspective: 1400,
            }}
            className="relative flex h-full w-[100vw] shrink-0 origin-right items-center overflow-hidden border-r border-[#eef0f5]/8 will-change-transform"
          >
            {/* Amber shutter-hinge highlight lighting up as the hero flips back */}
            <motion.div
              style={{ opacity: heroShutterEdgeOp }}
              className="pointer-events-none absolute inset-y-0 right-0 z-30 w-px bg-[#e8b84b]"
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute inset-0">
              {VIDEO_ASSETS.heroNight ? (
                <video
                  src={VIDEO_ASSETS.heroNight}
                  poster="/images/hero-night-pixel.jpg"
                  autoPlay loop muted playsInline
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${isNight ? 'opacity-100' : 'opacity-0'}`}
                />
              ) : (
                <img
                  src="/images/hero-night-pixel.jpg"
                  alt="Midnight pixel-art JDM touge scene"
                  className={`pixelated absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${isNight ? 'opacity-100' : 'opacity-0'}`}
                />
              )}
              {VIDEO_ASSETS.heroDay ? (
                <video
                  src={VIDEO_ASSETS.heroDay}
                  poster="/images/hero-day-pixel.jpg"
                  autoPlay loop muted playsInline
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${isNight ? 'opacity-0' : 'opacity-100'}`}
                />
              ) : (
                <img
                  src="/images/hero-day-pixel.jpg"
                  alt="Golden-hour pixel-art Japanese coastal pass"
                  className={`pixelated absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${isNight ? 'opacity-0' : 'opacity-100'}`}
                />
              )}
              <DynamicSkyLayer isNight={isNight} variant="hero" />
            </div>

            {/* Calm left scrim so text sits on clean contrast */}
            <div
              className={`pointer-events-none absolute inset-0 ${
                isNight
                  ? 'bg-gradient-to-r from-[#0b0d14]/88 via-[#0b0d14]/48 to-[#0b0d14]/28'
                  : 'bg-gradient-to-r from-[#0b0d14]/76 via-[#0b0d14]/32 to-[#0b0d14]/12'
              }`}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0b0d14] to-transparent" />

            <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-12 items-center gap-8 px-12 pt-8">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="col-span-6 space-y-5 text-left"
              >
                <p className="font-mono text-xs text-[#a3a9b8]">Graphic Era · Aspiring AI specialist</p>
                <h1 className="text-[clamp(3rem,5vw,4.5rem)] font-medium leading-[1.03] tracking-[-0.03em] text-[#eef0f5]">
                  Ayushmaan<br />Singh
                </h1>
                <p className="max-w-md text-base leading-relaxed text-[#a3a9b8]">
                  First-year CS student building native Mac apps, zero-dep web games, and whatever fixes my own setup.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => jumpToChapter(2, { forceIgnition: true })}
                    className="inline-flex h-11 cursor-pointer items-center rounded-lg bg-[#e8b84b] px-5 text-sm font-medium text-[#0b0d14] transition-opacity duration-150 hover:opacity-90 active:scale-[0.98]"
                  >
                    View work
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCamera}
                    className="ink-raised inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-medium text-[#eef0f5] transition-colors duration-150 hover:border-[#eef0f5]/24 active:scale-[0.98]"
                  >
                    <Aperture className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
                    <span>Open shutter</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 pt-3 text-xs text-[#7a8296]">
                  <span className="keycap">→</span>
                  <span>One scroll = one stop</span>
                </div>
              </motion.div>

              <div className="col-span-6 flex justify-center">
                <AyushmaanHero3D isNight={isNight} />
              </div>
            </div>
          </motion.section>

          {/* PANEL 01 — About & Résumé */}
          <section
            ref={(el) => { panelRefs.current[1] = el }}
            className="relative z-10 flex h-full w-[66vw] shrink-0 flex-col justify-center border-r border-[#eef0f5]/8 bg-[#0b0d14] px-16 py-24"
          >
            <p className="font-mono text-xs tabular-nums text-[#7a8296]">01 · About</p>
            <OdometerHeading active={activeChapter === 1} className="mt-3">
              <h2 className="text-4xl font-medium tracking-[-0.025em] text-[#eef0f5] xl:text-5xl">
                Build first, skip the fluff
              </h2>
            </OdometerHeading>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#a3a9b8]">
              I’d rather ship the fix than complain about the workflow. First-year B.Tech CSE at Graphic Era — bouncing between C, Python, SwiftUI, sensors, and old Sony CCDs.
            </p>

            <div className="relative mt-10 max-w-xl space-y-6 pl-6">
              <motion.div
                style={{ scaleY: aboutLineScale, transformOrigin: 'top center' }}
                className="pointer-events-none absolute inset-y-0 left-0 w-px bg-[#e8b84b]/65"
              />
              <div className="pointer-events-none absolute inset-y-0 left-0 w-px bg-[#eef0f5]/10" />
              <div>
                <p className="font-mono text-xs tabular-nums text-[#e8b84b]">Aug 2026 — present</p>
                <h3 className="mt-1 text-lg font-medium text-[#eef0f5]">Graphic Era Deemed University</h3>
                <p className="text-sm text-[#a3a9b8]">B.Tech CSE (Core) · Cyber Hunt, Kindle Junior 5.0, TechnIEEEks Phase 3 (Valorant), Arm Wrestling (Under 70kg)</p>
              </div>
              <div>
                <p className="font-mono text-xs tabular-nums text-[#7a8296]">Now</p>
                <h3 className="mt-1 text-lg font-medium text-[#eef0f5]">Prepping for next semester</h3>
                <p className="text-sm text-[#7a8296]">Leveling up core C while pushing Sony-Memories-Mac and WhatWeUpTo forward</p>
              </div>
              <div>
                <p className="font-mono text-xs tabular-nums text-[#7a8296]">Graduated 2026</p>
                <h3 className="mt-1 text-lg font-medium text-[#eef0f5]">Sunbeam School Lahartara</h3>
                <p className="text-sm text-[#7a8296]">Class 12 (CBSE, PCM) · Varanasi</p>
              </div>
            </div>

            <div className="mt-10 flex items-center gap-6">
              <button
                type="button"
                onClick={onOpenResume}
                className="ink-raised inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-medium text-[#eef0f5] transition-colors duration-150 hover:border-[#eef0f5]/24"
              >
                <span>Open resume</span>
                <ArrowUpRight className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
              </button>
              <a
                href="https://github.com/AyushmaanSingh-git"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[#a3a9b8] transition-colors hover:text-[#eef0f5]"
              >
                <span>github.com/AyushmaanSingh-git</span>
                <ArrowUpRight className="h-4 w-4 text-[#7a8296]" strokeWidth={1.5} />
              </a>
            </div>
          </section>

          {/* PANEL 02 — Selected Work */}
          <section
            ref={(el) => { panelRefs.current[2] = el }}
            className="flex h-full w-[74vw] shrink-0 flex-col justify-center border-r border-[#eef0f5]/8 px-16 py-24"
          >
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="font-mono text-xs tabular-nums text-[#7a8296]">02 · Selected work</p>
                <OdometerHeading active={activeChapter === 2} className="mt-2">
                  <h2 className="text-4xl font-medium tracking-[-0.025em] text-[#eef0f5] xl:text-5xl">
                    Works
                  </h2>
                </OdometerHeading>
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-[#eef0f5]/8 bg-[#11141c] p-1">
                {PORTFOLIO.work.categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setWorkFilter(cat)}
                    className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                      workFilter === cat
                        ? 'bg-[#1a1e28] text-[#eef0f5]'
                        : 'text-[#7a8296] hover:text-[#a3a9b8]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <motion.div
              style={{ rotateY: workTilt, transformPerspective: 1200 }}
              className="mt-10 grid grid-cols-12 items-start gap-10"
            >
              <div className="col-span-7 divide-y divide-[#eef0f5]/8 border-t border-b border-[#eef0f5]/8 [perspective:1000px]">
                {filteredProjects.map((project, idx) => {
                  const isHov = hoveredWork?.id === project.id
                  return (
                    <motion.button
                      key={project.id}
                      type="button"
                      initial={false}
                      animate={
                        activeChapter === 2
                          ? { opacity: 1, x: 0, rotateY: 0 }
                          : { opacity: 0.35, x: -24, rotateY: -14 }
                      }
                      transition={{
                        duration: 0.44,
                        delay: activeChapter === 2 ? idx * 0.05 : 0,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onMouseEnter={() => setHoveredWork(project)}
                      onClick={() => onSelectProject(project)}
                      className="flex w-full cursor-pointer items-center justify-between py-4 text-left transition-colors duration-150"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className={`font-mono text-xs tabular-nums ${isHov ? 'text-[#e8b84b]' : 'text-[#7a8296]'}`}>
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <p className={`text-xl font-medium transition-colors duration-150 ${isHov ? 'text-[#e8b84b]' : 'text-[#eef0f5]'}`}>
                          {project.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-[#7a8296]">{project.category}</span>
                        <ArrowUpRight className={`h-4 w-4 transition-colors duration-150 ${isHov ? 'text-[#e8b84b]' : 'text-[#7a8296]'}`} strokeWidth={1.5} />
                      </div>
                    </motion.button>
                  )
                })}
              </div>

              <div className="col-span-5">
                {(() => {
                  const p = hoveredWork ?? filteredProjects[0]
                  if (!p) return null
                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0.72, y: 8, rotateY: 6 }}
                      animate={{ opacity: 1, y: 0, rotateY: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="ink-card relative overflow-hidden rounded-2xl p-6"
                    >
                      <motion.div
                        key={`sheen-${p.id}`}
                        initial={{ x: '-140%' }}
                        animate={{ x: '240%' }}
                        transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#e8b84b]/12 to-transparent"
                        aria-hidden="true"
                      />
                      <div className="flex items-center justify-between font-mono text-xs tabular-nums text-[#7a8296]">
                        <span>{p.status}</span>
                        <span>{p.year}</span>
                      </div>
                      <h3 className="mt-4 text-2xl font-medium text-[#eef0f5]">{p.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#a3a9b8]">{p.tagline}</p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        {p.stack.map((s) => (
                          <span key={s} className="rounded-md border border-[#eef0f5]/10 bg-[#1a1e28] px-2.5 py-1 font-mono text-xs text-[#a3a9b8]">
                            {s}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProject(p)}
                        className="mt-6 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#e8b84b] transition-opacity hover:opacity-80"
                      >
                        <span>Open spec sheet</span>
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </motion.div>
                  )
                })()}
              </div>
            </motion.div>
          </section>

          {/* PANEL 03 — Scroll-Driven Gearbox (1st -> Overdrive) */}
          <section
            ref={(el) => { panelRefs.current[3] = el }}
            className="flex h-full w-[100vw] shrink-0 flex-col justify-center border-r border-[#eef0f5]/8 px-14 pt-20 pb-16"
          >
            <div className="mx-auto w-full max-w-6xl">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs tabular-nums text-[#7a8296]">
                    03 · {PORTFOLIO.journey.eyebrow}
                  </p>
                  <OdometerHeading active={activeChapter === 3} className="mt-2">
                    <h2 className="text-4xl font-medium tracking-[-0.025em] text-[#eef0f5] xl:text-5xl">
                      Milestones in seven gears
                    </h2>
                  </OdometerHeading>
                  <p className="mt-1.5 text-sm text-[#a3a9b8]">
                    Scroll to drive from 1st gear through Overdrive
                  </p>
                </div>

                <RpmShifterGauge
                  gearFloat={gearFloat}
                  gearIndex={gearIdx}
                  gearLabels={gearLabels}
                />
              </div>

              <div className="relative mt-6 overflow-hidden rounded-2xl border border-[#eef0f5]/12 bg-[#11141c]">
                <div className="relative aspect-[16/6.8] w-full overflow-hidden">
                  <motion.div
                    style={{ x: journeyBgX }}
                    className="absolute inset-y-0 -left-[1%] w-[108%]"
                  >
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

                  {/* #3 Twin rubber tire-skid marks drawn across middle of asphalt from launch to Overdrive */}
                  <div
                    className="pointer-events-none absolute bottom-[21.2%] left-[8.5%] right-[13.5%] z-10 h-3"
                    aria-hidden="true"
                  >
                    {/* Launch line amber ticks */}
                    <motion.div
                      style={{ opacity: launchStripOp }}
                      className="absolute -left-1 inset-y-0 w-1 rounded-full bg-[#e8b84b]/75"
                    />
                    <motion.div
                      style={{ scaleX: skidScaleX, transformOrigin: 'left center' }}
                      className="flex h-full flex-col justify-between py-0.5 will-change-transform"
                    >
                      <div
                        className="h-[3px] w-full rounded-full"
                        style={{
                          background:
                            'linear-gradient(to right, rgba(7,9,13,0.12), rgba(7,9,13,0.7) 25%, rgba(7,9,13,0.82) 78%, rgba(7,9,13,0.45))',
                        }}
                      />
                      <div
                        className="h-[3px] w-full rounded-full"
                        style={{
                          background:
                            'linear-gradient(to right, rgba(7,9,13,0.14), rgba(7,9,13,0.74) 22%, rgba(7,9,13,0.86) 80%, rgba(7,9,13,0.48))',
                        }}
                      />
                    </motion.div>
                  </div>

                  <motion.div
                    style={{ left: carJourneyLeft }}
                    className="pointer-events-none absolute bottom-[20.4%] z-20 w-[18%] max-w-[200px] -translate-x-1/2"
                  >
                    <JdmCarRig
                      moving={journeyMoving}
                      direction={carDir}
                      burstKey={burstKey}
                      isNight={isNight}
                    />
                  </motion.div>

                  <div className="absolute right-6 top-6 z-30 w-80">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentGear.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className="rounded-xl border border-[#eef0f5]/12 bg-[#11141c]/92 p-5 backdrop-blur-md"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-xs tabular-nums">
                          <span className="text-[#e8b84b]">{currentGear.year}</span>
                          <span className="text-[#7a8296]">{currentGear.location}</span>
                        </div>
                        <h3 className="mt-2 text-xl font-medium text-[#eef0f5]">
                          {currentGear.title}
                        </h3>
                        <p className="mt-1 font-mono text-xs text-[#7a8296]">
                          {currentGear.subtitle}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-[#a3a9b8]">
                          {currentGear.description}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Single-hue segmented gear bar */}
              <div className="mt-4 flex items-center gap-3">
                <div className="ink-card relative flex flex-1 items-center justify-between rounded-xl px-4 py-2">
                  <div className="pointer-events-none absolute inset-x-8 top-1/2 h-px -translate-y-1/2 bg-[#eef0f5]/10">
                    <motion.div
                      style={{ width: gearProgressFill }}
                      className="h-full bg-[#e8b84b]"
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
                        className={`relative z-10 cursor-pointer rounded-md border px-3 py-1 font-mono text-xs tabular-nums transition-colors duration-150 ${
                          isActive
                            ? 'border-[#e8b84b] bg-[#e8b84b] text-[#0b0d14]'
                            : isPassed
                              ? 'border-[#e8b84b]/40 bg-[#1a1e28] text-[#e8b84b]'
                              : 'border-[#eef0f5]/10 bg-[#11141c] text-[#7a8296] hover:text-[#eef0f5]'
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

          {/* PANEL 04 — Supra MKIV Hood Opening Toolkit */}
          <section
            ref={(el) => { panelRefs.current[4] = el }}
            className="flex h-full w-[100vw] shrink-0 flex-col justify-center overflow-hidden border-r border-[#eef0f5]/8 bg-[#0b0d14] px-12 pt-16 pb-16"
          >
            <ToolkitGiftStage progress={toolkitProgress} />
          </section>

          {/* PANEL 05 — 3D Sony DSC-WX150 Blue + Off the Clock */}
          <section
            ref={(el) => { panelRefs.current[5] = el }}
            className="flex h-full w-[86vw] shrink-0 items-center gap-12 border-r border-[#eef0f5]/8 px-16 py-24"
          >
            <div className="relative flex w-[48%] flex-col items-center">
              <motion.div
                style={{ opacity: wxGlowOp }}
                className="pointer-events-none absolute -inset-4 rounded-2xl border border-[#e8b84b]/25"
                aria-hidden="true"
              />
              {/* #4 Mechanical 6-blade camera aperture iris opening over WX150 */}
              <motion.div
                style={{ opacity: irisOp }}
                className="pointer-events-none absolute -inset-3 z-30 overflow-hidden rounded-2xl"
                aria-hidden="true"
              >
                <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
                  {[0, 60, 120, 180, 240, 300].map((angle) => (
                    <g key={angle} transform={`rotate(${angle} 100 100)`}>
                      <g transform="translate(188 18)">
                        <motion.polygon
                          points="-88,82 -88,-73 67,-38 57,100"
                          fill="#0b0d14"
                          stroke="rgba(238,240,245,0.16)"
                          strokeWidth="0.9"
                          style={{ rotate: irisBladeRotate }}
                        />
                      </g>
                    </g>
                  ))}
                  <motion.circle
                    cx="100"
                    cy="100"
                    r="62"
                    fill="none"
                    stroke="rgba(232,184,75,0.55)"
                    strokeWidth="0.9"
                    style={{ scale: irisRingScale, transformBox: 'fill-box', transformOrigin: 'center' }}
                  />
                </svg>
              </motion.div>
              <p className="mb-2 font-mono text-xs tabular-nums text-[#7a8296]">
                05 · Off the clock · 3D model
              </p>
              <SonyWx150Viewer isNight={isNight} onOpenCamera={onOpenCamera} />
            </div>

            <div className="w-[52%] max-w-lg space-y-5">
              <div>
                <OdometerHeading active={activeChapter === 5}>
                  <h2 className="text-4xl font-medium tracking-[-0.025em] text-[#eef0f5]">
                    Outside of coursework
                  </h2>
                </OdometerHeading>
                <p className="mt-2 text-sm text-[#a3a9b8]">
                  Between Dehradun and Varanasi — compact cameras, playlists, cinema, and scale cars.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="ink-card rounded-xl p-5">
                  <p className="font-mono text-xs text-[#7a8296]">Home and campus</p>
                  <p className="mt-2 text-2xl font-medium tabular-nums text-[#eef0f5]">VNS ⇄ DDN</p>
                  <p className="mt-1 text-xs text-[#7a8296]">Varanasi · Dehradun</p>
                </div>

                <div className="ink-card rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#7a8296]">On repeat</span>
                    <Disc3 className="h-4 w-4 text-[#7a8296]" strokeWidth={1.5} />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#a3a9b8]">
                    {off.music.slice(0, 4).join(' · ')}
                  </p>
                </div>

                <div className="ink-card rounded-xl p-5">
                  <p className="font-mono text-xs text-[#7a8296]">Cinema and games</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#a3a9b8]">
                    {off.cinema.slice(0, 3).join(' · ')}
                  </p>
                </div>

                <div className="ink-card rounded-xl p-5">
                  <p className="font-mono text-xs text-[#7a8296]">Cameras and garage</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#a3a9b8]">
                    Sony DSC-WX150 &amp; W110 · Activa 6G · Classic 350
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* PANEL 06 — Contact */}
          <section
            ref={(el) => { panelRefs.current[6] = el }}
            className="relative flex h-full w-[72vw] shrink-0 flex-col justify-center px-16 py-24"
          >
            <motion.div
              style={{ scaleX: contactLineScale, transformOrigin: 'left center' }}
              className="pointer-events-none mb-8 h-px w-24 bg-[#e8b84b]"
            />
            <p className="font-mono text-xs tabular-nums text-[#7a8296]">06 · Contact</p>
            <OdometerHeading active={activeChapter === 6} className="mt-3">
              <h2 className="text-5xl font-medium leading-[1.05] tracking-[-0.03em] text-[#eef0f5] xl:text-6xl">
                Let’s talk shop
              </h2>
            </OdometerHeading>
            <p className="mt-4 max-w-md text-sm text-[#a3a9b8]">
              Reach out directly on any link below, or press a shortcut key.
            </p>

            <div className="mt-8 grid max-w-2xl grid-cols-2 gap-4">
              <button
                type="button"
                onClick={copyEmail}
                className="ink-card flex cursor-pointer items-center justify-between rounded-xl p-5 text-left transition-colors duration-150 hover:border-[#eef0f5]/20 hover:bg-[#1a1e28]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {copied
                    ? <Check className="h-4 w-4 shrink-0 text-[#4cc38a]" strokeWidth={1.5} />
                    : <Copy className="h-4 w-4 shrink-0 text-[#7a8296]" strokeWidth={1.5} />}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#eef0f5]">{copied ? 'Email copied' : 'Email'}</p>
                    <p className="truncate text-xs text-[#7a8296]">{PORTFOLIO.brand.email}</p>
                  </div>
                </div>
                <span className="keycap shrink-0">E</span>
              </button>

              <a
                href="https://github.com/AyushmaanSingh-git"
                target="_blank" rel="noreferrer"
                className="ink-card flex items-center justify-between rounded-xl p-5 transition-colors duration-150 hover:border-[#eef0f5]/20 hover:bg-[#1a1e28]"
              >
                <div className="flex items-center gap-3.5">
                  <Code2 className="h-4 w-4 shrink-0 text-[#7a8296]" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-medium text-[#eef0f5]">GitHub</p>
                    <p className="text-xs text-[#7a8296]">AyushmaanSingh-git</p>
                  </div>
                </div>
                <span className="keycap shrink-0">G</span>
              </a>

              <a
                href="https://www.linkedin.com/in/ayushmaan-singh-73b710301"
                target="_blank" rel="noreferrer"
                className="ink-card flex items-center justify-between rounded-xl p-5 transition-colors duration-150 hover:border-[#eef0f5]/20 hover:bg-[#1a1e28]"
              >
                <div className="flex items-center gap-3.5">
                  <Briefcase className="h-4 w-4 shrink-0 text-[#7a8296]" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-medium text-[#eef0f5]">LinkedIn</p>
                    <p className="text-xs text-[#7a8296]">in/ayushmaan-singh</p>
                  </div>
                </div>
                <span className="keycap shrink-0">L</span>
              </a>

              <a
                href="https://www.instagram.com/teen.spiritphase/"
                target="_blank" rel="noreferrer"
                className="ink-card flex items-center justify-between rounded-xl p-5 transition-colors duration-150 hover:border-[#eef0f5]/20 hover:bg-[#1a1e28]"
              >
                <div className="flex items-center gap-3.5">
                  <Camera className="h-4 w-4 shrink-0 text-[#7a8296]" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-medium text-[#eef0f5]">Instagram</p>
                    <p className="text-xs text-[#7a8296]">@teen.spiritphase</p>
                  </div>
                </div>
                <span className="keycap shrink-0">I</span>
              </a>
            </div>

            <div className="mt-10 flex items-center gap-6 text-sm text-[#a3a9b8]">
              <button
                type="button"
                onClick={() => jumpToChapter(0)}
                className="cursor-pointer transition-colors hover:text-[#eef0f5]"
              >
                Back to start
              </button>
              <a
                href={`mailto:${PORTFOLIO.brand.email}`}
                className="inline-flex items-center gap-2 transition-colors hover:text-[#eef0f5]"
              >
                <Mail className="h-4 w-4 text-[#7a8296]" strokeWidth={1.5} />
                <span>Mail directly</span>
              </a>
            </div>
          </section>
        </motion.div>

        {/* Launch tire-smoke & exhaust sweep crossing the viewport right as scrolling begins */}
        <motion.div
          style={{ x: smokeX, opacity: smokeOp }}
          className="pointer-events-none fixed inset-y-0 left-0 z-40 w-[55vw] bg-gradient-to-r from-transparent via-[#eef0f5]/18 to-transparent blur-3xl"
          aria-hidden="true"
        />

        {/* #1, #2, #3, #5 Showstopper Cinematic Transition Overlays */}
        <WarpSpeedLinesOverlay progress={scrollYProgress} whipKey={whipKey} whipDir={carDir} />
        <TachRedlineSmashOverlay burstKey={tachBurstKey} />
        <CameraFlashBurnOverlay burstKey={flashBurstKey} />

        {/* Bottom hairline mini-car scrubber (single amber fill) */}
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 bg-gradient-to-t from-[#0b0d14] via-[#0b0d14]/88 to-transparent px-8 pb-4 pt-4">
          <div className="relative mx-auto flex max-w-6xl items-center">
            <div className="relative h-px w-full bg-[#eef0f5]/12">
              <motion.div
                style={{ width: scrubberFill }}
                className="h-full bg-[#e8b84b]"
              />
              <motion.div
                style={{ left: scrubberLeft }}
                className="pointer-events-none absolute -top-5 w-14 -translate-x-1/2"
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
          <div className="mx-auto mt-3 flex max-w-6xl items-center justify-between">
            <div className="pointer-events-auto flex items-center gap-5">
              {CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  className={`cursor-pointer font-mono text-xs tabular-nums transition-colors duration-150 ${
                    activeChapter === idx
                      ? 'text-[#e8b84b]'
                      : 'text-[#7a8296] hover:text-[#eef0f5]'
                  }`}
                >
                  {ch.id} {ch.label}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs tabular-nums text-[#7a8296]">
              {String(stopIdx + 1).padStart(2, '0')}/{TOTAL_STOPS} ·{' '}
              {activeChapter === 3
                ? `${currentGear.year} · scroll to shift`
                : stopIdx === 10
                  ? 'Scroll to open hood'
                  : stopIdx === 11
                    ? 'Scroll to WX150'
                    : activeChapter === CHAPTERS.length - 1
                      ? 'End of reel'
                      : 'Scroll for next stop'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
