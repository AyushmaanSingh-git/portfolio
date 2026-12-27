import { useState } from 'react'
import { MessageSquare, X } from 'lucide-react'

interface MascotCompanionProps {
  onOpenAsk: () => void
}

const LINES = [
  'Yo! Toggle Day / Night up top ↗',
  'Links are real — straight from my GitHub.',
  'Scroll down to drive the pixel coupe!',
  'Projects are templates for now — more soon.',
  'Want to ask something? Hit Ask below.',
]

/**
 * Interactive retro pixel mascot of Ayushmaan — floats cleanly on desktop/tablet
 * and tucks gracefully out of the way of buttons on small phones.
 */
export function MascotCompanion({ onOpenAsk }: MascotCompanionProps) {
  const [lineIdx, setLineIdx] = useState(0)
  const [open, setOpen] = useState(false)
  const [hopping, setHopping] = useState(false)

  const handleTap = () => {
    setHopping(false)
    window.requestAnimationFrame(() => setHopping(true))
    if (!open) {
      setOpen(true)
    } else {
      setLineIdx((i) => (i + 1) % LINES.length)
    }
    window.setTimeout(() => setHopping(false), 450)
  }

  return (
    <div className="no-print fixed bottom-24 left-3 z-30 flex flex-col items-start gap-2 sm:bottom-5 sm:left-5">
      {/* Clean Rounded Dialogue Bubble */}
      {open && (
        <div className="relative max-w-[230px] rounded-2xl border-2 border-[#0d1026] bg-[#f7f3e8] p-3.5 text-[#0d1026] shadow-[0_12px_28px_rgba(0,0,0,0.45)]">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute -right-2 -top-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-2 border-[#0d1026] bg-[#ffc93c] text-[#0d1026]"
            aria-label="Close mascot tip"
          >
            <X className="h-3 w-3" />
          </button>
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#b83752]">
            Ayushmaan
          </p>
          <p className="mt-1 text-xs font-medium leading-relaxed text-[#1a1f3d]">
            {LINES[lineIdx]}
          </p>
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              onOpenAsk()
            }}
            className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0d1026] bg-[#ffc93c] px-3 py-1 text-[11px] font-extrabold text-[#0d1026] transition hover:brightness-105"
          >
            <MessageSquare className="h-3 w-3" />
            <span>Ask me</span>
          </button>
          <span className="absolute -bottom-2 left-5 h-3 w-3 rotate-45 border-b-2 border-r-2 border-[#0d1026] bg-[#f7f3e8]" />
        </div>
      )}

      {/* Pixel Mascot Button */}
      <button
        type="button"
        onClick={handleTap}
        className="group relative flex cursor-pointer items-end focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffc93c]"
        aria-label="Tap Ayushmaan pixel mascot"
        title="Tap me!"
      >
        <img
          src="/images/mascot.png"
          alt="Pixel art mascot of Ayushmaan Singh"
          className={`pixelated h-16 w-16 object-contain drop-shadow-[0_4px_0_rgba(9,12,28,0.85)] transition-transform duration-150 sm:h-24 sm:w-24 ${
            hopping ? 'mascot-hop' : 'mascot-idle group-hover:-translate-y-1'
          }`}
        />
        <span className="absolute -right-1 top-1 rounded-full border-2 border-[#0d1026] bg-[#ffc93c] px-2 py-0.5 text-[9px] font-extrabold text-[#0d1026] shadow-md">
          Hi!
        </span>
      </button>
    </div>
  )
}
