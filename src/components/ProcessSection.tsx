import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { GitBranch } from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'

const COLORS = ['#ffc93c', '#ff6b4a', '#e04f6e', '#a78bfa', '#2fd3b6']

/** Scroll-drawn winding S-curve workflow road connecting 5 alternating cards (01:06–01:08!) */
export function ProcessSection() {
  const ref = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 75%', 'end 60%'],
  })

  const pathLength = useTransform(scrollYProgress, [0, 0.9], [0, 1])

  return (
    <section
      ref={ref}
      id="process"
      className="relative overflow-hidden bg-[#0d1026] px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b8bfd6]">
            <GitBranch className="h-3.5 w-3.5 text-[#1ea68f]" />
            <span>HOW I BUILD</span>
          </div>
          <h2 className="mt-3 font-display text-[clamp(2rem,4.8vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f7f3e8]">
            Ship the <span className="hl-blue">smallest useful thing,</span> then keep going.
          </h2>
          <p className="mt-3 text-[15px] text-[#b8bfd6] sm:text-[17px]">
            Simple approach to turning an idea into a clean working build.
          </p>
        </div>

        {/* Desktop Winding S-Curve Drawing on Scroll */}
        <div className="relative mt-16 hidden lg:block">
          <svg
            viewBox="0 0 1100 180"
            className="pointer-events-none absolute left-0 right-0 top-[92px] h-[180px] w-full"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="process-road" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ffc93c" />
                <stop offset="35%" stopColor="#ff6b4a" />
                <stop offset="68%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#2fd3b6" />
              </linearGradient>
            </defs>
            {/* Subtle track groove */}
            <path
              d="M20 90 C130 90, 140 28, 260 28 C380 28, 410 152, 550 152 C690 152, 720 28, 840 28 C960 28, 970 90, 1080 90"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="4"
              strokeDasharray="6 8"
            />
            {/* Animated scroll-drawn glowing curve */}
            <motion.path
              d="M20 90 C130 90, 140 28, 260 28 C380 28, 410 152, 550 152 C690 152, 720 28, 840 28 C960 28, 970 90, 1080 90"
              stroke="url(#process-road)"
              strokeWidth="5"
              strokeLinecap="round"
              style={{ pathLength }}
            />
          </svg>

          <div className="relative z-10 grid grid-cols-5 gap-4">
            {PORTFOLIO.process.map((item, idx) => {
              const isTop = idx % 2 === 1
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: isTop ? -26 : 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 22, delay: idx * 0.08 }}
                  className={`flex flex-col ${isTop ? 'pt-0' : 'pt-44'}`}
                >
                  <div className="rounded-2xl border-2 border-white/15 bg-[#141938] p-5 shadow-xl transition hover:-translate-y-1 hover:border-[#f7f3e8]/50">
                    <span
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs font-black text-[#0d1026]"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    >
                      {item.step}
                    </span>
                    <h3 className="mt-3 font-display text-lg font-bold text-[#f7f3e8]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#b8bfd6]">{item.text}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Mobile / Tablet Vertical Timeline */}
        <div className="mt-10 space-y-4 lg:hidden">
          {PORTFOLIO.process.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.06 }}
              className="flex items-start gap-4 rounded-2xl border-2 border-white/15 bg-[#141938] p-4"
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-black text-[#0d1026]"
                style={{ backgroundColor: COLORS[idx % COLORS.length] }}
              >
                {item.step}
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-[#f7f3e8]">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#b8bfd6]">{item.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
