import { type ReactNode } from 'react'
import { motion, AnimatePresence, useTransform, type MotionValue } from 'framer-motion'

/**
 * #1 Full-Screen Tachometer Redline Smash-Cut (entering Gearbox / Stop 03).
 * Needle whips 0 -> 8,500 RPM, flashes amber-crimson at redline, and zooms out cleanly.
 */
export function TachRedlineSmashOverlay({ burstKey }: { burstKey: number }) {
  return (
    <AnimatePresence>
      {burstKey > 0 && (
        <motion.div
          key={burstKey}
          initial={{ opacity: 0, scale: 0.72 }}
          animate={{ opacity: [0, 0.96, 0.92, 0], scale: [0.72, 1.0, 1.08, 1.42] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.76, times: [0, 0.16, 0.62, 1], ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="relative h-72 w-72 rounded-full border border-[#eef0f5]/18 bg-[#0b0d14]/45 backdrop-blur-sm">
            <svg viewBox="0 0 240 240" className="h-full w-full">
              {/* Outer dial arc */}
              <path
                d="M 42 178 A 96 96 0 1 1 198 178"
                fill="none"
                stroke="rgba(238,240,245,0.16)"
                strokeWidth="8"
                strokeLinecap="round"
              />
              {/* Redline zone */}
              <path
                d="M 183 68 A 96 96 0 0 1 198 178"
                fill="none"
                stroke="#e63946"
                strokeWidth="8"
                strokeLinecap="round"
              />
              {/* Animated amber sweep fill */}
              <motion.path
                d="M 42 178 A 96 96 0 1 1 198 178"
                fill="none"
                stroke="#e8b84b"
                strokeWidth="8"
                strokeLinecap="round"
                initial={{ pathLength: 0.04 }}
                animate={{ pathLength: [0.04, 0.94, 0.76] }}
                transition={{ duration: 0.62, times: [0, 0.55, 1], ease: [0.16, 1, 0.3, 1] }}
              />
              {/* Needle */}
              <motion.g
                style={{ originX: '120px', originY: '120px' }}
                initial={{ rotate: -130 }}
                animate={{ rotate: [-130, 128, 86] }}
                transition={{ duration: 0.62, times: [0, 0.55, 1], ease: [0.16, 1, 0.3, 1] }}
              >
                <line
                  x1="120"
                  y1="120"
                  x2="120"
                  y2="34"
                  stroke="#eef0f5"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle cx="120" cy="120" r="8" fill="#e8b84b" stroke="#0b0d14" strokeWidth="2.5" />
              </motion.g>
              <text
                x="120"
                y="174"
                textAnchor="middle"
                fill="#eef0f5"
                fontFamily="JetBrains Mono, monospace"
                fontSize="24"
                fontWeight="500"
              >
                8.5K
              </text>
              <text
                x="120"
                y="192"
                textAnchor="middle"
                fill="#e8b84b"
                fontFamily="JetBrains Mono, monospace"
                fontSize="10"
                letterSpacing="3"
              >
                SHIFT
              </text>
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/**
 * #2 Camera-Flash & Film-Burn Whip-Pan (entering WX150 / Stop 05).
 * Brief Sony CCD strobe + warm amber corner burn + thin horizontal RGB split line.
 */
export function CameraFlashBurnOverlay({ burstKey }: { burstKey: number }) {
  return (
    <AnimatePresence>
      {burstKey > 0 && (
        <motion.div
          key={burstKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.85, 0.35, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.56, times: [0, 0.08, 0.34, 1], ease: 'easeOut' }}
          className="pointer-events-none fixed inset-0 z-40"
          aria-hidden="true"
        >
          {/* Crisp strobe flash */}
          <div className="absolute inset-0 bg-[#f6f1e4]/70" />
          {/* Warm CCD film-burn edge sweep */}
          <motion.div
            initial={{ x: '-30%', opacity: 0.9 }}
            animate={{ x: '25%', opacity: 0 }}
            transition={{ duration: 0.54, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 65% 80% at 22% 50%, rgba(232,184,75,0.58) 0%, rgba(230,90,40,0.22) 38%, transparent 72%)',
            }}
          />
          {/* Subtle RGB shutter-tear line */}
          <div className="absolute inset-x-0 top-1/2 flex h-1 -translate-y-1/2 flex-col opacity-70">
            <div className="h-px w-full bg-[#ff3b5c]/80" />
            <div className="h-px w-full bg-[#38bdf8]/80" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/**
 * #3 Radial Warp Speed-Lines (Hero -> About punch-through)
 * + #5 Directional Motion-Blur Whip Streaks across transitions.
 */
export function WarpSpeedLinesOverlay({
  progress,
  whipKey,
  whipDir,
}: {
  progress: MotionValue<number>
  whipKey: number
  whipDir: 1 | -1
}) {
  const warpOpacity = useTransform(progress, [0, 0.025, 0.075, 0.115], [0, 0.85, 0.45, 0])
  const warpScale = useTransform(progress, [0, 0.11], [0.75, 1.55])

  return (
    <>
      {/* Radial anime/JDM speed-lines as Hero warps past camera */}
      <motion.div
        style={{ opacity: warpOpacity, scale: warpScale }}
        className="pointer-events-none fixed inset-0 z-30 will-change-transform"
        aria-hidden="true"
      >
        <div
          className="h-full w-full"
          style={{
            background:
              'repeating-conic-gradient(from 0deg at 50% 50%, transparent 0deg 6deg, rgba(238,240,245,0.16) 6deg 6.9deg, transparent 6.9deg 14deg, rgba(232,184,75,0.18) 14deg 14.8deg)',
            maskImage: 'radial-gradient(circle at 50% 50%, transparent 24%, black 72%)',
            WebkitMaskImage: 'radial-gradient(circle at 50% 50%, transparent 24%, black 72%)',
          }}
        />
      </motion.div>

      {/* Directional horizontal whip-streak overlay fired on every stop shift */}
      <AnimatePresence>
        {whipKey > 0 && (
          <motion.div
            key={whipKey}
            initial={{ x: whipDir === 1 ? '45%' : '-45%', opacity: 0.7 }}
            animate={{ x: whipDir === 1 ? '-120%' : '120%', opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between py-24"
            aria-hidden="true"
          >
            {[0.18, 0.36, 0.55, 0.24, 0.42].map((w, i) => (
              <div
                key={i}
                className="h-px"
                style={{
                  width: `${w * 100}%`,
                  marginLeft: `${(i * 17) % 45}%`,
                  background:
                    i % 2 === 0
                      ? 'linear-gradient(90deg, transparent, rgba(232,184,75,0.55), transparent)'
                      : 'linear-gradient(90deg, transparent, rgba(238,240,245,0.38), transparent)',
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/**
 * #4 Kinetic Odometer / Split-Flap Headline Reveal.
 * Rolls cleanly up out of a masked slot whenever its chapter stop activates.
 */
export function OdometerHeading({
  active,
  className = '',
  children,
}: {
  active: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div className="overflow-hidden [perspective:900px]">
      <motion.div
        initial={false}
        animate={
          active
            ? { y: '0%', rotateX: 0, opacity: 1 }
            : { y: '18%', rotateX: 16, opacity: 0.68 }
        }
        transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  )
}
