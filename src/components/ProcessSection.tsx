import { PORTFOLIO } from '../data/portfolio'

export function ProcessSection() {
  return (
    <section id="process" className="bg-[#0b0d14] px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="font-mono text-xs text-[#7a8296]">How I build</p>
        <h2 className="mt-2 text-3xl font-medium tracking-[-0.025em] text-[#eef0f5]">
          Process
        </h2>

        <div className="mt-8 divide-y divide-[#eef0f5]/8 border-t border-b border-[#eef0f5]/8">
          {PORTFOLIO.process.map((item) => (
            <div key={item.step} className="flex items-start gap-4 py-4">
              <span className="font-mono text-xs tabular-nums text-[#e8b84b] pt-0.5">
                {item.step}
              </span>
              <div>
                <h3 className="text-sm font-medium text-[#eef0f5]">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#a3a9b8]">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
