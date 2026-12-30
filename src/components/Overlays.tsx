import { useState, type FormEvent } from 'react'
import { X, ArrowUpRight, Printer, Send, CheckCircle2, Code2 } from 'lucide-react'
import { PORTFOLIO, type ProjectItem } from '../data/portfolio'

export function ProjectModal({
  project,
  onClose,
}: {
  project: ProjectItem | null
  onClose: () => void
}) {
  if (!project) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080d]/82 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
    >
      <div
        className="ink-card relative max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#eef0f5]/12 text-[#a3a9b8] transition-colors hover:text-[#eef0f5]"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums text-[#7a8296]">
          <span className="text-[#e8b84b]">{project.code}</span>
          <span>{project.category} · {project.year}</span>
        </div>

        <h3 className="mt-3 text-2xl font-medium tracking-[-0.02em] text-[#eef0f5] sm:text-3xl">
          {project.title}
        </h3>
        <p className="mt-1 text-sm text-[#a3a9b8]">{project.role}</p>
        <p className="mt-4 text-sm leading-relaxed text-[#a3a9b8]">{project.summary}</p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          {project.metrics.map((m) => (
            <div key={m.label} className="rounded-xl border border-[#eef0f5]/8 bg-[#0b0d14] p-3">
              <p className="font-mono text-xs text-[#7a8296]">{m.label}</p>
              <p className="mt-1 font-mono text-base font-medium tabular-nums text-[#eef0f5]">
                {m.value}
              </p>
            </div>
          ))}
        </div>

        <h4 className="mt-6 font-mono text-xs text-[#7a8296]">Highlights</h4>
        <ul className="mt-3 space-y-2 text-sm text-[#a3a9b8]">
          {project.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4cc38a]" strokeWidth={1.5} />
              <span>{h}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-[#eef0f5]/10 bg-[#1a1e28] px-2.5 py-1 font-mono text-xs text-[#a3a9b8]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[#eef0f5]/8 pt-5">
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#e8b84b] px-4 text-sm font-medium text-[#0b0d14] transition-opacity hover:opacity-90"
          >
            <span>Open link</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
          </a>
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="ink-raised inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium text-[#eef0f5] transition-colors hover:border-[#eef0f5]/24"
          >
            <Code2 className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
            <span>Source code</span>
          </a>
        </div>
      </div>
    </div>
  )
}

interface ChatMsg {
  role: 'assistant' | 'user'
  text: string
}

export function AskDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text: 'Ask about links, college, toolkit, or hobbies. Projects and experience are template slots ready to fill in later.',
    },
  ])
  const [input, setInput] = useState('')

  if (!open) return null

  const replyFor = (query: string) => {
    const q = query.toLowerCase()
    const match = PORTFOLIO.faqs.find((f) => f.keywords.some((kw) => q.includes(kw)))
    if (match) return match.answer
    return 'Try asking about links, college, toolkit, template slots, or hobbies.'
  }

  const ask = (question: string) => {
    if (!question.trim()) return
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: question },
      { role: 'assistant', text: replyFor(question) },
    ])
    setInput('')
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    ask(input)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#07080d]/78 p-3 backdrop-blur-sm sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Ask Ayushmaan"
    >
      <div
        className="ink-card flex max-h-[82svh] w-full max-w-lg flex-col overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#eef0f5]/8 px-5 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/avatar.jpg"
              alt="Ayushmaan Singh"
              className="h-8 w-8 rounded-full border border-[#eef0f5]/16 object-cover"
            />
            <div>
              <h3 className="text-sm font-medium text-[#eef0f5]">Ask</h3>
              <p className="font-mono text-xs text-[#7a8296]">Quick answers</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#eef0f5]/12 text-[#a3a9b8] hover:text-[#eef0f5]"
            aria-label="Close Ask drawer"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#e8b84b] font-medium text-[#0b0d14]'
                    : 'border border-[#eef0f5]/8 bg-[#0b0d14] text-[#a3a9b8]'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          <div className="flex flex-wrap gap-1.5 pt-2">
            {PORTFOLIO.faqs.map((f) => (
              <button
                key={f.question}
                type="button"
                onClick={() => ask(f.question)}
                className="cursor-pointer rounded-lg border border-[#eef0f5]/10 bg-[#1a1e28] px-3 py-1.5 text-xs text-[#a3a9b8] transition-colors hover:border-[#eef0f5]/24 hover:text-[#eef0f5]"
              >
                {f.question}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-[#eef0f5]/8 p-3.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question"
            className="flex-1 rounded-lg border border-[#eef0f5]/12 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-[#eef0f5] placeholder-[#7a8296] outline-none focus:border-[#e8b84b]"
          />
          <button
            type="submit"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#e8b84b] text-[#0b0d14] transition-opacity hover:opacity-90"
            aria-label="Send question"
          >
            <Send className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </form>
      </div>
    </div>
  )
}

export function ResumeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  const r = PORTFOLIO.resume

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080d]/82 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Resume"
    >
      <div
        className="relative max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#eef0f5]/12 bg-[#f5f7fa] p-6 text-[#111827] sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print absolute right-4 top-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#111827] px-3.5 text-xs font-medium text-[#f5f7fa]"
          >
            <Printer className="h-4 w-4" strokeWidth={1.5} />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#111827]/15 text-[#111827] hover:bg-[#111827]/5"
            aria-label="Close resume"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <p className="font-mono text-xs text-[#6b7487]">Resume · Template</p>
        <h3 className="mt-2 text-3xl font-medium tracking-[-0.025em]">{r.name}</h3>
        <p className="mt-1 text-sm text-[#4b5565]">{r.title}</p>
        <p className="mt-4 text-sm leading-relaxed text-[#4b5565]">{r.summary}</p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#4b5565]">
          <a href={`mailto:${PORTFOLIO.brand.email}`} className="underline">
            {PORTFOLIO.brand.email}
          </a>
          <span>·</span>
          <span>{PORTFOLIO.brand.location}</span>
          <span>·</span>
          <a href="https://github.com/AyushmaanSingh-git" target="_blank" rel="noreferrer" className="underline">
            GitHub
          </a>
          <span>·</span>
          <a href="https://www.linkedin.com/in/ayushmaan-singh-73b710301" target="_blank" rel="noreferrer" className="underline">
            LinkedIn
          </a>
        </div>

        <div className="my-6 border-t border-[#111827]/10" />

        <h4 className="font-mono text-xs text-[#6b7487]">Experience · Template</h4>
        <div className="mt-4 space-y-5">
          {r.experience.map((exp) => (
            <div key={exp.role}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h5 className="text-base font-medium">{exp.role}</h5>
                <span className="font-mono text-xs tabular-nums text-[#6b7487]">{exp.period}</span>
              </div>
              <p className="text-sm text-[#4b5565]">{exp.org}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#4b5565]">
                {exp.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="my-6 border-t border-[#111827]/10" />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h4 className="font-mono text-xs text-[#6b7487]">Toolkit</h4>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {r.skills.map((s) => (
                <span key={s} className="rounded-md border border-[#111827]/12 bg-white px-2.5 py-1 font-mono text-xs text-[#111827]">
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-mono text-xs text-[#6b7487]">Off the clock</h4>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {r.favoriteCars.map((item) => (
                <span key={item} className="rounded-md border border-[#111827]/12 bg-white px-2.5 py-1 font-mono text-xs text-[#111827]">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
