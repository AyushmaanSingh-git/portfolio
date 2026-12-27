import { Route, Wrench, MessageSquare, Mail, ArrowUpRight } from 'lucide-react'

interface FloatingDockProps {
  activeSection: string
  onOpenAsk: () => void
  onOpenResume: () => void
  showServiceCta: boolean
  serviceCtaLabel: string
  serviceCtaButton: string
}

const NAV_ITEMS = [
  { id: 'journey', label: 'Journey', icon: Route, href: '#journey' },
  { id: 'work', label: 'Work', icon: Wrench, href: '#work' },
]

export function FloatingDock({
  activeSection,
  onOpenAsk,
  onOpenResume,
  showServiceCta,
  serviceCtaLabel,
  serviceCtaButton,
}: FloatingDockProps) {
  const scrollTo = (href: string) => {
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-3 z-40 flex flex-col items-center gap-2.5 px-3 sm:bottom-5">
      {/* Contextual Service Bar */}
      <div
        className={`pointer-events-auto flex items-center gap-3 rounded-full border border-white/20 bg-[#141938]/92 py-1.5 pl-4 pr-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all duration-300 sm:gap-6 sm:pl-5 ${
          showServiceCta
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <span className="text-xs font-bold text-[#f7f3e8] sm:text-sm">{serviceCtaLabel}</span>
        <button
          type="button"
          onClick={() => scrollTo('#contact')}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#ffc93c] px-3.5 py-2 text-xs font-extrabold text-[#0d1026] transition hover:brightness-105 sm:px-4 sm:text-[13px]"
        >
          <span>{serviceCtaButton}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Primary Dark Glass Dock */}
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto flex max-w-full items-center gap-1 rounded-full border border-white/20 bg-[#141938]/88 p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.52)] backdrop-blur-xl sm:gap-1.5"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.href)}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-full px-3 py-1.5 text-[10px] font-semibold transition-all sm:min-w-[66px] sm:px-3.5 sm:py-2 sm:text-[11px] ${
                isActive
                  ? 'border border-white/30 bg-white/12 text-[#f7f3e8]'
                  : 'border border-transparent text-[#c8cee2] hover:bg-white/8 hover:text-white'
              }`}
            >
              <Icon className="mb-0.5 h-4 w-4" />
              <span>{item.label}</span>
            </button>
          )
        })}

        <button
          type="button"
          onClick={onOpenAsk}
          className="flex cursor-pointer flex-col items-center justify-center rounded-full border border-transparent px-3 py-1.5 text-[10px] font-semibold text-[#c8cee2] transition-all hover:bg-white/8 hover:text-white sm:min-w-[62px] sm:px-3.5 sm:py-2 sm:text-[11px]"
        >
          <MessageSquare className="mb-0.5 h-4 w-4" />
          <span>Ask</span>
        </button>

        <button
          type="button"
          onClick={() => scrollTo('#contact')}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-full px-3 py-1.5 text-[10px] font-semibold transition-all sm:min-w-[66px] sm:px-3.5 sm:py-2 sm:text-[11px] ${
            activeSection === 'contact'
              ? 'border border-white/30 bg-white/12 text-[#f7f3e8]'
              : 'border border-transparent text-[#c8cee2] hover:bg-white/8 hover:text-white'
          }`}
        >
          <Mail className="mb-0.5 h-4 w-4" />
          <span>Contact</span>
        </button>

        <button
          type="button"
          onClick={onOpenResume}
          className="ml-0.5 inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#ffc93c] px-4 py-3 text-[12px] font-extrabold text-[#0d1026] shadow-inner transition hover:brightness-105 sm:ml-1 sm:px-6 sm:py-3.5 sm:text-[13px]"
        >
          <span>Resume</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </nav>
    </div>
  )
}
