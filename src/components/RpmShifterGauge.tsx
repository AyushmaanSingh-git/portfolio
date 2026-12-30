import { motion } from 'framer-motion'

interface RpmShifterGaugeProps {
  gearFloat: number
  gearIndex: number
  gearLabels: string[]
  compact?: boolean
}

export function computeRpmFromGearFloat(gearFloat: number, maxIndex: number): number {
  const clamped = Math.max(0, Math.min(maxIndex, gearFloat))
  if (clamped >= maxIndex - 0.02) return 4600
  const frac = clamped - Math.floor(clamped)
  if (frac < 0.84) {
    const t = frac / 0.84
    return Math.round(2100 + Math.pow(t, 0.88) * 5550)
  }
  const shiftT = (frac - 0.84) / 0.16
  return Math.round(7650 - shiftT * 5250)
}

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
  const needleAngle = -130 + Math.min(1, rpm / 8500) * 260
  const activeGate = GATE_COORDS[Math.min(GATE_COORDS.length - 1, Math.max(0, gearIndex))]
  const activeLabel = gearLabels[gearIndex] ?? `G${gearIndex + 1}`
  const dialSize = compact ? 80 : 96

  return (
    <div
      className={`ink-card flex items-center gap-4 rounded-xl ${
        compact ? 'px-3 py-2' : 'px-4 py-3'
      }`}
    >
      {/* Tachometer dial */}
      <div className="relative flex shrink-0 items-center justify-center" style={{ width: dialSize, height: dialSize }}>
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <circle cx="60" cy="60" r="54" fill="#0b0d14" stroke="rgba(238,240,245,0.1)" strokeWidth="1.5" />
          <path
            d="M 22 92 A 48 48 0 1 1 98 92"
            fill="none"
            stroke="rgba(238,240,245,0.12)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M 96 27 A 48 48 0 0 1 98 92"
            fill="none"
            stroke={redline ? '#e5484d' : 'rgba(229,72,77,0.45)'}
            strokeWidth="4"
            strokeLinecap="round"
          />

          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
            const deg = -130 + (n / 8.5) * 260
            const rad = ((deg - 90) * Math.PI) / 180
            const x1 = 60 + Math.cos(rad) * 41
            const y1 = 60 + Math.sin(rad) * 41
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
                  stroke={n >= 7 ? '#e5484d' : '#7a8296'}
                  strokeWidth={n % 2 === 0 ? '1.8' : '1'}
                  strokeLinecap="round"
                />
                {!compact && (
                  <text
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    fill={n >= 7 ? '#e5484d' : '#7a8296'}
                    fontSize="8.5"
                    fontFamily="'JetBrains Mono', monospace"
                    fontWeight="500"
                  >
                    {n}
                  </text>
                )}
              </g>
            )
          })}

          <g style={{ transform: `rotate(${needleAngle}deg)`, transformOrigin: '60px 60px', transition: 'transform 90ms linear' }}>
            <line
              x1="60"
              y1="66"
              x2="60"
              y2="19"
              stroke={redline ? '#e5484d' : '#e8b84b'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
          <circle cx="60" cy="60" r="5" fill="#1a1e28" stroke={redline ? '#e5484d' : '#e8b84b'} strokeWidth="1.5" />

          <text
            x="60"
            y="84"
            textAnchor="middle"
            fill={redline ? '#e5484d' : '#eef0f5'}
            fontSize="12"
            fontFamily="'JetBrains Mono', monospace"
            fontWeight="500"
          >
            {(rpm / 1000).toFixed(1)}k
          </text>
          <text
            x="60"
            y="95"
            textAnchor="middle"
            fill="#7a8296"
            fontSize="7"
            fontFamily="'JetBrains Mono', monospace"
          >
            rpm
          </text>
        </svg>
      </div>

      <div className="h-12 w-px bg-[#eef0f5]/8" />

      {/* H-pattern shifter gate */}
      <div className="flex flex-col items-start">
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#7a8296]">Gear</span>
          <span
            className={`keycap ${
              redline ? '!border-[#e5484d]/50 !text-[#e5484d]' : '!border-[#e8b84b]/40 !text-[#e8b84b]'
            }`}
          >
            {activeLabel}
          </span>
        </div>

        <svg viewBox="0 0 100 84" className={compact ? 'mt-1.5 h-[48px] w-[60px]' : 'mt-2 h-[56px] w-[72px]'}>
          <path
            d="M 16 18 L 16 66 M 42 18 L 42 66 M 68 18 L 68 66 M 16 42 L 88 42"
            stroke="rgba(238,240,245,0.18)"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          {GATE_COORDS.map((slot, i) => (
            <text
              key={slot.code}
              x={slot.x}
              y={slot.y < 30 ? 9 : slot.y > 55 ? 81 : 57}
              textAnchor="middle"
              fill={i === gearIndex ? '#e8b84b' : '#7a8296'}
              fontSize="8.5"
              fontFamily="'JetBrains Mono', monospace"
              fontWeight="500"
            >
              {slot.code}
            </text>
          ))}
          <motion.circle
            animate={{ cx: activeGate.x, cy: activeGate.y }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            r="7"
            fill={redline ? '#e5484d' : '#e8b84b'}
            stroke="#0b0d14"
            strokeWidth="2"
          />
        </svg>
      </div>
    </div>
  )
}
