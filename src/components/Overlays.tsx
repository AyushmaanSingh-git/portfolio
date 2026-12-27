import { useState, type FormEvent } from 'react'
import { X, ArrowUpRight, Printer, Send, CheckCircle2, Code2 } from 'lucide-react'
import { PORTFOLIO, type ProjectItem } from '../data/portfolio'

/* -------------------------------------------------------------------------- */
/*  1. Project Spec Sheet Modal                                               */
/* -------------------------------------------------------------------------- */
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060814]/80 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
    >
      <div
        className="card-offset relative max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#141938] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/5 text-[#f7f3e8] transition hover:bg-white/15"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#ffc93c] px-3 py-1 font-mono text-[10px] font-extrabold text-[#0d1026]">
            {project.code}
          </span>
          <span className="rounded-full border border-white/20 px-3 py-1 font-mono text-[10px] font-bold text-[#d5daeb]">
            {project.category} · {project.year}
          </span>
        </div>

        <h3 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#f7f3e8]">
          {project.title}
        </h3>
        <p className="mt-2 text-sm text-[#ffc93c]">{project.role}</p>
        <p className="mt-4 text-[15px] leading-relaxed text-[#cfd4e6]">{project.summary}</p>

        {/* Dyno-style spec metrics */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {project.metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-2xl border border-white/15 bg-[#0d1026]/80 p-3 text-center"
            >
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#9aa3c2]">
                {m.label}
              </p>
              <p className="mt-1 font-mono text-base font-extrabold text-[#f7f3e8] sm:text-lg">
                {m.value}
              </p>
            </div>
          ))}
        </div>

        <h4 className="mt-6 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#b8bfd6]">
          Highlights
        </h4>
        <ul className="mt-3 space-y-2 text-sm text-[#dde2f2]">
          {project.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2fd3b6]" />
              <span>{h}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] font-semibold text-[#cfd4e6]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ffc93c] px-5 py-2.5 text-sm font-extrabold text-[#0d1026] transition hover:brightness-105"
          >
            <span>Open Live Build</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-bold text-[#f7f3e8] transition hover:border-[#f7f3e8]"
          >
            <Code2 className="h-4 w-4" />
            <span>Source Code</span>
          </a>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  2. Interactive "Ask the Garage" Q&A Drawer                                */
/* -------------------------------------------------------------------------- */
interface ChatMsg {
  role: 'assistant' | 'user'
  text: string
}

export function AskDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text: 'Hey! Ask about Ayushmaan’s links, college, toolkit, or why the JDM aesthetic — projects and experience are currently clean templates ready to fill in later.',
    },
  ])
  const [input, setInput] = useState('')

  if (!open) return null

  const replyFor = (query: string) => {
    const q = query.toLowerCase()
    const match = PORTFOLIO.faqs.find((f) => f.keywords.some((kw) => q.includes(kw)))
    if (match) return match.answer
    return 'Great question! Try asking about Ayushmaan’s links, college, toolkit, projects/experience template slots, or after-hours hobbies — or scroll down to Contact.'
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#060814]/75 p-3 backdrop-blur-sm sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Ask Ayushmaan"
    >
      <div
        className="card-offset flex max-h-[82svh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-[#141938]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/avatar-pixel.jpg"
              alt="Ayushmaan pixel mascot"
              className="pixelated h-9 w-9 rounded-full border-2 border-[#ffc93c] object-cover"
            />
            <div>
              <h3 className="font-display text-base font-bold text-[#f7f3e8]">Ask Ayushmaan</h3>
              <p className="font-mono text-[10px] text-[#2fd3b6]">● Online · Template</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 text-[#d5daeb] hover:bg-white/10"
            aria-label="Close Ask drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#ffc93c] font-semibold text-[#0d1026]'
                    : 'border border-white/15 bg-[#0d1026] text-[#dde2f2]'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {/* Quick Prompt Chips */}
          <div className="flex flex-wrap gap-1.5 pt-2">
            {PORTFOLIO.faqs.map((f) => (
              <button
                key={f.question}
                type="button"
                onClick={() => ask(f.question)}
                className="cursor-pointer rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#d5daeb] transition hover:border-[#ffc93c] hover:text-[#ffc93c]"
              >
                {f.question}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-white/15 p-3.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about links, college, toolkit…"
            className="flex-1 rounded-full border border-white/20 bg-[#0d1026] px-4 py-2.5 text-sm text-[#f7f3e8] placeholder-[#6f789a] outline-none focus:border-[#ffc93c]"
          />
          <button
            type="submit"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#ffc93c] text-[#0d1026] transition hover:brightness-105"
            aria-label="Send question"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  3. Motorsport Spec-Sheet Resume Modal                                     */
/* -------------------------------------------------------------------------- */
export function ResumeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  const r = PORTFOLIO.resume

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060814]/82 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Resume spec sheet"
    >
      <div
        className="card-offset relative max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#f7f3e8] p-6 text-[#0d1026] sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print absolute right-4 top-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0d1026] px-3.5 py-2 text-xs font-bold text-[#f7f3e8] transition hover:bg-[#1e2652]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#0d1026]/20 text-[#0d1026] hover:bg-[#0d1026]/10"
            aria-label="Close resume"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#b83752]">
          RESUME // TEMPLATE
        </p>
        <h3 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {r.name}
        </h3>
        <p className="mt-1 text-sm font-semibold text-[#3165ad]">{r.title}</p>
        <p className="mt-4 text-sm leading-relaxed text-[#2d3354]">{r.summary}</p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-[#2d3354]">
          <a href={`mailto:${PORTFOLIO.brand.email}`} className="underline decoration-[#b83752]">
            {PORTFOLIO.brand.email}
          </a>
          <span>·</span>
          <span>{PORTFOLIO.brand.location}</span>
          <span>·</span>
          <a href="https://github.com/AyushmaanSingh-git" target="_blank" rel="noreferrer" className="underline decoration-[#3165ad]">
            GitHub
          </a>
          <span>·</span>
          <a href="https://www.linkedin.com/in/ayushmaan-singh-73b710301" target="_blank" rel="noreferrer" className="underline decoration-[#3165ad]">
            LinkedIn
          </a>
        </div>

        <div className="my-6 border-t-2 border-dashed border-[#0d1026]/20" />

        <h4 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0d1026]/65">
          Experience (Template)
        </h4>
        <div className="mt-4 space-y-5">
          {r.experience.map((exp) => (
            <div key={exp.role}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h5 className="font-display text-lg font-bold">{exp.role}</h5>
                <span className="font-mono text-xs font-semibold text-[#b83752]">
                  {exp.period}
                </span>
              </div>
              <p className="text-sm font-semibold text-[#3165ad]">{exp.org}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#2d3354]">
                {exp.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="my-6 border-t-2 border-dashed border-[#0d1026]/20" />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0d1026]/65">
              Toolkit
            </h4>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {r.skills.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-[#0d1026] px-3 py-1 font-mono text-[11px] font-semibold text-[#f7f3e8]"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0d1026]/65">
              Off the Clock
            </h4>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {r.favoriteCars.map((car) => (
                <span
                  key={car}
                  className="rounded-full border-2 border-[#0d1026] bg-[#ffc93c] px-3 py-1 font-mono text-[11px] font-bold text-[#0d1026]"
                >
                  {car}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
