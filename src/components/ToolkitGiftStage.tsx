import { useState } from 'react'
import { motion, useTransform, useMotionValueEvent, type MotionValue } from 'framer-motion'
import { Wrench } from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'
import { SupraHoodScene } from './SupraHoodScene'

type ToolItem = (typeof PORTFOLIO.toolkit)[number]

function PopOutEnginePart({
  tool,
  idx,
  total,
  progress,
  cols,
  isSelected,
  onSelect,
  compact,
}: {
  tool: ToolItem
  idx: number
  total: number
  progress: MotionValue<number>
  cols: number
  isSelected: boolean
  onSelect: () => void
  compact: boolean
}) {
  const col = idx % cols
  const row = Math.floor(idx / cols)
  const centerCol = (cols - 1) / 2

  // Launch begins right as the Supra MKIV hood unlatches & swings open (progress ~0.18 -> 0.90)
  const start = 0.16 + (idx / total) * 0.5
  const mid = Math.min(0.92, start + 0.12)
  const end = Math.min(0.98, start + 0.24)

  const originX = (centerCol - col) * (compact ? 66 : 118)
  const originY = compact ? 185 - row * 68 : 225 - row * 82
  const midTilt = (idx % 2 === 0 ? -1 : 1) * 18

  const x = useTransform(progress, [start, mid, end], [originX, originX * 0.38, 0])
  const y = useTransform(progress, [start, mid, end], [originY, originY * 0.2 - 22, 0])
  const rotate = useTransform(progress, [start, mid, end], [midTilt * 0.6, midTilt, 0])
  const scale = useTransform(progress, [start, mid, end], [0.28, 1.07, 1])
  const opacity = useTransform(progress, [start, Math.min(0.99, start + 0.05)], [0, 1])

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      style={{ x, y, rotate, scale, opacity }}
      className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border px-2.5 py-3 text-center shadow-[0_14px_30px_rgba(0,0,0,0.52)] backdrop-blur-sm transition-colors ${
        compact ? 'py-2.5' : 'px-3 py-3.5'
      } ${
        isSelected
          ? 'border-[#ffc93c] bg-[#1a224d]/95'
          : 'border-white/18 bg-[#121736]/90 hover:border-[#f7f3e8]/65'
      }`}
    >
      <span
        className={`flex items-center justify-center rounded-xl border border-white/15 font-mono font-black shadow-inner ${
          compact ? 'h-8 w-8 text-[11px]' : 'h-10 w-10 text-xs'
        }`}
        style={{ backgroundColor: tool.bg, color: tool.color }}
      >
        {tool.abbr}
      </span>
      <span className={`mt-1.5 font-bold text-[#f7f3e8] ${compact ? 'text-[10.5px]' : 'text-xs'}`}>
        {tool.name}
      </span>
    </motion.button>
  )
}

interface ToolkitGiftStageProps {
  /** Scroll-driven 0..1 MotionValue controlling Supra MKIV hood lift, camera push & 12-part launch */
  progress: MotionValue<number>
  compact?: boolean
}

export function ToolkitGiftStage({ progress, compact = false }: ToolkitGiftStageProps) {
  const [selected, setSelected] = useState<ToolItem | null>(null)
  const [numericProgress, setNumericProgress] = useState(0)

  useMotionValueEvent(progress, 'change', (v) => {
    setNumericProgress(v)
  })

  const cols = compact ? 3 : 6

  // Upward golden-amber beam cone glowing straight out of the 2JZ-GTE bay as hood swings open
  const beamOpacity = useTransform(progress, [0.08, 0.28, 0.94, 1], [0, 0.78, 0.62, 0.52])
  const beamScaleY = useTransform(progress, [0.08, 0.28], [0.15, 1])

  // "scroll to pop the hood" hint fades once hood opens
  const hintOpacity = useTransform(progress, [0, 0.14], [1, 0])

  return (
    <div className="mx-auto w-full max-w-5xl text-center">
      <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-[#ff8aa3]">
        <Wrench className="h-3.5 w-3.5 text-[#ffc93c]" />
        <span>04 · UNDER THE HOOD · JZA80 2JZ-GTE</span>
      </div>
      <h2
        className={`mt-1.5 font-display font-bold leading-[1.05] tracking-[-0.03em] text-[#f7f3e8] ${
          compact ? 'text-[clamp(1.75rem,5.5vw,2.5rem)]' : 'text-[2.6rem] xl:text-5xl'
        }`}
      >
        Pop the hood, <span className="hl-yellow">see what runs it.</span>
      </h2>
      <p className="mt-1.5 text-xs text-[#b8bfd6] sm:text-sm">
        {PORTFOLIO.toolkit.length} real languages &amp; tools from GitHub (AyushmaanSingh-git) — scroll to open the Supra MKIV bay.
      </p>

      {/* Toolkit Grid floating directly above the glowing 2JZ engine bay */}
      <div
        className={`relative z-30 mx-auto grid ${
          compact
            ? 'mt-4 max-w-md grid-cols-3 gap-2'
            : 'mt-5 max-w-4xl grid-cols-6 gap-3'
        }`}
      >
        {PORTFOLIO.toolkit.map((tool, idx) => (
          <PopOutEnginePart
            key={tool.name}
            tool={tool}
            idx={idx}
            total={PORTFOLIO.toolkit.length}
            progress={progress}
            cols={cols}
            compact={compact}
            isSelected={selected?.name === tool.name}
            onSelect={() => setSelected((cur) => (cur?.name === tool.name ? null : tool))}
          />
        ))}
      </div>

      {/* Selected tool caption */}
      <p className="relative z-30 mt-2.5 min-h-[20px] font-mono text-[11px] text-[#ffc93c]">
        {selected ? `${selected.name} — ${selected.note}` : 'Click any tool to inspect · scroll back up to shut the hood'}
      </p>

      {/* Cinematic Close-Up 3D Toyota Supra MKIV (JZA80) Hood Opening Stage */}
      <div className="relative mx-auto mt-1 max-w-3xl">
        {/* Prompt badge above closed hood */}
        <motion.span
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute left-1/2 top-2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#ffc93c]/40 bg-[#0d1026]/80 px-4 py-1 font-hand text-[20px] text-[#ffc93c] backdrop-blur-sm"
        >
          scroll to pop the hood
        </motion.span>

        {/* Upward engine-bay light cone projecting behind the emerging tool tiles */}
        <motion.div
          style={{
            opacity: beamOpacity,
            scaleY: beamScaleY,
            transformOrigin: 'bottom center',
            background:
              'linear-gradient(to top, rgba(255,201,60,0.34) 0%, rgba(201,27,42,0.12) 48%, rgba(255,201,60,0) 100%)',
            clipPath: 'polygon(26% 100%, 74% 100%, 100% 0%, 0% 0%)',
          }}
          className="pointer-events-none absolute bottom-[44%] left-1/2 z-10 h-[250px] w-[420px] -translate-x-1/2 sm:w-[680px]"
          aria-hidden="true"
        />

        <div className="relative z-20">
          <SupraHoodScene
            progress={numericProgress}
            accentColor={selected?.color ?? '#ffc93c'}
            compact={compact}
          />
        </div>
      </div>
    </div>
  )
}
