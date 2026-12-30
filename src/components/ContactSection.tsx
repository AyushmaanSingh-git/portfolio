import { useState, useEffect, type FormEvent } from 'react'
import {
  Mail,
  Copy,
  Check,
  ArrowUp,
  Clock,
  FileText,
  Code2,
  Camera,
  Briefcase,
  MessageSquare,
} from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'

interface ContactSectionProps {
  onOpenResume: () => void
}

export function ContactSection({ onOpenResume }: ContactSectionProps) {
  const [copied, setCopied] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [timeStr, setTimeStr] = useState('')

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: PORTFOLIO.brand.timezone,
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(new Date())
        setTimeStr(formatted)
      } catch {
        setTimeStr('Dehradun')
      }
    }
    updateClock()
    const id = window.setInterval(updateClock, 30000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === 'g') window.open('https://github.com/AyushmaanSingh-git', '_blank', 'noreferrer')
      if (k === 'i') window.open('https://www.instagram.com/teen.spiritphase/', '_blank', 'noreferrer')
      if (k === 'l') window.open('https://www.linkedin.com/in/ayushmaan-singh-73b710301', '_blank', 'noreferrer')
      if (k === 's') window.open('https://open.spotify.com/user/omq8jo4qm276n3a16tf1s8ecf?si=ca8eeda23ccc4a31', '_blank', 'noreferrer')
      if (k === 'e') window.location.href = `mailto:${PORTFOLIO.brand.email}`
      if (k === 'r') onOpenResume()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onOpenResume])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO.brand.email)
    } catch {
      // ignore restricted clipboard
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) return
    setSubmitted(true)
  }

  return (
    <section id="contact" className="bg-[#0b0d14] px-5 pb-32 pt-20 sm:px-8 sm:pb-40">
      <div className="mx-auto max-w-4xl">
        <p className="font-mono text-xs text-[#7a8296]">06 · Contact</p>
        <h2 className="mt-2 text-[clamp(2rem,6vw,3rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#eef0f5]">
          Get in touch
        </h2>
        <p className="mt-3 max-w-lg text-sm text-[#a3a9b8]">
          Reach out directly on any link below, or use a keyboard shortcut on desktop.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={copyEmail}
            className="ink-card flex cursor-pointer items-center justify-between rounded-xl p-4 text-left transition-colors duration-150 hover:border-[#eef0f5]/20 hover:bg-[#1a1e28]"
          >
            <div className="flex items-center gap-3 min-w-0">
              {copied
                ? <Check className="h-4 w-4 shrink-0 text-[#4cc38a]" strokeWidth={1.5} />
                : <Copy className="h-4 w-4 shrink-0 text-[#7a8296]" strokeWidth={1.5} />}
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#eef0f5]">{copied ? 'Email copied' : 'Email'}</p>
                <p className="truncate text-xs text-[#7a8296]">{PORTFOLIO.brand.email}</p>
              </div>
            </div>
            <span className="keycap shrink-0">E</span>
          </button>

          <a
            href="https://github.com/AyushmaanSingh-git"
            target="_blank" rel="noreferrer"
            className="ink-card flex items-center justify-between rounded-xl p-4 transition-colors duration-150 hover:border-[#eef0f5]/20 hover:bg-[#1a1e28]"
          >
            <div className="flex items-center gap-3">
              <Code2 className="h-4 w-4 shrink-0 text-[#7a8296]" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium text-[#eef0f5]">GitHub</p>
                <p className="text-xs text-[#7a8296]">AyushmaanSingh-git</p>
              </div>
            </div>
            <span className="keycap shrink-0">G</span>
          </a>

          <a
            href="https://www.linkedin.com/in/ayushmaan-singh-73b710301"
            target="_blank" rel="noreferrer"
            className="ink-card flex items-center justify-between rounded-xl p-4 transition-colors duration-150 hover:border-[#eef0f5]/20 hover:bg-[#1a1e28]"
          >
            <div className="flex items-center gap-3">
              <Briefcase className="h-4 w-4 shrink-0 text-[#7a8296]" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium text-[#eef0f5]">LinkedIn</p>
                <p className="text-xs text-[#7a8296]">in/ayushmaan-singh</p>
              </div>
            </div>
            <span className="keycap shrink-0">L</span>
          </a>

          <a
            href="https://www.instagram.com/teen.spiritphase/"
            target="_blank" rel="noreferrer"
            className="ink-card flex items-center justify-between rounded-xl p-4 transition-colors duration-150 hover:border-[#eef0f5]/20 hover:bg-[#1a1e28]"
          >
            <div className="flex items-center gap-3">
              <Camera className="h-4 w-4 shrink-0 text-[#7a8296]" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium text-[#eef0f5]">Instagram</p>
                <p className="text-xs text-[#7a8296]">@teen.spiritphase</p>
              </div>
            </div>
            <span className="keycap shrink-0">I</span>
          </a>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="ink-raised inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-medium text-[#eef0f5] transition-colors hover:border-[#eef0f5]/24"
          >
            <MessageSquare className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
            <span>{showForm ? 'Hide form' : 'Write a note'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#e8b84b] px-4 text-sm font-medium text-[#0b0d14] transition-opacity hover:opacity-90"
          >
            <FileText className="h-4 w-4" strokeWidth={1.5} />
            <span>Open resume</span>
          </button>
        </div>

        {showForm && (
          <div className="ink-card mt-6 max-w-xl rounded-xl p-6">
            {submitted ? (
              <div className="space-y-3 py-4">
                <h3 className="text-lg font-medium text-[#eef0f5]">Draft saved locally</h3>
                <p className="text-sm text-[#a3a9b8]">
                  Connect Formspree, Resend, or an API route to deliver messages from {name}. Until then, email{' '}
                  <a href={`mailto:${PORTFOLIO.brand.email}`} className="text-[#e8b84b] underline">
                    {PORTFOLIO.brand.email}
                  </a>{' '}
                  directly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    setName('')
                    setEmail('')
                    setMessage('')
                  }}
                  className="ink-raised h-9 cursor-pointer rounded-lg px-3.5 text-xs font-medium text-[#eef0f5]"
                >
                  Reset
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name"
                    className="w-full rounded-lg border border-[#eef0f5]/12 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-[#eef0f5] placeholder-[#7a8296] outline-none focus:border-[#e8b84b]"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className="w-full rounded-lg border border-[#eef0f5]/12 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-[#eef0f5] placeholder-[#7a8296] outline-none focus:border-[#e8b84b]"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Message"
                  className="w-full resize-none rounded-lg border border-[#eef0f5]/12 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-[#eef0f5] placeholder-[#7a8296] outline-none focus:border-[#e8b84b]"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#e8b84b] text-sm font-medium text-[#0b0d14] transition-opacity hover:opacity-90"
                >
                  <Mail className="h-4 w-4" strokeWidth={1.5} />
                  <span>Preview submission</span>
                </button>
              </form>
            )}
          </div>
        )}

        <footer className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#eef0f5]/8 pt-6 text-xs text-[#7a8296] sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#eef0f5]">{PORTFOLIO.brand.name}</span>
            <span>·</span>
            <span>{PORTFOLIO.brand.location}</span>
          </div>
          <div className="flex items-center gap-4">
            {timeStr && (
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                {timeStr}
              </span>
            )}
            <a
              href="#top"
              className="inline-flex items-center gap-1 text-[#a3a9b8] transition-colors hover:text-[#eef0f5]"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          </div>
        </footer>
      </div>
    </section>
  )
}
