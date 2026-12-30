import { Disc3, ArrowUpRight } from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'

export function CorkboardSection() {
  const off = PORTFOLIO.offHours

  return (
    <section id="off-clock" className="bg-[#0b0d14] px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="font-mono text-xs text-[#7a8296]">Off the clock</p>
        <h2 className="mt-2 text-3xl font-medium tracking-[-0.025em] text-[#eef0f5]">
          Outside of coursework
        </h2>
        <p className="mt-2 text-sm text-[#a3a9b8]">
          Between Dehradun and Varanasi — compact cameras, playlists, cinema, and scale cars.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="ink-card rounded-xl p-5">
            <p className="font-mono text-xs text-[#7a8296]">Home and campus</p>
            <p className="mt-2 text-2xl font-medium tabular-nums text-[#eef0f5]">VNS ⇄ DDN</p>
            <p className="mt-1 text-xs text-[#7a8296]">Varanasi · Dehradun · Graphic Era</p>
          </div>

          <div className="ink-card rounded-xl p-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs text-[#7a8296]">On repeat</p>
              <Disc3 className="h-4 w-4 text-[#7a8296]" strokeWidth={1.5} />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#a3a9b8]">
              {off.music.join(' · ')}
            </p>
            <a
              href="https://open.spotify.com/user/omq8jo4qm276n3a16tf1s8ecf?si=ca8eeda23ccc4a31"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#e8b84b] hover:opacity-80"
            >
              <span>Open Spotify</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          </div>

          <div className="ink-card rounded-xl p-5">
            <p className="font-mono text-xs text-[#7a8296]">Cinema and games</p>
            <p className="mt-2 text-sm leading-relaxed text-[#a3a9b8]">
              {off.cinema.join(' · ')}
            </p>
            <p className="mt-2 text-xs text-[#7a8296]">{off.games.join(', ')}</p>
          </div>

          <div className="ink-card rounded-xl p-5">
            <p className="font-mono text-xs text-[#7a8296]">Cameras and routine</p>
            <p className="mt-2 text-sm leading-relaxed text-[#a3a9b8]">
              {off.cameras.slice(0, 2).join(' · ')} · {off.garage.join(' · ')}
            </p>
            <p className="mt-2 text-xs text-[#7a8296]">{off.routine}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
