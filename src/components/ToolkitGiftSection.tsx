import { useState } from 'react'
import { Wrench } from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'

type ToolItem = (typeof PORTFOLIO.toolkit)[number]

/**
 * Clean static toolkit grid (no pop-out or gift-box burst animation).
 */
export function ToolkitGiftSection() {
  const [selected, setSelected] = useState<ToolItem | null>(null)

  return (
    <section
      id="toolkit"
      className="grain-overlay relative overflow-hidden bg-[#0d1026] px-5 py-24 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-5xl text-center">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b8bfd6]">
          <Wrench className="h-3.5 w-3.5 text-[#ffc93c]" />
          <span>TOOLKIT &amp; RIG</span>
        </div>
        <h2 className="mt-3 font-display text-[clamp(2.1rem,5vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f7f3e8]">
          Stack &amp; <span className="hl-yellow">tools.</span>
        </h2>
        <p className="mt-3 text-[15px] text-[#b8bfd6] sm:text-[17px]">
          {PORTFOLIO.toolkit.length} real tools from my GitHub (AyushmaanSingh-git) — tap any tile to inspect.
        </p>

        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 md:grid-cols-6">
          {PORTFOLIO.toolkit.map((tool) => {
            const isSelected = selected?.name === tool.name
            return (
              <button
                key={tool.name}
                type="button"
                onClick={() => setSelected((cur) => (cur?.name === tool.name ? null : tool))}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border px-3 py-4 text-center transition-colors ${
                  isSelected
                    ? 'border-[#ffc93c] bg-[#1d2450]'
                    : 'border-white/15 bg-[#141938] hover:border-white/40'
                }`}
              >
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 font-mono text-sm font-black"
                  style={{ backgroundColor: tool.bg, color: tool.color }}
                >
                  {tool.abbr}
                </span>
                <span className="mt-2.5 text-xs font-bold text-[#f7f3e8]">{tool.name}</span>
              </button>
            )
          })}
        </div>

        <p className="mt-5 min-h-[24px] font-mono text-xs text-[#ffc93c]">
          {selected ? `${selected.name} — ${selected.note}` : 'Tap any tool to inspect.'}
        </p>
      </div>
    </section>
  )
}
