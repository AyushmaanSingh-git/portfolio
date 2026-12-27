import { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { Sparkles, Star } from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'

const HL_COLORS: Record<string, string> = {
  'hl-blue': 'rgba(49, 101, 173, 0.94)',
  'hl-amber-line': 'rgba(255, 201, 60, 0.94)',
  'hl-crimson': 'rgba(184, 55, 82, 0.94)',
  'hl-indigo': 'rgba(97, 87, 196, 0.92)',
}

function ScrollHighlightSpan({
  text,
  hl,
  progress,
  range,
}: {
  text: string
  hl: string
  progress: MotionValue<number>
  range: [number, number]
}) {
  const bgSizeX = useTransform(progress, range, ['0% 42%', '100% 42%'])
  const color = HL_COLORS[hl] ?? '#ffc93c'

  return (
    <motion.span
      style={{
        backgroundImage: `linear-gradient(${color}, ${color})`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: '0 92%',
        backgroundSize: bgSizeX,
        padding: '0 0.1em',
        boxDecorationBreak: 'clone',
        WebkitBoxDecorationBreak: 'clone',
      }}
    >
      {text}
    </motion.span>
  )
}

export function StorySection() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 85%', 'end 55%'],
  })

  // Highlight ranges sweep sequentially left-to-right across the bio paragraph
  let hlCount = 0

  return (
    <section
      ref={sectionRef}
      id="story"
      className="grain-overlay relative overflow-hidden bg-[#0d1026] px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24"
    >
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
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.55 }}
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b8bfd6]"
        >
          <Star className="h-3.5 w-3.5 fill-[#ffc93c] text-[#ffc93c]" />
          <span>{PORTFOLIO.story.eyebrow}</span>
        </motion.div>

        {/* Scroll-scrubbed highlighter marker sweep */}
        <p className="mt-6 font-display text-[clamp(1.5rem,3.6vw,2.65rem)] font-bold leading-[1.32] tracking-[-0.025em] text-[#f7f3e8]">
          {PORTFOLIO.story.segments.map((seg, i) => {
            if (!seg.hl) return <span key={i}>{seg.text}</span>
            const idx = hlCount++
            const start = 0.08 + idx * 0.16
            const end = start + 0.24
            return (
              <ScrollHighlightSpan
                key={i}
                text={seg.text}
                hl={seg.hl}
                progress={scrollYProgress}
                range={[start, end]}
              />
            )
          })}
        </p>

        {/* Spring-animated tilted sticky notes */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-7">
          {PORTFOLIO.story.stickyNotes.map((note, idx) => (
            <motion.article
              key={note.id}
              initial={{ opacity: 0, x: 48, rotate: idx % 2 === 0 ? 6 : -6 }}
              whileInView={{ opacity: 1, x: 0, rotate: idx === 0 ? -2 : idx === 1 ? 1.5 : -1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                type: 'spring',
                stiffness: 180,
                damping: 20,
                delay: idx * 0.1,
              }}
              whileHover={{ rotate: 0, y: -6, scale: 1.03 }}
              className="relative rounded-xl border-2 border-[#0d1026]/80 p-5 shadow-[0_14px_30px_rgba(0,0,0,0.4)]"
              style={{ backgroundColor: note.bg, color: note.ink }}
            >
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
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
