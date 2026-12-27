import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { PenTool, Check, Send, Sparkles } from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'

export function ServicesSection() {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  // Vertical scroll smoothly cruises horizontally across all 4 cards (like 00:47–00:50!)
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-38%'])

  const scrollToContact = () => {
    const el = document.querySelector('#contact')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="experience" className="relative bg-[#0d1026]">
      {/* Desktop Sticky Horizontal Scroll Track */}
      <div ref={trackRef} className="relative hidden lg:block lg:h-[220vh]">
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
          <Send
            className="animate-float-slow pointer-events-none absolute right-24 top-24 h-10 w-10 -rotate-12 text-[#3165ad]/80"
            aria-hidden="true"
          />
          <Sparkles
            className="pointer-events-none absolute left-14 top-48 h-6 w-6 text-[#ffc93c]/70"
            aria-hidden="true"
          />

          <div className="mx-auto w-full max-w-6xl px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b8bfd6]">
                <PenTool className="h-3.5 w-3.5 text-[#e99824]" />
                <span>{PORTFOLIO.services.eyebrow}</span>
              </div>
              <h2 className="mt-3 font-display text-[clamp(2.1rem,4.5vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f7f3e8]">
                {PORTFOLIO.services.titlePrefix}{' '}
                <span className="hl-crimson">{PORTFOLIO.services.titleHighlight}</span>
              </h2>
              <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#b8bfd6]">
                {PORTFOLIO.services.subtitle}
              </p>
            </div>
          </div>

          <motion.div
            style={{ x }}
            className="mt-10 flex w-max gap-7 pl-[max(2rem,calc((100vw-72rem)/2+2rem))] pr-24"
          >
            {PORTFOLIO.services.tiers.map((tier) => (
              <div
                key={tier.id}
                className={`card-offset flex w-[360px] shrink-0 flex-col rounded-3xl p-6 transition-transform duration-200 hover:-translate-y-1.5 ${
                  tier.highlight
                    ? 'bg-[#1a214b] shadow-[6px_6px_0_0_#ffc93c]'
                    : 'bg-[#141938]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center rounded-full px-3.5 py-1 text-xs font-extrabold"
                    style={{ backgroundColor: tier.badgeBg, color: tier.badgeText }}
                  >
                    {tier.badge}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#9aa3c2]">
                    {tier.turnaround}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#f7f3e8]">
                  {tier.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#b8bfd6]">{tier.description}</p>

                <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5 text-sm text-[#dde2f2]">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1ea68f]/20 text-[#2fd3b6]">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={scrollToContact}
                  className={`mt-7 w-full cursor-pointer rounded-full border-2 py-3 text-sm font-extrabold transition ${
                    tier.highlight
                      ? 'border-[#0d1026] bg-[#ffc93c] text-[#0d1026] hover:brightness-105'
                      : 'border-white/25 bg-white/5 text-[#f7f3e8] hover:border-[#ffc93c] hover:text-[#ffc93c]'
                  }`}
                >
                  Get in touch →
                </button>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Mobile / Tablet Stacked Grid */}
      <div className="px-5 py-20 sm:px-8 lg:hidden">
        <div className="mx-auto max-w-4xl">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b8bfd6]">
            <PenTool className="h-3.5 w-3.5 text-[#e99824]" />
            <span>{PORTFOLIO.services.eyebrow}</span>
          </div>
          <h2 className="mt-3 font-display text-[clamp(2rem,5.5vw,3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f7f3e8]">
            {PORTFOLIO.services.titlePrefix}{' '}
            <span className="hl-crimson">{PORTFOLIO.services.titleHighlight}</span>
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {PORTFOLIO.services.tiers.map((tier) => (
              <div
                key={tier.id}
                className={`card-offset flex flex-col rounded-3xl p-6 ${
                  tier.highlight ? 'bg-[#1a214b]' : 'bg-[#141938]'
                }`}
              >
                <span
                  className="w-fit rounded-full px-3 py-1 text-xs font-extrabold"
                  style={{ backgroundColor: tier.badgeBg, color: tier.badgeText }}
                >
                  {tier.badge}
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-[#f7f3e8]">{tier.title}</h3>
                <p className="mt-2 text-sm text-[#b8bfd6]">{tier.description}</p>
                <button
                  type="button"
                  onClick={scrollToContact}
                  className="mt-5 w-full rounded-full border-2 border-white/25 py-2.5 text-sm font-bold text-[#f7f3e8]"
                >
                  Get in touch →
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
