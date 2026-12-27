import { useState, useEffect } from 'react'
import { PORTFOLIO, type ProjectItem } from './data/portfolio'
import { synthRadio } from './utils/synthRadio'
import { HeroScene } from './components/HeroScene'
import { StorySection } from './components/StorySection'
import { JourneySection } from './components/JourneySection'
import { WorkSection } from './components/WorkSection'
import { ServicesSection } from './components/ServicesSection'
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

  // Track active section & show floating pricing bar when scrolled near Services
  useEffect(() => {
    const ids = ['top', 'story', 'journey', 'work', 'experience', 'contact']
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id
            if (id === 'top' || id === 'story') {
              setActiveSection('')
            }
            if (id === 'journey' || id === 'work' || id === 'contact') {
              setActiveSection(id)
            }
            if (id === 'experience') {
              setActiveSection('work')
              setShowServiceCta(true)
            } else if (id !== 'experience') {
              setShowServiceCta(false)
            }
          }
        })
      },
      { threshold: 0.3 },
    )

    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  // Stop Web Audio synth on unmount
  useEffect(() => {
    return () => synthRadio.stop()
  }, [])

  // Close overlays with Escape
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
    <div className="min-h-screen bg-[#0d1026] text-[#f7f3e8]">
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
        <ContactSection />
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
  )
}
