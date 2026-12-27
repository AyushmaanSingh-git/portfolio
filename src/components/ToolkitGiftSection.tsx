import { useState, useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { Package } from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'

type ToolItem = (typeof PORTFOLIO.toolkit)[number]

function FlyingToolTile({
  tool,
  idx,
  total,
  progress,
  isSelected,
  onSelect,
}: {
  tool: ToolItem
  idx: number
  total: number
  progress: MotionValue<number>
  isSelected: boolean
  onSelect: () => void
}) {
  const start = 0.08 + (idx / total) * 0.42
  const end = Math.min(0.95, start + 0.34)
  const col = idx % 6
  const row = Math.floor(idx / 6)

  // Starts tucked inside the box center, springs smoothly up to its neat grid slot
  const y = useTransform(progress, [start, end], [160 - row * 40, 0])
  const x = useTransform(progress, [start, end], [(2.5 - col) * 48, 0])
  const rotate = useTransform(progress, [start, end], [(idx % 2 === 0 ? -1 : 1) * 18, 0])
  const scale = useTransform(progress, [start, end], [0.45, 1])
  const opacity = useTransform(progress, [start, start + 0.08], [0, 1])

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      style={{ x, y, rotate, scale, opacity }}
      whileHover={{ y: -8, scale: 1.07 }}
      className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 px-3 py-4 text-center shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition-colors ${
        isSelected
          ? 'border-[#ffc93c] bg-[#1d2450]'
          : 'border-white/15 bg-[#141938] hover:border-[#f7f3e8]/60'
      }`}
    >
      <span
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 font-mono text-sm font-black shadow-inner"
        style={{ backgroundColor: tool.bg, color: tool.color }}
      >
        {tool.abbr}
      </span>
      <span className="mt-2.5 text-xs font-bold text-[#f7f3e8]">{tool.name}</span>
    </motion.button>
  )
}

export function ToolkitGiftSection() {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [selected, setSelected] = useState<ToolItem | null>(null)

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 75%', 'center 42%'],
  })

  const lidY = useTransform(scrollYProgress, [0, 0.35], [0, -58])
  const lidRotate = useTransform(scrollYProgress, [0, 0.35], [0, -14])
  const beamOpacity = useTransform(scrollYProgress, [0.08, 0.45], [0, 0.85])
  const hintOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0])

  return (
    <section
      ref={trackRef}
      id="toolkit"
      className="grain-overlay relative overflow-hidden bg-[#0d1026] px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-5xl text-center">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b8bfd6]">
          <Package className="h-3.5 w-3.5 text-[#ffc93c]" />
          <span>TOOLKIT &amp; RIG</span>
        </div>
        <h2 className="mt-3 font-display text-[clamp(2.1rem,5vw,3.6rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f7f3e8]">
          Everything I use, <span className="hl-yellow">unwrapped.</span>
        </h2>
        <p className="mt-3 text-[15px] text-[#b8bfd6] sm:text-[17px]">
          {PORTFOLIO.toolkit.length} real tools from my GitHub — tap or hover any tile to see what I use it for.
        </p>

        {/* Flying toolkit grid */}
        <div className="relative z-10 mx-auto mt-12 grid max-w-4xl grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 md:grid-cols-6">
          {PORTFOLIO.toolkit.map((tool, idx) => (
            <FlyingToolTile
              key={tool.name}
              tool={tool}
              idx={idx}
              total={PORTFOLIO.toolkit.length}
              progress={scrollYProgress}
              isSelected={selected?.name === tool.name}
              onSelect={() => setSelected((cur) => (cur?.name === tool.name ? null : tool))}
            />
          ))}
        </div>

        {/* Tooltip pill for selected tool */}
        <div className="mt-5 min-h-[28px]">
          {selected && (
            <motion.p
              key={selected.name}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#ffc93c]/40 bg-[#141938] px-4 py-1.5 font-mono text-xs text-[#f7f3e8]"
            >
              <span className="font-bold text-[#ffc93c]">{selected.name}:</span>
              <span className="text-[#cfd4e6]">{selected.note}</span>
            </motion.p>
          )}
        </div>

        {/* Animated Amber & Crimson Gift Box with Golden Light Beam */}
        <div className="relative mx-auto mt-10 flex h-[160px] w-[190px] flex-col items-center justify-end">
          <motion.span
            style={{ opacity: hintOpacity }}
            className="mb-14 font-hand text-[22px] text-[#f7f3e8]/75"
          >
            scroll to unwrap
          </motion.span>

          {/* Golden spotlight beam shooting upward */}
          <motion.div
            style={{
              opacity: beamOpacity,
              background:
                'linear-gradient(to top, rgba(255,201,60,0.42) 0%, rgba(255,201,60,0.08) 65%, rgba(255,201,60,0) 100%)',
              clipPath: 'polygon(18% 100%, 82% 100%, 100% 0%, 0% 0%)',
            }}
            className="pointer-events-none absolute bottom-[78px] h-[220px] w-[260px]"
            aria-hidden="true"
          />

          {/* Gift Box Lid */}
          <motion.div
            style={{ y: lidY, rotate: lidRotate }}
            className="absolute bottom-[82px] z-20 flex h-8 w-[176px] items-center justify-center rounded-md border-2 border-[#0d1026] bg-[#d93f5d] shadow-lg"
          >
            <div className="h-full w-7 bg-[#ffc93c]" />
            {/* Ribbon bow */}
            <div className="absolute -top-4 left-1/2 flex -translate-x-1/2 gap-1">
              <span className="h-5 w-7 -rotate-12 rounded-full border-[3px] border-[#ffc93c]" />
              <span className="h-5 w-7 rotate-12 rounded-full border-[3px] border-[#ffc93c]" />
            </div>
          </motion.div>

          {/* Gift Box Base */}
          <div className="relative z-10 flex h-[84px] w-[156px] items-center justify-center overflow-hidden rounded-b-xl border-2 border-[#0d1026] bg-gradient-to-b from-[#d93f5d] to-[#b02b47] shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
            <div className="h-full w-7 bg-[#ffc93c]" />
          </div>
        </div>
      </div>
    </section>
  )
}
