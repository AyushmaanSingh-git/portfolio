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
  { id: 'journey', label: 'Gearbox', icon: Route, href: '#journey' },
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
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-3 z-40 flex flex-col items-center gap-2 px-3 sm:bottom-4">
      {showServiceCta && (
        <div className="ink-card pointer-events-auto flex items-center gap-4 rounded-xl py-1.5 pl-4 pr-1.5 backdrop-blur-md">
          <span className="text-xs font-medium text-[#a3a9b8]">{serviceCtaLabel}</span>
          <button
            type="button"
            onClick={() => scrollTo('#contact')}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#e8b84b] px-3 text-xs font-medium text-[#0b0d14]"
          >
            <span>{serviceCtaButton}</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      )}

      <nav
        aria-label="Primary navigation"
        className="ink-card pointer-events-auto flex max-w-full items-center gap-1 rounded-xl bg-[#11141c]/92 p-1.5 shadow-[0_16px_32px_rgba(0,0,0,0.45)] backdrop-blur-md"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.href)}
              className={`flex h-10 cursor-pointer flex-col items-center justify-center rounded-lg px-3 text-xs font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-[#1a1e28] text-[#e8b84b]'
                  : 'text-[#a3a9b8] hover:text-[#eef0f5]'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.5} />
            </button>
          )
        })}

        <button
          type="button"
          onClick={onOpenAsk}
          className="flex h-10 cursor-pointer flex-col items-center justify-center rounded-lg px-3 text-[#a3a9b8] transition-colors duration-150 hover:text-[#eef0f5]"
          aria-label="Ask"
        >
          <MessageSquare className="h-4 w-4" strokeWidth={1.5} />
        </button>

        <button
          type="button"
          onClick={() => scrollTo('#contact')}
          className={`flex h-10 cursor-pointer flex-col items-center justify-center rounded-lg px-3 transition-colors duration-150 ${
            activeSection === 'contact'
              ? 'bg-[#1a1e28] text-[#e8b84b]'
              : 'text-[#a3a9b8] hover:text-[#eef0f5]'
          }`}
          aria-label="Contact"
        >
          <Mail className="h-4 w-4" strokeWidth={1.5} />
        </button>

        <button
          type="button"
          onClick={onOpenResume}
          className="ml-1 inline-flex h-10 cursor-pointer items-center gap-1 rounded-lg bg-[#e8b84b] px-4 text-xs font-medium text-[#0b0d14] transition-opacity duration-150 hover:opacity-90"
        >
          <span>Resume</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </nav>
    </div>
  )
}
