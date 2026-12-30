import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { PORTFOLIO, type ProjectItem } from '../data/portfolio'

interface WorkSectionProps {
  onSelectProject: (project: ProjectItem) => void
}

export function WorkSection({ onSelectProject }: WorkSectionProps) {
  const [filter, setFilter] = useState<(typeof PORTFOLIO.work.categories)[number]>('All')

  const visibleProjects =
    filter === 'All'
      ? PORTFOLIO.work.projects
      : PORTFOLIO.work.projects.filter((p) => p.category === filter)

  return (
    <section id="work" className="bg-[#0b0d14] px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[#7a8296]">02 · {PORTFOLIO.work.eyebrow}</p>
            <h2 className="mt-2 text-3xl font-medium tracking-[-0.025em] text-[#eef0f5]">
              Works
            </h2>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[#eef0f5]/8 bg-[#11141c] p-1">
            {PORTFOLIO.work.categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  filter === cat
                    ? 'bg-[#1a1e28] text-[#eef0f5]'
                    : 'text-[#7a8296] hover:text-[#a3a9b8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-3 max-w-lg text-sm text-[#a3a9b8]">{PORTFOLIO.work.subtitle}</p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {visibleProjects.map((project, idx) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className="ink-card group flex cursor-pointer flex-col rounded-xl p-5 text-left transition-colors duration-150 hover:border-[#eef0f5]/20 hover:bg-[#1a1e28]"
            >
              <div className="flex items-center justify-between font-mono text-xs tabular-nums text-[#7a8296]">
                <span>{String(idx + 1).padStart(2, '0')} · {project.category}</span>
                <span>{project.year}</span>
              </div>

              <div className="mt-3 flex items-start justify-between gap-3">
                <h3 className="text-lg font-medium text-[#eef0f5] group-hover:text-[#e8b84b]">
                  {project.title}
                </h3>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#7a8296] group-hover:text-[#e8b84b]" strokeWidth={1.5} />
              </div>

              <p className="mt-2 text-sm leading-relaxed text-[#a3a9b8]">{project.tagline}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.stack.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[#eef0f5]/10 bg-[#0b0d14] px-2 py-0.5 font-mono text-xs text-[#7a8296]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
