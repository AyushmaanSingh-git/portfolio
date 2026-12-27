import { useState, useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import Lenis from 'lenis'
import { PORTFOLIO, type ProjectItem } from './data/portfolio'
import { synthRadio } from './utils/synthRadio'
import { ScrollProgressBar } from './components/ScrollProgressBar'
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

export default function App() {
  const [isNight, setIsNight] = useState(true)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [showServiceCta, setShowServiceCta] = useState(false)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [askOpen, setAskOpen] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)

  // Buttery inertia smooth scrolling across trackpad, mouse wheel & touch (Lenis)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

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

  // Track active section for bottom dock
  useEffect(() => {
    const ids = ['top', 'story', 'journey', 'work', 'experience', 'toolkit', 'process', 'off-clock', 'contact']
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
        <ScrollProgressBar />

        <main>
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
          <CorkboardSection />
          <ContactSection onOpenResume={() => setResumeOpen(true)} />
        </main>

        <MascotCompanion onOpenAsk={() => setAskOpen(true)} />

        <FloatingDock
          activeSection={activeSection}
          onOpenAsk={() => setAskOpen(true)}
          onOpenResume={() => setResumeOpen(true)}
          showServiceCta={showServiceCta}
          serviceCtaLabel={PORTFOLIO.services.barLabel}
          serviceCtaButton={PORTFOLIO.services.barCta}
        />

        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
        <AskDrawer open={askOpen} onClose={() => setAskOpen(false)} />
        <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
      </div>
    </MotionConfig>
  )
}
