import { useState, useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import Lenis from 'lenis'
import { PORTFOLIO, type ProjectItem } from './data/portfolio'
import { synthRadio, type AudioSnapshot } from './utils/synthRadio'
import { ScrollProgressBar } from './components/ScrollProgressBar'
import { HorizontalReel } from './components/HorizontalReel'
import { HeroScene } from './components/HeroScene'
import { StorySection } from './components/StorySection'
import { JourneySection } from './components/JourneySection'
import { WorkSection } from './components/WorkSection'
import { ServicesSection } from './components/ServicesSection'
import { ToolkitGiftSection } from './components/ToolkitGiftSection'
import { ProcessSection } from './components/ProcessSection'
import { CorkboardSection } from './components/CorkboardSection'
import { ContactSection } from './components/ContactSection'
import { FloatingDock } from './components/FloatingDock'
import { ProjectModal, AskDrawer, ResumeModal } from './components/Overlays'
import { SonyWx150Viewer } from './components/SonyWx150Viewer'
import { CameraCaptureModal } from './components/CameraCaptureModal'
import { SpotifyMiniPlayer } from './components/SpotifyMiniPlayer'

export default function App() {
  const [isNight, setIsNight] = useState(true)
  const [audio, setAudio] = useState<AudioSnapshot>(() => synthRadio.getState())
  const [activeSection, setActiveSection] = useState('')
  const [showServiceCta, setShowServiceCta] = useState(false)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [askOpen, setAskOpen] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)

  useEffect(() => synthRadio.subscribe(setAudio), [])

  // Enable Lenis smooth scrolling ONLY on mobile/tablet (<1024px).
  // Desktop (1024px+) uses strict discrete 1-scroll = 1-stop stepping in HorizontalReel.
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches
    if (prefersReduced || isDesktop) return

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    let rafId = 0
    function raf(time: number) {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  // Track active section for mobile bottom dock
  useEffect(() => {
    const ids = ['top', 'story', 'journey', 'work', 'experience', 'contact']
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id
            if (id === 'top' || id === 'story') setActiveSection('')
            if (id === 'journey' || id === 'work' || id === 'contact') setActiveSection(id)
            if (id === 'experience') {
              setActiveSection('work')
              setShowServiceCta(true)
            } else {
              setShowServiceCta(false)
            }
          }
        })
      },
      { threshold: 0.2 },
    )

    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    return () => synthRadio.stop()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null)
        setAskOpen(false)
        setResumeOpen(false)
        setCameraOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const handleToggleAllAudio = async () => {
    await synthRadio.toggle()
  }

  const handleToggleMusicOnly = async () => {
    await synthRadio.setMusicEnabled(!audio.musicOn)
  }

  const handleToggleSfxOnly = () => {
    synthRadio.setSfxEnabled(!audio.sfxOn)
  }

  const handleLoadTrack = async (file: File) => {
    await synthRadio.loadLocalTrack(file)
  }

  const handleToggleStartAtVerse = () => {
    synthRadio.toggleStartAtVerse()
  }

  const anyModalOpen = Boolean(selectedProject || askOpen || resumeOpen || cameraOpen)
  const audioActive = audio.musicOn || audio.sfxOn

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0b0d14] text-[#eef0f5]">
        {/* Mobile top progress indicator */}
        <div className="lg:hidden">
          <ScrollProgressBar />
        </div>

        {/* DESKTOP (1024px+): Discrete 1-scroll-per-stop horizontal reel + real car SFX + 3D WX150 */}
        <HorizontalReel
          isNight={isNight}
          onToggleTheme={() => setIsNight((v) => !v)}
          musicOn={audio.musicOn}
          sfxOn={audio.sfxOn}
          trackName={audio.trackName}
          startAtVerse={audio.startAtVerse}
          onToggleAllAudio={handleToggleAllAudio}
          onToggleMusicOnly={handleToggleMusicOnly}
          onToggleSfxOnly={handleToggleSfxOnly}
          onToggleStartAtVerse={handleToggleStartAtVerse}
          onLoadTrack={handleLoadTrack}
          modalOpen={anyModalOpen}
          onOpenAsk={() => setAskOpen(true)}
          onOpenResume={() => setResumeOpen(true)}
          onOpenCamera={() => setCameraOpen(true)}
          onSelectProject={setSelectedProject}
        />

        {/* MOBILE / TABLET PORTRAIT (<1024px): Clean Vertical Scroll Fallback + Touch 3D WX150 */}
        <main className="lg:hidden">
          <HeroScene
            isNight={isNight}
            onToggleTheme={() => setIsNight((v) => !v)}
            musicPlaying={audioActive}
            onToggleMusic={handleToggleAllAudio}
            onOpenResume={() => setResumeOpen(true)}
            avatarUrl="/images/avatar.jpg"
            mobileNightUrl="/images/hero-night-mobile-pixel.jpg"
          />
          <StorySection />
          <JourneySection isNight={isNight} />
          <WorkSection onSelectProject={setSelectedProject} />
          <ServicesSection />
          <ToolkitGiftSection />
          <ProcessSection />
          <section className="px-5 py-16">
            <div className="mx-auto max-w-md text-center">
              <p className="font-mono text-xs text-[#7a8296]">
                05 · Interactive 3D
              </p>
              <h2 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-[#eef0f5]">
                Sony DSC-WX150
              </h2>
              <div className="mt-4">
                <SonyWx150Viewer isNight={isNight} onOpenCamera={() => setCameraOpen(true)} />
              </div>
            </div>
          </section>
          <CorkboardSection />
          <ContactSection onOpenResume={() => setResumeOpen(true)} />
        </main>

        <div className="lg:hidden">
          <FloatingDock
            activeSection={activeSection}
            onOpenAsk={() => setAskOpen(true)}
            onOpenResume={() => setResumeOpen(true)}
            showServiceCta={showServiceCta}
            serviceCtaLabel={PORTFOLIO.services.barLabel}
            serviceCtaButton={PORTFOLIO.services.barCta}
          />
        </div>

        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
        <AskDrawer open={askOpen} onClose={() => setAskOpen(false)} />
        <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
        <CameraCaptureModal open={cameraOpen} onClose={() => setCameraOpen(false)} />
        <SpotifyMiniPlayer muted={!audio.musicOn} />
      </div>
    </MotionConfig>
  )
}
