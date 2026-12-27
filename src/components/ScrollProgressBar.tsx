import { motion, useScroll, useSpring } from 'framer-motion'

/** Hair-thin golden-to-crimson scroll progress gauge at the very top edge */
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
      className="no-print pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-[#3165ad] via-[#ffc93c] to-[#e04f6e]"
      aria-hidden="true"
    />
  )
}
