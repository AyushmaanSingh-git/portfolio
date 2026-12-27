import { useState, useEffect, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Mail, Copy, Check, ArrowUp, Flag, Clock, ArrowUpRight, FileText, Code2, Camera, Briefcase } from 'lucide-react'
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

  // Keyboard shortcuts inspired by 01:18 in port ex.mov!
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
      // ignore clipboard errors on restricted contexts
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2200)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) return
    setSubmitted(true)
  }

  const tiles = [
    {
      label: 'Email',
      sub: copied ? 'Copied to clipboard!' : PORTFOLIO.brand.email,
      bg: '#d93f5d',
      ink: '#fff8f2',
      key: 'E',
      icon: copied ? Check : Mail,
      onClick: copyEmail,
    },
    {
      label: 'GitHub',
      sub: '@AyushmaanSingh-git',
      bg: '#5549d6',
      ink: '#fff8f2',
      key: 'G',
      icon: Code2,
      href: 'https://github.com/AyushmaanSingh-git',
    },
    {
      label: 'LinkedIn',
      sub: 'in/ayushmaan-singh',
      bg: '#1c9e6c',
      ink: '#fff8f2',
      key: 'L',
      icon: Briefcase,
      href: 'https://www.linkedin.com/in/ayushmaan-singh-73b710301',
    },
    {
      label: 'Instagram',
      sub: '@teen.spiritphase',
      bg: '#ffc93c',
      ink: '#0d1026',
      key: 'I',
      icon: Camera,
      href: 'https://www.instagram.com/teen.spiritphase/',
    },
  ]

  return (
    <section
      id="contact"
      className="grain-overlay relative bg-[#0d1026] px-5 pb-36 pt-20 sm:px-8 sm:pb-44 sm:pt-28"
    >
      <div className="mx-auto max-w-5xl text-center">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          className="font-display text-[clamp(2.5rem,6.8vw,4.8rem)] font-bold leading-[1.02] tracking-[-0.035em] text-[#f7f3e8]"
        >
          Let’s build something <span className="hl-yellow-pill">worth sharing.</span>
        </motion.h2>
        <p className="mx-auto mt-4 max-w-lg text-[15px] text-[#b8bfd6] sm:text-[17px]">
          Say hi, collaborate on a project, or press a shortcut key below.
        </p>

        {/* Keyboard Shortcut Hint Bar */}
        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-1.5 font-mono text-[10px] text-[#9aa3c2]">
          <span>psst, try pressing:</span>
          {['G', 'I', 'L', 'S', 'E', 'R'].map((k) => (
            <kbd
              key={k}
              className="rounded border border-white/20 bg-[#141938] px-1.5 py-0.5 font-bold text-[#ffc93c]"
            >
              {k}
            </kbd>
          ))}
        </div>

        {/* Vibrant Colored Bento App Tiles (inspired by 01:18 in port ex.mov!) */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tiles.map((tile, idx) => {
            const Icon = tile.icon
            const content = (
              <>
                <div className="flex w-full items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black/15">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-md bg-black/15 px-2 py-0.5 font-mono text-[10px] font-bold">
                    {tile.key}
                  </span>
                </div>
                <div className="mt-7 text-left">
                  <p className="flex items-center gap-1 font-display text-xl font-bold">
                    <span>{tile.label}</span>
                    {tile.href && <ArrowUpRight className="h-4 w-4 opacity-80" />}
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold opacity-85">{tile.sub}</p>
                </div>
              </>
            )

            return tile.href ? (
              <motion.a
                key={tile.label}
                href={tile.href}
                target="_blank"
                rel="noreferrer"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ type: 'spring', stiffness: 220, damping: 20, delay: idx * 0.06 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="flex flex-col justify-between rounded-3xl border-2 border-[#0d1026] p-5 shadow-[0_8px_0_0_rgba(0,0,0,0.45)]"
                style={{ backgroundColor: tile.bg, color: tile.ink }}
              >
                {content}
              </motion.a>
            ) : (
              <motion.button
                key={tile.label}
                type="button"
                onClick={tile.onClick}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ type: 'spring', stiffness: 220, damping: 20, delay: idx * 0.06 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="flex cursor-pointer flex-col justify-between rounded-3xl border-2 border-[#0d1026] p-5 shadow-[0_8px_0_0_rgba(0,0,0,0.45)]"
                style={{ backgroundColor: tile.bg, color: tile.ink }}
              >
                {content}
              </motion.button>
            )
          })}
        </div>

        {/* Toggleable Message Form + Quick Resume Button */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-white/25 bg-[#141938] px-5 py-2.5 text-sm font-bold text-[#f7f3e8] transition hover:border-[#ffc93c] hover:text-[#ffc93c]"
          >
            {copied ? <Check className="h-4 w-4 text-[#2fd3b6]" /> : <Copy className="h-4 w-4" />}
            <span>{showForm ? 'Hide message form' : 'Write a quick note'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#ffc93c] px-5 py-2.5 text-sm font-extrabold text-[#0d1026] transition hover:brightness-105"
          >
            <FileText className="h-4 w-4" />
            <span>Open Resume</span>
          </button>
        </div>

        {showForm && (
          <div className="card-offset mx-auto mt-6 max-w-xl rounded-3xl bg-[#141938] p-6 text-left">
            {submitted ? (
              <div className="flex flex-col items-center py-6 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ffc93c] text-[#0d1026]">
                  <Flag className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold text-[#f7f3e8]">
                  Message received!
                </h3>
                <p className="mt-2 text-sm text-[#b8bfd6]">
                  Thanks, <span className="font-bold text-[#f7f3e8]">{name}</span>. Wire this form
                  to Formspree, Resend, or an API route when you want live submissions.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    setName('')
                    setEmail('')
                    setMessage('')
                  }}
                  className="mt-4 cursor-pointer rounded-full border border-white/25 px-4 py-2 text-xs font-bold text-[#f7f3e8]"
                >
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border-2 border-white/15 bg-[#0d1026] px-4 py-3 text-sm text-[#f7f3e8] placeholder-[#6f789a] outline-none focus:border-[#ffc93c]"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl border-2 border-white/15 bg-[#0d1026] px-4 py-3 text-sm text-[#f7f3e8] placeholder-[#6f789a] outline-none focus:border-[#ffc93c]"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write a quick message…"
                  className="w-full resize-none rounded-xl border-2 border-white/15 bg-[#0d1026] px-4 py-3 text-sm text-[#f7f3e8] placeholder-[#6f789a] outline-none focus:border-[#ffc93c]"
                />
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-full border-2 border-[#0d1026] bg-[#ffc93c] py-3 text-sm font-extrabold text-[#0d1026] hover:brightness-105"
                >
                  Send message →
                </button>
              </form>
            )}
          </div>
        )}

        <footer className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#9aa3c2] sm:flex-row">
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
