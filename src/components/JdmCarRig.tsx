interface JdmCarRigProps {
  moving: boolean
  direction: 1 | -1
  burstKey: number
  isNight: boolean
}

/**
 * Sleek illustrated side-profile 90s JDM coupe SVG rig.
 * - Spins spoked bronze wheels smoothly while moving
 * - Gentle suspension bounce & exhaust puff clouds on shift
 * - Warm glowing headlight beam cone at dusk/night
 */
export function JdmCarRig({ moving, direction, burstKey, isNight }: JdmCarRigProps) {
  const wheelClass = moving ? (direction === 1 ? 'wheel-spin-fast' : 'wheel-spin-reverse') : ''

  return (
    <div
      className={`relative w-full select-none ${moving ? 'car-driving' : 'car-idle'}`}
      style={{ aspectRatio: '220 / 82' }}
      aria-hidden="true"
    >
      {/* Exhaust puff clouds triggered on stop change */}
      {burstKey > 0 && (
        <div key={burstKey} className="pointer-events-none absolute -left-[3%] bottom-[22%]">
          <span
            className="exhaust-puff absolute block h-4 w-4 rounded-full bg-[#f7f3e8]/55 blur-[1px]"
            style={{ animationDelay: '0ms' }}
          />
          <span
            className="exhaust-puff absolute block h-3 w-3 rounded-full bg-[#ffc93c]/65 blur-[1px]"
            style={{ left: 6, top: 3, animationDelay: '90ms' }}
          />
          <span
            className="exhaust-puff absolute block h-5 w-5 rounded-full bg-[#d8dced]/40 blur-[2px]"
            style={{ left: -4, top: -2, animationDelay: '160ms' }}
          />
        </div>
      )}

      {/* Ground contact shadow */}
      <div className="absolute bottom-[9%] left-[8%] h-[12%] w-[82%] rounded-full bg-[#090c1e]/70 blur-[3px]" />

      {/* Warm headlight beam cone */}
      <div
        className="pointer-events-none absolute -right-[46%] bottom-[16%] h-[44%] w-[52%] transition-opacity duration-500"
        style={{
          opacity: isNight ? 0.68 : 0.34,
          background:
            'linear-gradient(90deg, rgba(255,232,158,0.68) 0%, rgba(255,214,112,0.18) 65%, rgba(255,214,112,0) 100%)',
          clipPath: 'polygon(0% 34%, 100% 0%, 100% 100%, 0% 66%)',
        }}
      />

      {/* Crimson taillight glow halo */}
      <div
        className="pointer-events-none absolute left-[1%] bottom-[29%] h-[24%] w-[13%] rounded-full bg-[#ff3b5c]/55 blur-[6px] transition-opacity duration-500"
        style={{ opacity: isNight ? 0.92 : 0.48 }}
      />

      <svg
        viewBox="0 0 220 82"
        className="relative z-10 h-full w-full overflow-visible"
        fill="none"
      >
        {/* Rear wing */}
        <path
          d="M23 30 L32 30 L36 39 L27 39 Z"
          fill="#1b2038"
          stroke="#0d1026"
          strokeWidth="1.2"
        />
        <path
          d="M17 28 L42 29 L40 32.5 L15 31.5 Z"
          fill="#f7f3e8"
          stroke="#0d1026"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Exhaust tip */}
        <rect x="14" y="54" width="12" height="5" rx="2" fill="#8b94ad" stroke="#0d1026" strokeWidth="1.2" />

        {/* Classic 90s JDM wedge coupe chassis */}
        <path
          d="M22 57 L20 44 L25 38 L52 36 L77 18 C82 15 92 14 114 14 C132 14 145 16 155 24 L173 36 L201 40 C206 41 208 45 208 50 L205 58 Z"
          fill="#f7f3e8"
          stroke="#0d1026"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Subtle two-tone lower body trim */}
        <path d="M20 48 L206 49 L205 58 L22 57 Z" fill="#1e243f" />
        {/* Crisp crimson pinstripe */}
        <path d="M21 47.5 L206 48.2" stroke="#d93f5d" strokeWidth="2.4" />

        {/* Front lip splitter */}
        <path d="M188 57 L210 56 L211 59.5 L188 59.5 Z" fill="#11152b" />

        {/* Tinted greenhouse / windows */}
        <path
          d="M61 36 L81 21 C85 18.5 92 18 112 18 L113 36 Z"
          fill="#222d52"
          stroke="#0d1026"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M118 18 C131 18.2 141 20 149 26 L163 36 L118 36 Z"
          fill="#2b3866"
          stroke="#0d1026"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Glass reflection highlights */}
        <path d="M85 21 L95 21 L82 34 L73 34 Z" fill="#b7d2f2" opacity="0.32" />
        <path d="M126 20 L135 20 L125 34 L119 34 Z" fill="#b7d2f2" opacity="0.28" />

        {/* Side mirror */}
        <rect x="148" y="33" width="11" height="6" rx="2.5" fill="#1e243f" stroke="#0d1026" strokeWidth="1.4" />

        {/* Door shutline & handle */}
        <path d="M115 36 L114 57" stroke="#0d1026" strokeWidth="1.4" opacity="0.65" />
        <rect x="96" y="40" width="10" height="2.8" rx="1.4" fill="#1e243f" />

        {/* Headlight & amber corner blinker */}
        <path d="M196 41 L206.5 42.5 L206 47 L194 46 Z" fill="#fff2b2" stroke="#0d1026" strokeWidth="1.2" />
        <rect x="184" y="43.2" width="7" height="3.2" rx="1" fill="#ff9f2e" />

        {/* Iconic round crimson taillight */}
        <rect x="19" y="39.5" width="7" height="6.2" rx="2" fill="#e63554" stroke="#0d1026" strokeWidth="1.2" />
        <circle cx="22.5" cy="42.6" r="1.5" fill="#ff9eb0" />

        {/* Wheel arches */}
        <circle cx="59" cy="57" r="16.5" fill="#0d1026" />
        <circle cx="163" cy="57" r="16.5" fill="#0d1026" />

        {/* Rear bronze spoked wheel */}
        <g className={wheelClass}>
          <circle cx="59" cy="57" r="13.5" fill="#1a1f36" stroke="#090c1c" strokeWidth="1.4" />
          <circle cx="59" cy="57" r="9.4" fill="#2c334e" stroke="#e8b84a" strokeWidth="2.1" />
          <line x1="59" y1="48" x2="59" y2="66" stroke="#e8b84a" strokeWidth="1.8" />
          <line x1="50" y1="57" x2="68" y2="57" stroke="#e8b84a" strokeWidth="1.8" />
          <line x1="52.6" y1="50.6" x2="65.4" y2="63.4" stroke="#e8b84a" strokeWidth="1.6" />
          <line x1="65.4" y1="50.6" x2="52.6" y2="63.4" stroke="#e8b84a" strokeWidth="1.6" />
          <circle cx="59" cy="57" r="3" fill="#0d1026" stroke="#ffc93c" strokeWidth="1.2" />
        </g>

        {/* Front bronze spoked wheel */}
        <g className={wheelClass}>
          <circle cx="163" cy="57" r="13.5" fill="#1a1f36" stroke="#090c1c" strokeWidth="1.4" />
          <circle cx="163" cy="57" r="9.4" fill="#2c334e" stroke="#e8b84a" strokeWidth="2.1" />
          <line x1="163" y1="48" x2="163" y2="66" stroke="#e8b84a" strokeWidth="1.8" />
          <line x1="154" y1="57" x2="172" y2="57" stroke="#e8b84a" strokeWidth="1.8" />
          <line x1="156.6" y1="50.6" x2="169.4" y2="63.4" stroke="#e8b84a" strokeWidth="1.6" />
          <line x1="169.4" y1="50.6" x2="156.6" y2="63.4" stroke="#e8b84a" strokeWidth="1.6" />
          <circle cx="163" cy="57" r="3" fill="#0d1026" stroke="#ffc93c" strokeWidth="1.2" />
        </g>
      </svg>
    </div>
  )
}
