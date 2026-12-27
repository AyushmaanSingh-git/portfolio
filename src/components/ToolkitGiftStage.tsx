import { useState } from 'react'
import { motion, useTransform, type MotionValue } from 'framer-motion'
import { Package } from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'

type ToolItem = (typeof PORTFOLIO.toolkit)[number]

function PopOutTile({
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

  // Staggered one-by-one launch from the box mouth (matches pop.mp4 sequence!)
  const start = 0.09 + (idx / total) * 0.56
  const mid = Math.min(0.92, start + 0.14)
  const end = Math.min(0.98, start + 0.28)

  const originX = (centerCol - col) * (compact ? 64 : 112)
  const originY = compact ? 190 - row * 72 : 250 - row * 98
  const midTilt = (idx % 2 === 0 ? -1 : 1) * 20

  const x = useTransform(progress, [start, mid, end], [originX, originX * 0.42, 0])
  const y = useTransform(progress, [start, mid, end], [originY, originY * 0.18 - 28, 0])
  const rotate = useTransform(progress, [start, mid, end], [midTilt * 0.7, midTilt, 0])
  const scale = useTransform(progress, [start, mid, end], [0.3, 1.06, 1])
  const opacity = useTransform(progress, [start, Math.min(0.99, start + 0.05)], [0, 1])

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      style={{ x, y, rotate, scale, opacity }}
      className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 text-center shadow-[0_14px_30px_rgba(0,0,0,0.48)] transition-colors ${
        compact ? 'px-2 py-3' : 'px-3 py-4'
      } ${
        isSelected
          ? 'border-[#ffc93c] bg-[#1d2450]'
          : 'border-white/16 bg-[#141938] hover:border-[#f7f3e8]/65'
      }`}
    >
      <span
        className={`flex items-center justify-center rounded-xl border border-white/15 font-mono font-black shadow-inner ${
          compact ? 'h-9 w-9 text-xs' : 'h-11 w-11 text-sm'
        }`}
        style={{ backgroundColor: tool.bg, color: tool.color }}
      >
        {tool.abbr}
      </span>
      <span className={`mt-2 font-bold text-[#f7f3e8] ${compact ? 'text-[11px]' : 'text-xs'}`}>
        {tool.name}
      </span>
    </motion.button>
  )
}

interface ToolkitGiftStageProps {
  /** Scroll-driven 0..1 MotionValue controlling lid flip, beam glow & sequential tile pop-out */
  progress: MotionValue<number>
  compact?: boolean
}

export function ToolkitGiftStage({ progress, compact = false }: ToolkitGiftStageProps) {
  const [selected, setSelected] = useState<ToolItem | null>(null)

  const cols = compact ? 3 : 6

  // Lid pops up & flips off to the upper right (mirrors pop.mp4!)
  const lidY = useTransform(progress, [0.02, 0.16, 0.28], [0, -78, -96])
  const lidX = useTransform(progress, [0.02, 0.16, 0.28], [0, 52, 86])
  const lidRotate = useTransform(progress, [0.02, 0.16, 0.28], [0, 26, 46])
  const lidOpacity = useTransform(progress, [0.16, 0.28], [1, 0])

  // Golden light beam radiating upward from inside the open box
  const beamOpacity = useTransform(progress, [0.04, 0.18, 0.96, 1], [0, 0.92, 0.85, 0.72])
  const beamScaleY = useTransform(progress, [0.04, 0.18], [0.2, 1])

  // "scroll to unwrap" prompt fades once box begins opening
  const hintOpacity = useTransform(progress, [0, 0.12], [1, 0])

  return (
    <div className="mx-auto w-full max-w-5xl text-center">
      <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-[#a78bfa]">
        <Package className="h-3.5 w-3.5 text-[#ffc93c]" />
        <span>04 · TOOLKIT &amp; RIG</span>
      </div>
      <h2
        className={`mt-2 font-display font-bold leading-[1.06] tracking-[-0.03em] text-[#f7f3e8] ${
          compact ? 'text-[clamp(1.9rem,6vw,2.8rem)]' : 'text-5xl'
        }`}
      >
        Everything I use, <span className="hl-yellow">unwrapped.</span>
      </h2>
      <p className="mt-2.5 text-sm text-[#b8bfd6]">
        {PORTFOLIO.toolkit.length} real tools from GitHub (AyushmaanSingh-git) — scroll to pop them out, click any tile to inspect.
      </p>

      {/* Toolkit Grid — tiles pop straight out of the glowing box mouth! */}
      <div
        className={`relative z-20 mx-auto mt-8 grid ${
          compact
            ? 'max-w-md grid-cols-3 gap-2.5'
            : 'max-w-4xl grid-cols-6 gap-4'
        }`}
      >
        {PORTFOLIO.toolkit.map((tool, idx) => (
          <PopOutTile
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
      <p className="mt-4 min-h-[22px] font-mono text-xs text-[#ffc93c]">
        {selected ? `${selected.name} — ${selected.note}` : 'Scroll forward to pop every tile out · click to inspect'}
      </p>

      {/* Red & Gold Gift Box + Golden Light Beam */}
      <div className="relative mx-auto mt-4 flex h-[142px] w-[190px] flex-col items-center justify-end">
        <motion.span
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute -top-2 z-30 whitespace-nowrap font-hand text-[23px] text-[#f7f3e8]/85 drop-shadow"
        >
          scroll to unwrap
        </motion.span>

        {/* Upward golden spotlight cone */}
        <motion.div
          style={{
            opacity: beamOpacity,
            scaleY: beamScaleY,
            transformOrigin: 'bottom center',
            background:
              'linear-gradient(to top, rgba(255,210,74,0.5) 0%, rgba(255,210,74,0.14) 55%, rgba(255,210,74,0) 100%)',
            clipPath: 'polygon(22% 100%, 78% 100%, 100% 0%, 0% 0%)',
          }}
          className="pointer-events-none absolute bottom-[78px] z-10 h-[320px] w-[480px] sm:w-[680px]"
          aria-hidden="true"
        />

        {/* Animated Lid flipping off to upper-right */}
        <motion.div
          style={{ x: lidX, y: lidY, rotate: lidRotate, opacity: lidOpacity }}
          className="absolute bottom-[80px] z-30 flex h-8 w-[176px] items-center justify-center rounded-md border-2 border-[#0d1026] bg-[#d93f5d] shadow-xl"
        >
          <div className="h-full w-7 bg-[#ffc93c]" />
          {/* Ribbon bow */}
          <div className="absolute -top-4 left-1/2 flex -translate-x-1/2 gap-1">
            <span className="h-5 w-7 -rotate-12 rounded-full border-[3px] border-[#ffc93c]" />
            <span className="h-5 w-7 rotate-12 rounded-full border-[3px] border-[#ffc93c]" />
          </div>
        </motion.div>

        {/* Gift Box Base */}
        <div className="relative z-20 flex h-[84px] w-[156px] items-center justify-center overflow-hidden rounded-b-xl border-2 border-[#0d1026] bg-gradient-to-b from-[#d93f5d] to-[#b02b47] shadow-[0_18px_42px_rgba(0,0,0,0.58)]">
          <div className="h-full w-7 bg-[#ffc93c]" />
          {/* Subtle inner golden lip glow */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-b from-[#ffd54f]/75 to-transparent" />
        </div>
      </div>
    </div>
  )
}
