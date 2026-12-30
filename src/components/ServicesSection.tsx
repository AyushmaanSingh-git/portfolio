import { ArrowUpRight } from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'

export function ServicesSection() {
  const scrollToContact = () => {
    const el = document.querySelector('#contact')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="experience" className="bg-[#0b0d14] px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="font-mono text-xs text-[#7a8296]">{PORTFOLIO.services.eyebrow}</p>
        <h2 className="mt-2 text-3xl font-medium tracking-[-0.025em] text-[#eef0f5]">
          {PORTFOLIO.services.titlePrefix} {PORTFOLIO.services.titleHighlight}
        </h2>
        <p className="mt-2 text-sm text-[#a3a9b8]">{PORTFOLIO.services.subtitle}</p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PORTFOLIO.services.tiers.map((tier) => (
            <div key={tier.id} className="ink-card flex flex-col rounded-xl p-5">
              <div className="flex items-center justify-between font-mono text-xs tabular-nums text-[#7a8296]">
                <span>{tier.badge}</span>
                <span>{tier.turnaround}</span>
              </div>
              <h3 className="mt-3 text-lg font-medium text-[#eef0f5]">{tier.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#a3a9b8]">{tier.description}</p>
              <ul className="mt-4 space-y-1.5 border-t border-[#eef0f5]/8 pt-4 text-xs text-[#a3a9b8]">
                {tier.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={scrollToContact}
                className="ink-raised mt-5 inline-flex h-9 w-fit cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium text-[#eef0f5] transition-colors hover:border-[#eef0f5]/24"
              >
                <span>Contact</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#a3a9b8]" strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
