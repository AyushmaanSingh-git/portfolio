import { useState, useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import Lenis from 'lenis'
import { PORTFOLIO, type ProjectItem } from './data/portfolio'
import { synthRadio } from './utils/synthRadio'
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
import { MascotCompanion } from './components/MascotCompanion'
import { SonyWx150Viewer } from './components/SonyWx150Viewer'
import { CameraCaptureModal } from './components/CameraCaptureModal'

export default function App() {
  const [isNight, setIsNight] = useState(true)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [showServiceCta, setShowServiceCta] = useState(false)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [askOpen, setAskOpen] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)

  // Buttery inertia smooth scrolling (drives the desktop horizontal reel effortlessly!)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const lenis = new Lenis({
      duration: 1.1,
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

  const handleToggleMusic = async () => {
    const next = await synthRadio.toggle()
    setMusicPlaying(next)
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0d1026] text-[#f7f3e8]">
        {/* Mobile top progress indicator */}
        <div className="lg:hidden">
          <ScrollProgressBar />
        </div>

        {/* DESKTOP (1024px+): True Original Left -> Right Concept A Cinema Reel + 3D WX150 + Mini-Car Scrubber */}
        <HorizontalReel
          isNight={isNight}
          onToggleTheme={() => setIsNight((v) => !v)}
          musicPlaying={musicPlaying}
          onToggleMusic={handleToggleMusic}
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
            musicPlaying={musicPlaying}
            onToggleMusic={handleToggleMusic}
            onOpenResume={() => setResumeOpen(true)}
            avatarUrl="/images/avatar-pixel.jpg"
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
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff8aa3]">
                INTERACTIVE 3D · CCD
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#f7f3e8]">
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
          <MascotCompanion onOpenAsk={() => setAskOpen(true)} />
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
      </div>
    </MotionConfig>
  )
}
