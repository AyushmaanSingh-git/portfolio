import { Sun, Moon, Volume2, VolumeX, ArrowUpRight } from 'lucide-react'
import { PORTFOLIO, VIDEO_ASSETS } from '../data/portfolio'
import { synthRadio } from '../utils/synthRadio'
import { DynamicSkyLayer } from './DynamicSkyLayer'
import { AyushmaanHero3D } from './AyushmaanHero3D'

interface HeroSceneProps {
  isNight: boolean
  onToggleTheme: () => void
  musicPlaying: boolean
  onToggleMusic: () => void
  onOpenResume: () => void
  avatarUrl: string
  mobileNightUrl: string
}

/**
 * Unslopped mobile/tablet hero matching desktop Ink + Amber direction.
 * Full-bleed pixel-art JDM backdrop, quiet top bar, left-aligned headline,
 * single primary + secondary action, and the stylized 3D bust card.
 */
export function HeroScene({
  isNight,
  onToggleTheme,
  musicPlaying,
  onToggleMusic,
  onOpenResume,
  avatarUrl,
  mobileNightUrl,
}: HeroSceneProps) {
  const scrollToWork = () => {
    synthRadio.playIgnition({ force: true })
    const el = document.querySelector('#work')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0b0d14] px-5 pb-28 pt-5"
    >
      {/* Background pixel-art touge scene */}
      <div className="pointer-events-none absolute inset-0">
        {VIDEO_ASSETS.heroNightMobile ? (
          <video
            src={VIDEO_ASSETS.heroNightMobile}
            poster={mobileNightUrl}
            autoPlay loop muted playsInline
            className={`absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-500 ${isNight ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : (
          <img
            src={mobileNightUrl}
            alt="Midnight pixel-art JDM touge scene"
            className={`pixelated absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-500 ${isNight ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
        <img
          src="/images/hero-day-pixel.jpg"
          alt="Golden-hour pixel-art Japanese coastal pass"
          className={`pixelated absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ${isNight ? 'opacity-0' : 'opacity-100'}`}
        />
        <DynamicSkyLayer isNight={isNight} variant="hero" />
        <div
          className={`absolute inset-0 ${
            isNight
              ? 'bg-gradient-to-b from-[#0b0d14]/88 via-[#0b0d14]/56 to-[#0b0d14]'
              : 'bg-gradient-to-b from-[#0b0d14]/76 via-[#0b0d14]/42 to-[#0b0d14]'
          }`}
        />
      </div>

      {/* Quiet top bar */}
      <header className="relative z-20 flex h-12 items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src={avatarUrl}
            alt="Ayushmaan Singh"
            className="h-8 w-8 rounded-full border border-[#eef0f5]/16 object-cover"
          />
          <span className="text-sm font-medium text-[#eef0f5]">{PORTFOLIO.brand.name}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMusic}
            className="ink-raised flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#a3a9b8]"
            aria-label={musicPlaying ? 'Mute audio' : 'Play audio'}
          >
            {musicPlaying
              ? <Volume2 className="h-4 w-4 text-[#e8b84b]" strokeWidth={1.5} />
              : <VolumeX className="h-4 w-4" strokeWidth={1.5} />}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="ink-raised flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#a3a9b8]"
            aria-label="Toggle day and night scene"
          >
            {isNight
              ? <Sun className="h-4 w-4" strokeWidth={1.5} />
              : <Moon className="h-4 w-4" strokeWidth={1.5} />}
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="relative z-10 mt-10 flex flex-1 flex-col items-start justify-center gap-8">
        <div className="space-y-4">
          <p className="font-mono text-xs text-[#a3a9b8]">Graphic Era · Aspiring AI specialist</p>
          <h1 className="text-[clamp(2.35rem,9vw,3.5rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#eef0f5]">
            Ayushmaan Singh
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-[#a3a9b8]">
            First-year CS student building native Mac apps, zero-dep web games, and whatever fixes my own setup.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={scrollToWork}
              className="inline-flex h-11 cursor-pointer items-center rounded-lg bg-[#e8b84b] px-5 text-sm font-medium text-[#0b0d14]"
            >
              View work
            </button>
            <button
              type="button"
              onClick={onOpenResume}
              className="ink-raised inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg px-4 text-sm font-medium text-[#eef0f5]"
            >
              <span>Resume</span>
              <ArrowUpRight className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="flex w-full justify-center">
          <AyushmaanHero3D isNight={isNight} compact />
        </div>
      </div>
    </section>
  )
}
