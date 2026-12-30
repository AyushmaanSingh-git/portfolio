import { useRef } from 'react'
import { useScroll } from 'framer-motion'
import { ToolkitGiftStage } from './ToolkitGiftStage'

/**
 * Mobile / tablet portrait scroll-driven gift-box unwrap section.
 */
export function ToolkitGiftSection() {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  return (
    <section
      ref={trackRef}
      id="toolkit"
      className="relative h-[240vh] bg-[#0b0d14]"
    >
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden px-4 py-12 sm:px-8">
        <ToolkitGiftStage progress={scrollYProgress} compact />
      </div>
    </section>
  )
}
