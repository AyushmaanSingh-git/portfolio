import { Sparkles, Star } from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'

export function StorySection() {
  return (
    <section
      id="story"
      className="grain-overlay relative overflow-hidden bg-[#0d1026] px-5 pb-20 pt-20 sm:px-8 sm:pb-28 sm:pt-28"
    >
      {/* Subtle decorative editorial sparks */}
      <Sparkles
        className="animate-float-slow pointer-events-none absolute left-6 top-16 h-6 w-6 text-[#ffc93c]/45 sm:left-16"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute right-8 top-1/2 select-none font-mono text-3xl font-bold text-[#1ea68f]/45 sm:right-20"
        aria-hidden="true"
      >
        +
      </span>

      <div className="mx-auto max-w-4xl">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b8bfd6]">
          <Star className="h-3.5 w-3.5 fill-[#ffc93c] text-[#ffc93c]" />
          <span>{PORTFOLIO.story.eyebrow}</span>
        </div>

        {/* Big editorial narrative with multi-color highlighter strips */}
        <p className="mt-6 font-display text-[clamp(1.5rem,3.6vw,2.65rem)] font-bold leading-[1.32] tracking-[-0.025em] text-[#f7f3e8]">
          {PORTFOLIO.story.segments.map((seg, i) =>
            seg.hl ? (
              <span key={i} className={seg.hl}>
                {seg.text}
              </span>
            ) : (
              <span key={i}>{seg.text}</span>
            ),
          )}
        </p>

        {/* Pinned Sticky Shop Notes (mirroring screenshot #3!) */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-7">
          {PORTFOLIO.story.stickyNotes.map((note) => (
            <article
              key={note.id}
              className={`relative rounded-xl border-2 border-[#0d1026]/80 p-5 shadow-[0_14px_30px_rgba(0,0,0,0.4)] transition-transform duration-300 hover:rotate-0 hover:-translate-y-1.5 ${note.tilt}`}
              style={{ backgroundColor: note.bg, color: note.ink }}
            >
              {/* Scotch tape accent */}
              <span
                className="pointer-events-none absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 rounded-sm shadow-sm backdrop-blur-[1px]"
                style={{ backgroundColor: note.tapeColor }}
              />
              <p className="font-mono text-[10px] font-bold tracking-[0.18em] opacity-65">
                {note.meta}
              </p>
              <p className="mt-2 font-hand text-[23px] font-semibold leading-[1.22]">
                {note.text}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
