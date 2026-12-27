import { useState, useEffect, type FormEvent } from 'react'
import { Mail, Copy, Check, ArrowUp, Flag, Clock, ArrowUpRight } from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'

export function ContactSection() {
  const [copied, setCopied] = useState(false)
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
        setTimeStr('Open late')
      }
    }
    updateClock()
    const id = window.setInterval(updateClock, 30000)
    return () => window.clearInterval(id)
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO.brand.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) return
    setSubmitted(true)
  }

  return (
    <section
      id="contact"
      className="grain-overlay relative bg-[#0d1026] px-5 pb-36 pt-20 sm:px-8 sm:pb-44 sm:pt-28"
    >
      <div className="mx-auto max-w-5xl">
        <div className="card-offset grid grid-cols-1 gap-8 rounded-[2.25rem] bg-[#141938] p-6 sm:p-10 lg:grid-cols-12">
          {/* Left Column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#ffc93c]">
                <Mail className="h-3.5 w-3.5" />
                <span>CONTACT</span>
              </div>
              <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#f7f3e8]">
                Say hi or drop a{' '}
                <span className="hl-yellow">message.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#b8bfd6] sm:text-[15px]">
                Reach out via email, Instagram, LinkedIn, or GitHub — or drop a quick note here.
              </p>

              {/* Copy email + mailto pills */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-white/25 bg-white/5 px-4 py-2.5 font-mono text-xs font-bold text-[#f7f3e8] transition hover:border-[#ffc93c] hover:text-[#ffc93c]"
                >
                  {copied ? <Check className="h-4 w-4 text-[#2fd3b6]" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? 'Email copied!' : PORTFOLIO.brand.email}</span>
                </button>
                <a
                  href={`mailto:${PORTFOLIO.brand.email}`}
                  className="inline-flex items-center gap-1 rounded-full bg-[#ffc93c] px-3.5 py-2.5 text-xs font-extrabold text-[#0d1026] transition hover:brightness-105"
                >
                  Mail ↗
                </a>
              </div>
            </div>

            <div className="mt-8 space-y-3 border-t border-white/10 pt-5">
              <div className="flex flex-wrap gap-2">
                {PORTFOLIO.socials.map((soc) => (
                  <a
                    key={soc.label}
                    href={soc.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0d1026]/60 px-3 py-1.5 text-xs font-semibold text-[#d5daeb] transition hover:border-[#ffc93c] hover:text-[#ffc93c]"
                  >
                    <span>{soc.label}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                ))}
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#9aa3c2]">
                <span className="h-2 w-2 rounded-full bg-[#2fd3b6]" />
                <span>{PORTFOLIO.brand.availability}</span>
              </div>
            </div>
          </div>

          {/* Right Column Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl border-2 border-[#1ea68f]/60 bg-[#0d1026]/70 p-6 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ffc93c] text-[#0d1026]">
                  <Flag className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold text-[#f7f3e8]">
                  Message received!
                </h3>
                <p className="mt-2 max-w-sm text-sm text-[#b8bfd6]">
                  Thanks, <span className="font-bold text-[#f7f3e8]">{name}</span>. Hook this form
                  to Formspree, Resend, or an API route whenever you want live submissions.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    setName('')
                    setEmail('')
                    setMessage('')
                  }}
                  className="mt-5 cursor-pointer rounded-full border border-white/25 px-4 py-2 text-xs font-bold text-[#f7f3e8] hover:border-[#ffc93c] hover:text-[#ffc93c]"
                >
                  Send another note
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#b8bfd6]">
                      Your Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl border-2 border-white/15 bg-[#0d1026] px-4 py-3 text-sm text-[#f7f3e8] placeholder-[#6f789a] outline-none transition focus:border-[#ffc93c]"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#b8bfd6]">
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full rounded-xl border-2 border-white/15 bg-[#0d1026] px-4 py-3 text-sm text-[#f7f3e8] placeholder-[#6f789a] outline-none transition focus:border-[#ffc93c]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="message" className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#b8bfd6]">
                    What are we building?
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write a quick message…"
                    className="w-full resize-none rounded-xl border-2 border-white/15 bg-[#0d1026] px-4 py-3 text-sm text-[#f7f3e8] placeholder-[#6f789a] outline-none transition focus:border-[#ffc93c]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0d1026] bg-[#ffc93c] py-3.5 text-sm font-extrabold text-[#0d1026] shadow-[0_4px_0_0_#0d1026] transition hover:-translate-y-0.5 hover:shadow-[0_6px_0_0_#0d1026]"
                >
                  Send message →
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Clean Footer */}
        <footer className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#9aa3c2] sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="font-display font-bold tracking-wide text-[#f7f3e8]">
              {PORTFOLIO.brand.name}
            </span>
            <span>·</span>
            <span>{PORTFOLIO.brand.location}</span>
          </div>
          <div className="flex items-center gap-4">
            {timeStr && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                <Clock className="h-3.5 w-3.5 text-[#1ea68f]" />
                {timeStr}
              </span>
            )}
            <a
              href="#top"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 font-semibold text-[#f7f3e8] transition hover:border-[#ffc93c] hover:text-[#ffc93c]"
            >
              Top <ArrowUp className="h-3 w-3" />
            </a>
          </div>
        </footer>
      </div>
    </section>
  )
}
