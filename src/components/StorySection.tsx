import { PORTFOLIO } from '../data/portfolio'

export function StorySection() {
  return (
    <section id="story" className="bg-[#0b0d14] px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="font-mono text-xs text-[#7a8296]">{PORTFOLIO.story.eyebrow}</p>

        <p className="mt-4 text-[clamp(1.4rem,3.4vw,2.2rem)] font-medium leading-[1.32] tracking-[-0.02em] text-[#eef0f5]">
          {PORTFOLIO.story.segments.map((seg, i) => (
            <span key={i} className={seg.hl === 'accent' ? 'text-[#e8b84b]' : undefined}>
              {seg.text}
            </span>
          ))}
        </p>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {PORTFOLIO.story.stickyNotes.map((note) => (
            <article key={note.id} className="ink-card rounded-xl p-5">
              <p className="font-mono text-xs text-[#7a8296]">{note.meta}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#a3a9b8]">{note.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
