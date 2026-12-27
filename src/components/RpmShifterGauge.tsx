import { motion } from 'framer-motion'

interface RpmShifterGaugeProps {
  /** Continuous gear float from 0.0 (1ST) to maxIndex (e.g. 6.0 for 7th/NOW) */
  gearFloat: number
  /** Active integer gear index (0..total-1) */
  gearIndex: number
  /** Labels for each gear slot (length 7) */
  gearLabels: string[]
  /** Optional compact variant for mobile */
  compact?: boolean
}

/**
 * Compute realistic engine RPM from continuous gear progress:
 * sweeps smoothly from ~2,100 RPM up to ~7,600 RPM inside each gear,
 * dips briefly on the upshift, and holds a crisp cruise idle in the final gear.
 */
export function computeRpmFromGearFloat(gearFloat: number, maxIndex: number): number {
  const clamped = Math.max(0, Math.min(maxIndex, gearFloat))
  if (clamped >= maxIndex - 0.02) return 4600
  const frac = clamped - Math.floor(clamped)
  // Smooth powerband climb then quick clutch drop before the next gear clicks in
  if (frac < 0.84) {
    const t = frac / 0.84
    return Math.round(2100 + Math.pow(t, 0.88) * 5550)
  }
  const shiftT = (frac - 0.84) / 0.16
  return Math.round(7650 - shiftT * 5250)
}

/** H-pattern gate coordinates (viewBox 0 0 100 84) for 7 slots (1-6 + OD/N) */
const GATE_COORDS: { x: number; y: number; code: string }[] = [
  { x: 16, y: 18, code: '1' },
  { x: 16, y: 66, code: '2' },
  { x: 42, y: 18, code: '3' },
  { x: 42, y: 66, code: '4' },
  { x: 68, y: 18, code: '5' },
  { x: 68, y: 66, code: '6' },
  { x: 88, y: 42, code: 'OD' },
]

export function RpmShifterGauge({
  gearFloat,
  gearIndex,
  gearLabels,
  compact = false,
}: RpmShifterGaugeProps) {
  const maxIndex = Math.max(1, gearLabels.length - 1)
  const rpm = computeRpmFromGearFloat(gearFloat, maxIndex)
  const redline = rpm >= 6800

  // Map 0..8500 RPM to -130deg .. +130deg
  const needleAngle = -130 + Math.min(1, rpm / 8500) * 260
  const activeGate = GATE_COORDS[Math.min(GATE_COORDS.length - 1, Math.max(0, gearIndex))]
  const activeLabel = gearLabels[gearIndex] ?? `G${gearIndex + 1}`

  const dialSize = compact ? 78 : 98

  return (
    <div
      className={`flex items-center gap-3.5 rounded-2xl border border-white/18 bg-[#0e132c]/88 shadow-xl backdrop-blur-md ${
        compact ? 'px-3 py-2' : 'px-4 py-2.5'
      }`}
    >
      {/* Analog Tachometer Dial */}
      <div className="relative flex shrink-0 items-center justify-center" style={{ width: dialSize, height: dialSize }}>
        <svg viewBox="0 0 120 120" className="h-full w-full">
          {/* Outer bezel */}
          <circle cx="60" cy="60" r="54" fill="#090c1d" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
          {/* Background arc */}
          <path
            d="M 22 92 A 48 48 0 1 1 98 92"
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Redline arc (6.8k–8.5k) */}
          <path
            d="M 96 27 A 48 48 0 0 1 98 92"
            fill="none"
            stroke={redline ? '#ff4d6d' : '#b83752'}
            strokeWidth="5.5"
            strokeLinecap="round"
          />

          {/* Major ticks 0..8 */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
            const deg = -130 + (n / 8.5) * 260
            const rad = ((deg - 90) * Math.PI) / 180
            const x1 = 60 + Math.cos(rad) * 40
            const y1 = 60 + Math.sin(rad) * 40
            const x2 = 60 + Math.cos(rad) * 48
            const y2 = 60 + Math.sin(rad) * 48
            const tx = 60 + Math.cos(rad) * 31
            const ty = 60 + Math.sin(rad) * 31 + 3
            return (
              <g key={n}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={n >= 7 ? '#ff5c7a' : '#dbe1f5'}
                  strokeWidth={n % 2 === 0 ? '2' : '1.2'}
                  strokeLinecap="round"
                />
                {!compact && (
                  <text
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    fill={n >= 7 ? '#ff7c95' : '#9aa3c2'}
                    fontSize="8.5"
                    fontFamily="'JetBrains Mono', monospace"
                    fontWeight="700"
                  >
                    {n}
                  </text>
                )}
              </g>
            )
          })}

          {/* Rotating tachometer needle */}
          <g style={{ transform: `rotate(${needleAngle}deg)`, transformOrigin: '60px 60px', transition: 'transform 90ms linear' }}>
            <line
              x1="60"
              y1="66"
              x2="60"
              y2="19"
              stroke={redline ? '#ff4d6d' : '#ffc93c'}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
          <circle cx="60" cy="60" r="6" fill="#181e3f" stroke={redline ? '#ff4d6d' : '#ffc93c'} strokeWidth="2" />

          {/* Digital RPM readout inside bottom of dial */}
          <text
            x="60"
            y="84"
            textAnchor="middle"
            fill={redline ? '#ff6b86' : '#f7f3e8'}
            fontSize="11.5"
            fontFamily="'JetBrains Mono', monospace"
            fontWeight="800"
          >
            {(rpm / 1000).toFixed(1)}k
          </text>
          <text
            x="60"
            y="95"
            textAnchor="middle"
            fill="#8e97b6"
            fontSize="6.5"
            fontFamily="'JetBrains Mono', monospace"
            letterSpacing="1"
          >
            RPM
          </text>
        </svg>
      </div>

      {/* Hairline divider */}
      <div className="h-14 w-px bg-white/15" />

      {/* H-Pattern Gear Shifter Gate */}
      <div className="flex flex-col items-start">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#9aa3c2]">
            GEARBOX
          </span>
          <span
            className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] font-black ${
              redline ? 'bg-[#ff4d6d] text-white' : 'bg-[#ffc93c] text-[#0d1026]'
            }`}
          >
            {activeLabel}
          </span>
        </div>

        <svg viewBox="0 0 100 84" className={compact ? 'mt-1 h-[48px] w-[60px]' : 'mt-1.5 h-[56px] w-[70px]'}>
          {/* Shift gate rails */}
          <path
            d="M 16 18 L 16 66 M 42 18 L 42 66 M 68 18 L 68 66 M 16 42 L 88 42"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Gate slot labels */}
          {GATE_COORDS.map((slot, i) => (
            <text
              key={slot.code}
              x={slot.x}
              y={slot.y < 30 ? 9 : slot.y > 55 ? 81 : 57}
              textAnchor="middle"
              fill={i === gearIndex ? '#ffc93c' : '#7b84a6'}
              fontSize="8.5"
              fontFamily="'JetBrains Mono', monospace"
              fontWeight="800"
            >
              {slot.code}
            </text>
          ))}

          {/* Animated physical shift knob */}
          <motion.circle
            animate={{ cx: activeGate.x, cy: activeGate.y }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            r="7.5"
            fill={redline ? '#ff4d6d' : '#ffc93c'}
            stroke="#0d1026"
            strokeWidth="2.5"
          />
        </svg>
      </div>
    </div>
  )
}
