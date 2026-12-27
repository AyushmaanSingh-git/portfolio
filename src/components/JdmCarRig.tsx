interface JdmCarRigProps {
  moving: boolean
  direction: 1 | -1
  burstKey: number
  isNight: boolean
}

/**
 * Crisp 16-bit PIXEL-ART 90s white/panda JDM coupe rig.
 * Uses shapeRendering="crispEdges" on a strict pixel grid (88x32)
 * so every pixel stays razor-sharp at any zoom level.
 */
export function JdmCarRig({ moving, direction, burstKey, isNight }: JdmCarRigProps) {
  const wheelClass = moving ? (direction === 1 ? 'wheel-spin-fast' : 'wheel-spin-reverse') : ''

  return (
    <div
      className={`relative w-full select-none ${moving ? 'car-driving' : 'car-idle'}`}
      style={{ aspectRatio: '88 / 32' }}
      aria-hidden="true"
    >
      {/* Stepped pixel exhaust puffs on gearshift / move */}
      {burstKey > 0 && (
        <div key={burstKey} className="pointer-events-none absolute -left-[6%] bottom-[22%]">
          <span
            className="exhaust-puff absolute block h-2.5 w-2.5 bg-[#f7f3e8]/85"
            style={{ animationDelay: '0ms' }}
          />
          <span
            className="exhaust-puff absolute block h-2 w-2 bg-[#ffc93c]/90"
            style={{ left: 6, top: 2, animationDelay: '80ms' }}
          />
          <span
            className="exhaust-puff absolute block h-3 w-3 bg-[#cfd6ee]/65"
            style={{ left: -4, top: -3, animationDelay: '150ms' }}
          />
        </div>
      )}

      {/* Pixel ground shadow */}
      <div className="absolute bottom-[9%] left-[7%] h-[9%] w-[85%] bg-[#090c1e]/75" />

      {/* Stepped pixel headlight beam cone */}
      <div
        className="pointer-events-none absolute -right-[40%] bottom-[18%] h-[36%] w-[44%] transition-opacity duration-500"
        style={{
          opacity: isNight ? 0.72 : 0.3,
          background:
            'repeating-linear-gradient(90deg, rgba(255,232,140,0.6) 0 12px, rgba(255,214,104,0.28) 12px 24px, rgba(255,214,104,0.08) 24px 36px)',
          clipPath: 'polygon(0% 34%, 100% 0%, 100% 100%, 0% 66%)',
        }}
      />

      {/* Crimson pixel taillight glow */}
      <div
        className="pointer-events-none absolute left-[1%] bottom-[32%] h-[20%] w-[10%] bg-[#ff3355]/55 blur-[4px] transition-opacity duration-500"
        style={{ opacity: isNight ? 0.9 : 0.45 }}
      />

      <svg
        viewBox="0 0 88 32"
        className="pixelated relative z-10 h-full w-full overflow-visible"
        shapeRendering="crispEdges"
      >
        {/* Rear pixel wing */}
        <rect x="6" y="10" width="10" height="2" fill="#0d1026" />
        <rect x="7" y="11" width="8" height="2" fill="#f7f3e8" />
        <rect x="10" y="13" width="3" height="2" fill="#1d223f" />

        {/* Exhaust pipe */}
        <rect x="5" y="21" width="5" height="2" fill="#9ea8c4" />
        <rect x="4" y="21" width="1" height="2" fill="#0d1026" />

        {/* Outer dark pixel silhouette / body */}
        <rect x="8" y="14" width="70" height="9" fill="#0d1026" />
        <rect x="20" y="9" width="36" height="6" fill="#0d1026" />
        <rect x="25" y="6" width="26" height="4" fill="#0d1026" />
        <rect x="75" y="16" width="8" height="7" fill="#0d1026" />

        {/* Crisp white panda upper body */}
        <rect x="9" y="15" width="68" height="4" fill="#f7f3e8" />
        <rect x="21" y="10" width="34" height="5" fill="#f7f3e8" />
        <rect x="26" y="7" width="24" height="3" fill="#f7f3e8" />
        <rect x="75" y="17" width="7" height="2" fill="#f7f3e8" />

        {/* Hood bevel */}
        <rect x="56" y="14" width="19" height="1" fill="#f7f3e8" />
        <rect x="57" y="15" width="18" height="1" fill="#fffdf6" />

        {/* Windows (pixel blue glass + highlight dots) */}
        <rect x="26" y="8" width="16" height="6" fill="#253463" />
        <rect x="44" y="8" width="11" height="6" fill="#2d3f75" />
        <rect x="28" y="9" width="3" height="2" fill="#9ac4ff" opacity="0.6" />
        <rect x="27" y="11" width="2" height="2" fill="#9ac4ff" opacity="0.45" />
        <rect x="46" y="9" width="3" height="2" fill="#9ac4ff" opacity="0.55" />

        {/* Side mirror */}
        <rect x="56" y="13" width="4" height="2" fill="#1b203a" />

        {/* Door line & handle */}
        <rect x="43" y="14" width="1" height="8" fill="#0d1026" opacity="0.5" />
        <rect x="37" y="16" width="4" height="1" fill="#1e243f" />

        {/* Crimson pinstripe */}
        <rect x="9" y="18" width="73" height="1" fill="#d93f5d" />

        {/* Two-tone dark charcoal lower skirt */}
        <rect x="9" y="19" width="73" height="3" fill="#1d223f" />
        <rect x="74" y="22" width="10" height="1" fill="#0d1026" />

        {/* Warm pixel headlight & amber blinker */}
        <rect x="78" y="16" width="4" height="2" fill="#fff29c" />
        <rect x="73" y="16.5" width="3" height="1.5" fill="#ff9e2c" />

        {/* Round-ish pixel crimson taillight */}
        <rect x="8" y="15" width="3" height="3" fill="#ff3355" />
        <rect x="9" y="16" width="1" height="1" fill="#ffadc0" />

        {/* Wheel well cutouts */}
        <rect x="17" y="19" width="12" height="6" fill="#0d1026" />
        <rect x="57" y="19" width="12" height="6" fill="#0d1026" />

        {/* Rear chunky pixel wheel */}
        <g className={wheelClass}>
          <rect x="19" y="19" width="8" height="8" fill="#181c30" />
          <rect x="18" y="20" width="10" height="6" fill="#181c30" />
          <rect x="20" y="20" width="6" height="6" fill="#e8b84a" />
          <rect x="21" y="21" width="4" height="4" fill="#2c3350" />
          <rect x="22" y="21" width="2" height="4" fill="#e8b84a" />
          <rect x="21" y="22" width="4" height="2" fill="#e8b84a" />
          <rect x="22" y="22" width="2" height="2" fill="#0d1026" />
        </g>

        {/* Front chunky pixel wheel */}
        <g className={wheelClass}>
          <rect x="59" y="19" width="8" height="8" fill="#181c30" />
          <rect x="58" y="20" width="10" height="6" fill="#181c30" />
          <rect x="60" y="20" width="6" height="6" fill="#e8b84a" />
          <rect x="61" y="21" width="4" height="4" fill="#2c3350" />
          <rect x="62" y="21" width="2" height="4" fill="#e8b84a" />
          <rect x="61" y="22" width="4" height="2" fill="#e8b84a" />
          <rect x="62" y="22" width="2" height="2" fill="#0d1026" />
        </g>
      </svg>
    </div>
  )
}
