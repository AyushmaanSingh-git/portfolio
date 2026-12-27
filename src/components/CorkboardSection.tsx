import { useRef } from 'react'
import { motion } from 'framer-motion'
import { Coffee, Disc3, ArrowUpRight } from 'lucide-react'
import { PORTFOLIO } from '../data/portfolio'

/** Interactive DRAGGABLE Corkboard inspired by 01:09–01:12 in port ex.mov! */
export function CorkboardSection() {
  const boardRef = useRef<HTMLDivElement | null>(null)
  const off = PORTFOLIO.offHours

  return (
    <section
      id="off-clock"
      className="relative overflow-hidden bg-[#0d1026] px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#b8bfd6]">
            <Coffee className="h-3.5 w-3.5 text-[#ffc93c]" />
            <span>OFF THE CLOCK</span>
          </div>
          <h2 className="mt-3 font-display text-[clamp(2rem,4.8vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#f7f3e8]">
            Calm hands, <span className="hl-crimson">busy head.</span>
          </h2>
          <p className="mt-3 text-[15px] text-[#b8bfd6] sm:text-[17px]">
            Between Dehradun and Varanasi — cameras, playlists, cinema, and cars on the side.
          </p>
        </div>

        {/* Draggable Corkboard Frame */}
        <div
          ref={boardRef}
          className="relative mt-10 min-h-[540px] w-full overflow-hidden rounded-[2rem] border-[6px] border-[#3d2c2e] bg-[#6e523f] p-6 shadow-[0_26px_65px_rgba(0,0,0,0.6)] sm:p-8"
          style={{
            backgroundImage:
              'radial-gradient(rgba(30,18,12,0.22) 1px, transparent 0), radial-gradient(rgba(255,224,184,0.08) 1px, transparent 0)',
            backgroundSize: '18px 18px',
            backgroundPosition: '0 0, 9px 9px',
          }}
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {/* Note 1: Main Intro Card */}
            <motion.div
              drag
              dragConstraints={boardRef}
              dragElastic={0.12}
              whileDrag={{ scale: 1.04, zIndex: 40, cursor: 'grabbing' }}
              className="relative cursor-grab rounded-2xl border-2 border-[#0d1026] bg-[#161c38] p-5 text-[#f7f3e8] shadow-[0_14px_26px_rgba(0,0,0,0.45)] -rotate-1"
            >
              <span className="absolute -top-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-[#0d1026] bg-[#e04f6e]" />
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#ffc93c]">
                OFF THE CLOCK
              </p>
              <h3 className="mt-2 font-display text-xl font-bold leading-snug">
                Hi, I’m Ayushmaan. Not the code version.
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-[#cfd4e6]">
                <li>• Shooting vintage CCDs ({off.cameras.slice(0, 2).join(' · ')})</li>
                <li>• {off.routine}</li>
                <li>• Scale models: {off.garage.join(' · ')}</li>
              </ul>
            </motion.div>

            {/* Note 2: Vintage Camera & Cinema */}
            <motion.div
              drag
              dragConstraints={boardRef}
              dragElastic={0.12}
              whileDrag={{ scale: 1.04, zIndex: 40, cursor: 'grabbing' }}
              className="relative cursor-grab rounded-xl border-2 border-[#0d1026] bg-[#f7e58b] p-5 text-[#1a1f36] shadow-[0_14px_26px_rgba(0,0,0,0.38)] rotate-2"
            >
              <span className="absolute -top-2.5 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-2 bg-white/55" />
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest opacity-65">
                CINEMA &amp; GAMES
              </p>
              <p className="mt-2 font-hand text-[24px] leading-[1.16]">
                {off.cinema.join(' · ')}
              </p>
              <p className="mt-3 border-t border-dashed border-[#1a1f36]/25 pt-2 text-xs font-semibold opacity-80">
                Playing: {off.games.join(', ')}
              </p>
            </motion.div>

            {/* Note 3: Pixel Avatar Polaroid */}
            <motion.div
              drag
              dragConstraints={boardRef}
              dragElastic={0.12}
              whileDrag={{ scale: 1.04, zIndex: 40, cursor: 'grabbing' }}
              className="relative cursor-grab rounded-md border-2 border-[#0d1026] bg-[#fcf9f2] p-3 pb-4 text-[#0d1026] shadow-[0_14px_26px_rgba(0,0,0,0.42)] rotate-1"
            >
              <span className="absolute -top-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-[#0d1026] bg-[#1ea68f]" />
              <img
                src="/images/avatar-pixel.jpg"
                alt="Ayushmaan pixel portrait holding CCD camera"
                className="pixelated aspect-[4/3] w-full rounded-sm object-cover"
              />
              <p className="mt-2 text-center font-hand text-[21px]">midnight CCD &amp; garage vibes</p>
            </motion.div>

            {/* Note 4: Boarding Pass (DDN <-> VNS) */}
            <motion.div
              drag
              dragConstraints={boardRef}
              dragElastic={0.12}
              whileDrag={{ scale: 1.04, zIndex: 40, cursor: 'grabbing' }}
              className="relative cursor-grab overflow-hidden rounded-2xl border-2 border-[#0d1026] bg-[#fcf9f2] text-[#0d1026] shadow-[0_14px_26px_rgba(0,0,0,0.42)] -rotate-1"
            >
              <div className="flex items-center justify-between bg-[#e04f6e] px-4 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white">
                <span>HOME ↔ CAMPUS</span>
                <span>BOARDING PASS</span>
              </div>
              <div className="flex items-center justify-between p-4">
                <div>
                  <p className="font-display text-3xl font-extrabold">VNS</p>
                  <p className="text-[11px] font-semibold text-[#5b627d]">Varanasi</p>
                </div>
                <span className="font-mono text-lg text-[#b83752]">⇄</span>
                <div className="text-right">
                  <p className="font-display text-3xl font-extrabold">DDN</p>
                  <p className="text-[11px] font-semibold text-[#5b627d]">Dehradun</p>
                </div>
              </div>
              <div className="border-t border-dashed border-[#0d1026]/20 px-4 py-2 font-mono text-[10px] font-bold text-[#5b627d]">
                GRAPHIC ERA · B.TECH CSE
              </div>
            </motion.div>

            {/* Note 5: On Repeat Spotify Card */}
            <motion.div
              drag
              dragConstraints={boardRef}
              dragElastic={0.12}
              whileDrag={{ scale: 1.04, zIndex: 40, cursor: 'grabbing' }}
              className="relative cursor-grab rounded-2xl border-2 border-[#0d1026] bg-[#fcf9f2] p-5 text-[#0d1026] shadow-[0_14px_26px_rgba(0,0,0,0.42)] rotate-1"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-display text-lg font-bold">On repeat</p>
                  <p className="font-mono text-[10px] text-[#5b627d]">alt · indie · rap</p>
                </div>
                <Disc3 className="h-8 w-8 animate-spin text-[#1ea68f]" style={{ animationDuration: '9s' }} />
              </div>
              <p className="mt-3 text-xs font-medium leading-relaxed text-[#2d3354]">
                {off.music.join(' · ')}
              </p>
              <a
                href="https://open.spotify.com/user/omq8jo4qm276n3a16tf1s8ecf?si=ca8eeda23ccc4a31"
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#15806d] hover:underline"
              >
                Open Spotify <ArrowUpRight className="h-3 w-3" />
              </a>
            </motion.div>

            {/* Note 6: Mini Blush Sticky */}
            <motion.div
              drag
              dragConstraints={boardRef}
              dragElastic={0.12}
              whileDrag={{ scale: 1.04, zIndex: 40, cursor: 'grabbing' }}
              className="relative flex cursor-grab flex-col justify-center rounded-xl border-2 border-[#0d1026] bg-[#f5b8bd] p-5 text-[#241826] shadow-[0_14px_26px_rgba(0,0,0,0.4)] -rotate-2"
            >
              <span className="absolute -top-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-[#0d1026] bg-[#ffc93c]" />
              <p className="font-hand text-[26px] leading-tight">
                first-year CSE, night-owl mode, zero fake vents.
              </p>
              <p className="mt-2 font-mono text-[10px] font-bold uppercase tracking-widest opacity-65">
                @AyushmaanSingh-git
              </p>
            </motion.div>
          </div>

          <p className="mt-8 text-center font-hand text-[22px] text-[#f7e8d6]/85">
            it’s my board, go ahead, move things around :)
          </p>
        </div>
      </div>
    </section>
  )
}
