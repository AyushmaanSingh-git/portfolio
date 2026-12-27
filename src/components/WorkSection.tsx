import { useState, useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { Layers, ArrowUpRight, Sparkles } from 'lucide-react'
import { PORTFOLIO, type ProjectItem } from '../data/portfolio'

function CrateCard({
  project,
  offset,
  fanSpread,
  onSelect,
}: {
  project: ProjectItem
  offset: number
  fanSpread: MotionValue<number>
  onSelect: (p: ProjectItem) => void
}) {
  const y = useTransform(fanSpread, [0, 1], [65, -24 + Math.abs(offset) * 14])
  const rotate = useTransform(fanSpread, [0, 1], [0, offset * 5])

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(project)}
      style={{ y, rotate }}
      whileHover={{ y: -56, scale: 1.08, zIndex: 30 }}
      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
      className="group relative h-[150px] w-[124px] cursor-pointer overflow-hidden rounded-xl border-2 border-[#f7f3e8] bg-[#141938] text-left shadow-[0_14px_28px_rgba(0,0,0,0.5)]"
    >
      <div className="h-[84px] w-full overflow-hidden border-b border-white/15">
        <ProjectArtBanner project={project} />
      </div>
      <div className="p-2.5">
        <p className="font-mono text-[8.5px] font-bold text-[#ffc93c]">{project.code}</p>
        <p className="mt-0.5 truncate text-[11px] font-bold text-[#f7f3e8]">
          {project.title.replace(/[\[\]]/g, '')}
        </p>
      </div>
    </motion.button>
  )
}

interface WorkSectionProps {
  onSelectProject: (project: ProjectItem) => void
}

function ProjectArtBanner({ project }: { project: ProjectItem }) {
  switch (project.theme) {
    case 'wangan':
      return (
        <svg viewBox="0 0 360 150" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="slot-bg-1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#13204a" />
              <stop offset="100%" stopColor="#1d3566" />
            </linearGradient>
          </defs>
          <rect width="360" height="150" fill="url(#slot-bg-1)" />
          <rect x="24" y="24" width="312" height="102" rx="12" fill="none" stroke="#f7f3e8" strokeOpacity="0.24" strokeDasharray="6 6" />
          <rect x="44" y="46" width="120" height="12" rx="6" fill="#ffc93c" opacity="0.85" />
          <rect x="44" y="68" width="210" height="8" rx="4" fill="#f7f3e8" opacity="0.25" />
          <rect x="44" y="84" width="160" height="8" rx="4" fill="#f7f3e8" opacity="0.16" />
          <text x="44" y="112" fill="#8fb7ff" fontFamily="monospace" fontSize="10" opacity="0.85">
            [APP SCREENSHOT SLOT]
          </text>
        </svg>
      )
    case 'telemetry':
      return (
        <svg viewBox="0 0 360 150" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="360" height="150" fill="#1a1430" />
          <rect x="24" y="24" width="312" height="102" rx="12" fill="#0d1026" stroke="#f7f3e8" strokeOpacity="0.22" strokeDasharray="6 6" />
          <circle cx="44" cy="42" r="4" fill="#ff5c7c" />
          <circle cx="58" cy="42" r="4" fill="#ffc93c" />
          <circle cx="72" cy="42" r="4" fill="#1ea68f" />
          <rect x="44" y="62" width="180" height="8" rx="4" fill="#1ea68f" opacity="0.65" />
          <rect x="44" y="78" width="130" height="8" rx="4" fill="#f7f3e8" opacity="0.25" />
          <text x="44" y="110" fill="#ffc93c" fontFamily="monospace" fontSize="10" opacity="0.85">
            $ [CLI / SYSTEMS SLOT]
          </text>
        </svg>
      )
    case 'garage':
      return (
        <svg viewBox="0 0 360 150" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="360" height="150" fill="#231f4d" />
          <rect x="24" y="24" width="132" height="102" rx="12" fill="#f7f3e8" fillOpacity="0.08" stroke="#f7f3e8" strokeOpacity="0.25" strokeDasharray="6 6" />
          <rect x="172" y="24" width="164" height="58" rx="12" fill="#f7f3e8" fillOpacity="0.06" stroke="#f7f3e8" strokeOpacity="0.2" strokeDasharray="6 6" />
          <rect x="172" y="92" width="164" height="34" rx="10" fill="#6157c4" opacity="0.7" />
          <text x="254" y="113" textAnchor="middle" fill="#f7f3e8" fontFamily="monospace" fontSize="10" fontWeight="bold">
            [PREVIEW SLOT]
          </text>
        </svg>
      )
    case 'spec':
      return (
        <svg viewBox="0 0 360 150" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="360" height="150" fill="#1c223f" />
          <rect x="24" y="24" width="312" height="102" rx="12" fill="none" stroke="#e99824" strokeOpacity="0.35" strokeDasharray="6 6" />
          <circle cx="90" cy="75" r="24" fill="none" stroke="#ffc93c" strokeWidth="3" strokeDasharray="6 4" />
          <rect x="134" y="58" width="150" height="10" rx="5" fill="#f7f3e8" opacity="0.28" />
          <rect x="134" y="78" width="110" height="8" rx="4" fill="#f7f3e8" opacity="0.16" />
          <text x="134" y="108" fill="#ffc93c" fontFamily="monospace" fontSize="10" opacity="0.85">
            [EXPERIMENT SLOT]
          </text>
        </svg>
      )
    case 'touge':
      return (
        <svg viewBox="0 0 360 150" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="360" height="150" fill="#112b38" />
          <rect x="24" y="24" width="312" height="102" rx="12" fill="none" stroke="#bce8e0" strokeOpacity="0.28" strokeDasharray="6 6" />
          {[56, 76, 96].map((y, idx) => (
            <rect key={y} x="46" y={y} width={220 - idx * 45} height="8" rx="4" fill={idx === 0 ? '#1ea68f' : '#f7f3e8'} opacity={idx === 0 ? 0.75 : 0.2} />
          ))}
          <text x="46" y="45" fill="#bce8e0" fontFamily="monospace" fontSize="10" opacity="0.85">
            [REPO / NOTES SLOT]
          </text>
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 360 150" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="360" height="150" fill="#211430" />
          <rect x="24" y="24" width="312" height="102" rx="12" fill="none" stroke="#d94865" strokeOpacity="0.35" strokeDasharray="6 6" />
          <line x1="24" y1="24" x2="336" y2="126" stroke="#f7f3e8" strokeOpacity="0.06" />
          <line x1="336" y1="24" x2="24" y2="126" stroke="#f7f3e8" strokeOpacity="0.06" />
          <text x="180" y="79" textAnchor="middle" fill="#f7f3e8" fontFamily="monospace" fontSize="11" opacity="0.72">
            [NEXT PROJECT SLOT]
          </text>
        </svg>
      )
  }
}

export function WorkSection({ onSelectProject }: WorkSectionProps) {
  const [filter, setFilter] = useState<(typeof PORTFOLIO.work.categories)[number]>('All')
  const crateRef = useRef<HTMLDivElement | null>(null)

  const { scrollYProgress } = useScroll({
    target: crateRef,
    offset: ['start 85%', 'center 52%'],
  })

  // 3D Crate lid unfolds backward as you scroll into view (inspired by 00:43–00:46!)
  const lidRotateX = useTransform(scrollYProgress, [0, 0.55], [0, -108])
  const fanSpread = useTransform(scrollYProgress, [0.25, 0.9], [0, 1])

  const visibleProjects =
    filter === 'All'
      ? PORTFOLIO.work.projects
      : PORTFOLIO.work.projects.filter((p) => p.category === filter)

  return (
    <section
      id="work"
      className="grain-overlay relative overflow-hidden bg-[#0d1026] px-5 py-20 sm:px-8 sm:py-28"
    >
      <svg
        viewBox="0 0 80 40"
        className="pointer-events-none absolute right-6 top-28 hidden h-10 w-20 text-[#e99824] md:block lg:right-20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M6 26 C18 4, 28 36, 40 16 C52 -2, 62 36, 74 14"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>

      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b8bfd6]">
            <Layers className="h-3.5 w-3.5 text-[#e99824]" />
            <span>{PORTFOLIO.work.eyebrow}</span>
          </div>
          <h2 className="mt-4 font-display text-[clamp(2.1rem,5vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f7f3e8]">
            {PORTFOLIO.work.titlePrefix}{' '}
            <span className="hl-yellow">{PORTFOLIO.work.titleHighlight}</span>
          </h2>
          <p className="mt-4 inline-flex items-center gap-2 text-[15px] leading-relaxed text-[#b8bfd6] sm:text-[17px]">
            <Sparkles className="hidden h-4 w-4 shrink-0 text-[#867df0] sm:inline" />
            <span>{PORTFOLIO.work.subtitle}</span>
          </p>
        </div>

        {/* 3D Isometric Archive Crate unpacking fanned preview cards on scroll */}
        <div ref={crateRef} className="mx-auto mt-10 hidden max-w-3xl pt-16 [perspective:1200px] md:block">
          <div className="relative h-[220px] w-full">
            {/* Back Crate Wall */}
            <div className="absolute inset-x-6 bottom-0 top-10 rounded-t-md border-2 border-[#f7f3e8]/15 bg-[#2a2330]" />

            {/* Fanned Project Cards rising cleanly out of the box */}
            <div className="absolute inset-x-10 bottom-8 z-10 flex items-end justify-center gap-3">
              {PORTFOLIO.work.projects.slice(0, 5).map((project, idx) => (
                <CrateCard
                  key={project.id}
                  project={project}
                  offset={idx - 2}
                  fanSpread={fanSpread}
                  onSelect={onSelectProject}
                />
              ))}
            </div>

            {/* Front Cardboard Crate Lip */}
            <div className="absolute inset-x-6 bottom-0 z-20 flex h-[92px] items-end justify-between rounded-b-lg border-2 border-[#f7f3e8]/25 bg-gradient-to-b from-[#4b3e45] to-[#342a33] px-6 pb-4 shadow-[0_24px_45px_rgba(0,0,0,0.55)]">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#e8c6a8]/75">
                ↑ this side up
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#e8c6a8]/50">
                06 template slots
              </span>
            </div>

            {/* Hinged 3D Crate Lid swinging open on scroll */}
            <motion.div
              style={{
                rotateX: lidRotateX,
                transformOrigin: 'top center',
              }}
              className="pointer-events-none absolute inset-x-6 top-10 z-30 h-[56px] rounded-t-md border-2 border-[#f7f3e8]/25 bg-gradient-to-b from-[#635156] to-[#4b3e45] shadow-lg"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
          {PORTFOLIO.work.categories.map((cat) => {
            const active = filter === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`cursor-pointer rounded-full border-2 px-5 py-2 text-sm font-bold transition-all duration-200 ${
                  active
                    ? 'border-[#f7f3e8] bg-[#f7f3e8] text-[#0d1026] shadow-[0_4px_0_0_rgba(255,201,60,0.9)]'
                    : 'border-white/25 bg-[#141938] text-[#d5daeb] hover:border-[#f7f3e8]/60 hover:text-white'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* Full Staggered Card Grid */}
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project, idx) => (
            <motion.button
              key={project.id}
              type="button"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ type: 'spring', stiffness: 210, damping: 24, delay: (idx % 3) * 0.07 }}
              whileHover={{ y: -6, x: -2 }}
              onClick={() => onSelectProject(project)}
              className="card-offset group flex cursor-pointer flex-col overflow-hidden rounded-3xl bg-[#141938] text-left transition-shadow duration-200 hover:shadow-[8px_8px_0_0_#ffc93c]"
            >
              <div className="relative h-40 w-full overflow-hidden border-b-2 border-[#f7f3e8]/20">
                <ProjectArtBanner project={project} />
                <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-[#0d1026]/80 px-2.5 py-1 font-mono text-[10px] font-bold text-[#f7f3e8] backdrop-blur-sm">
                  {project.code}
                </span>
                <span
                  className="absolute right-3 top-3 rounded-full px-2.5 py-1 font-mono text-[10px] font-extrabold text-[#0d1026]"
                  style={{ backgroundColor: project.statusColor }}
                >
                  {project.status}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-xl font-bold tracking-tight text-[#f7f3e8] group-hover:text-[#ffc93c]">
                    {project.title}
                  </h3>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-[#f7f3e8] transition-colors group-hover:border-[#ffc93c] group-hover:bg-[#ffc93c] group-hover:text-[#0d1026]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-[#b8bfd6]">{project.tagline}</p>

                <div className="mt-auto pt-5">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#cfd4e6]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px] text-[#9aa3c2]">
                    <span>{project.category}</span>
                    <span className="font-bold text-[#f7f3e8]">{project.year}</span>
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  )
}
