import { motion, useScroll, useSpring } from 'framer-motion'

/** Thin amber scroll progress indicator at the top edge on mobile */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <motion.div
      style={{ scaleX }}
      className="no-print pointer-events-none fixed left-0 right-0 top-0 z-[60] h-0.5 origin-left bg-[#e8b84b]"
      aria-hidden="true"
    />
  )
}
