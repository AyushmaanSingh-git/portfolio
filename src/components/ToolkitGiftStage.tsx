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

  const start = 0.16 + (idx / total) * 0.5
  const mid = Math.min(0.92, start + 0.12)
  const end = Math.min(0.98, start + 0.24)

  const originX = (centerCol - col) * (compact ? 64 : 116)
  const originY = compact ? 184 - row * 68 : 224 - row * 80
  const midTilt = (idx % 2 === 0 ? -1 : 1) * 14

  const x = useTransform(progress, [start, mid, end], [originX, originX * 0.36, 0])
  const y = useTransform(progress, [start, mid, end], [originY, originY * 0.18 - 20, 0])
  const rotate = useTransform(progress, [start, mid, end], [midTilt * 0.6, midTilt, 0])
  const scale = useTransform(progress, [start, mid, end], [0.35, 1.02, 1])
  const opacity = useTransform(progress, [start, Math.min(0.99, start + 0.05)], [0, 1])

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      style={{ x, y, rotate, scale, opacity }}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border text-center transition-colors duration-150 ${
        compact ? 'px-2 py-2.5' : 'px-3 py-3'
      } ${
        isSelected
          ? 'border-[#e8b84b]/60 bg-[#1a1e28]'
          : 'border-[#eef0f5]/8 bg-[#11141c] hover:border-[#eef0f5]/18 hover:bg-[#1a1e28]'
      }`}
    >
      <span
        className={`flex items-center justify-center rounded-lg border border-[#eef0f5]/10 bg-[#1a1e28] font-mono font-medium ${
          compact ? 'h-8 w-8 text-xs' : 'h-9 w-9 text-xs'
        } ${isSelected ? 'text-[#e8b84b]' : 'text-[#a3a9b8]'}`}
      >
        {tool.abbr}
      </span>
      <span className="mt-2 text-xs font-medium text-[#eef0f5]">{tool.name}</span>
    </motion.button>
  )
}

interface ToolkitGiftStageProps {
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
  const beamOpacity = useTransform(progress, [0.08, 0.28, 0.94, 1], [0, 0.42, 0.34, 0.28])
  const beamScaleY = useTransform(progress, [0.08, 0.28], [0.15, 1])
  const hintOpacity = useTransform(progress, [0, 0.14], [1, 0])

  return (
    <div className="mx-auto w-full max-w-5xl text-center">
      <div className="inline-flex items-center gap-2 font-mono text-xs tabular-nums text-[#7a8296]">
        <Wrench className="h-4 w-4 text-[#7a8296]" strokeWidth={1.5} />
        <span>04 · Toolkit · Supra MKIV 2JZ-GTE</span>
      </div>
      <h2
        className={`mt-2 font-medium leading-[1.08] tracking-[-0.025em] text-[#eef0f5] ${
          compact ? 'text-[clamp(1.75rem,5vw,2.25rem)]' : 'text-4xl xl:text-5xl'
        }`}
      >
        Tools under the hood
      </h2>
      <p className="mt-2 text-sm text-[#a3a9b8]">
        {PORTFOLIO.toolkit.length} languages, tools, and hardware platforms across GitHub and lab builds. Scroll to open the bay
      </p>

      {/* 12-tile toolkit grid rising from the 2JZ engine bay */}
      <div
        className={`relative z-30 mx-auto grid ${
          compact ? 'mt-5 max-w-md grid-cols-3 gap-2' : 'mt-6 max-w-4xl grid-cols-6 gap-3'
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

      <p className="relative z-30 mt-3 min-h-[20px] font-mono text-xs text-[#a3a9b8]">
        {selected ? `${selected.name} — ${selected.note}` : 'Select a tool to inspect'}
      </p>

      {/* Rich 3D moment: Toyota Supra MKIV (JZA80) hood opening */}
      <div className="relative mx-auto mt-1 max-w-3xl">
        <motion.span
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute left-1/2 top-2 z-30 -translate-x-1/2 whitespace-nowrap rounded-md border border-[#eef0f5]/12 bg-[#11141c]/90 px-3 py-1 font-mono text-xs text-[#a3a9b8]"
        >
          Scroll to open hood
        </motion.span>

        <motion.div
          style={{
            opacity: beamOpacity,
            scaleY: beamScaleY,
            transformOrigin: 'bottom center',
            background:
              'linear-gradient(to top, rgba(232,184,75,0.28) 0%, rgba(232,184,75,0.06) 55%, rgba(232,184,75,0) 100%)',
            clipPath: 'polygon(26% 100%, 74% 100%, 100% 0%, 0% 0%)',
          }}
          className="pointer-events-none absolute bottom-[44%] left-1/2 z-10 h-[240px] w-[420px] -translate-x-1/2 sm:w-[680px]"
          aria-hidden="true"
        />

        <div className="relative z-20">
          <SupraHoodScene
            progress={numericProgress}
            accentColor={selected ? '#e8b84b' : '#e8b84b'}
            compact={compact}
          />
        </div>
      </div>
    </div>
  )
}
