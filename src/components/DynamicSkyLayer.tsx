interface DynamicSkyLayerProps {
  isNight: boolean
  variant?: 'hero' | 'journey'
}

const PIXEL_STARS = [
  { left: '8%', top: '9%', size: 3, delay: '0s' },
  { left: '19%', top: '16%', size: 3, delay: '0.7s' },
  { left: '31%', top: '7%', size: 4, delay: '1.2s' },
  { left: '43%', top: '14%', size: 3, delay: '2.1s' },
  { left: '52%', top: '6%', size: 3, delay: '0.4s' },
  { left: '61%', top: '11%', size: 4, delay: '1.8s' },
  { left: '72%', top: '8%', size: 3, delay: '2.5s' },
  { left: '83%', top: '15%', size: 3, delay: '1.1s' },
  { left: '91%', top: '9%', size: 4, delay: '0.9s' },
  { left: '25%', top: '24%', size: 3, delay: '1.6s' },
  { left: '67%', top: '22%', size: 3, delay: '2.9s' },
]

const RAIN_DROPS = [
  { left: '12%', delay: '0s', dur: '2.8s' },
  { left: '27%', delay: '1.1s', dur: '3.2s' },
  { left: '44%', delay: '1.9s', dur: '2.9s' },
  { left: '62%', delay: '0.5s', dur: '3.5s' },
  { left: '79%', delay: '1.5s', dur: '3.0s' },
  { left: '90%', delay: '0.8s', dur: '2.8s' },
]

const WATER_RIPPLES = [
  { left: '58%', bottom: '32%', w: 26, delay: '0s' },
  { left: '66%', bottom: '39%', w: 34, delay: '0.8s' },
  { left: '72%', bottom: '43%', w: 22, delay: '1.5s' },
  { left: '55%', bottom: '36%', w: 32, delay: '2.2s' },
]

/**
 * Clean ambient 16-bit sky motion layer (removed the blocky grey cloud box
 * that hovered awkwardly above the hero greeting).
 */
export function DynamicSkyLayer({ isNight, variant = 'hero' }: DynamicSkyLayerProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {isNight && (
        <>
          {PIXEL_STARS.map((s, idx) => (
            <span
              key={idx}
              className="animate-twinkle absolute bg-[#fff7d1]"
              style={{
                left: s.left,
                top: s.top,
                width: s.size,
                height: s.size,
                animationDelay: s.delay,
                boxShadow: '0 0 8px rgba(255, 247, 209, 0.85)',
              }}
            />
          ))}

          {variant === 'hero' && (
            <>
              <div
                className="animate-shooting-star absolute right-[18%] top-[10%] h-[2px] w-16 rotate-[-26deg]"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(255,248,214,0) 0%, rgba(255,248,214,0.85) 70%, #ffc93c 100%)',
                }}
              />
              {RAIN_DROPS.map((d, i) => (
                <span
                  key={i}
                  className="animate-pixel-rain absolute top-0 h-5 w-[1.5px] rotate-[16deg] bg-[#cfd9ff]/35"
                  style={{
                    left: d.left,
                    animationDelay: d.delay,
                    animationDuration: d.dur,
                  }}
                />
              ))}
            </>
          )}
        </>
      )}

      {variant === 'hero' &&
        WATER_RIPPLES.map((r, i) => (
          <span
            key={i}
            className="animate-shimmer absolute h-[2px]"
            style={{
              left: r.left,
              bottom: r.bottom,
              width: r.w,
              animationDelay: r.delay,
              backgroundColor: isNight ? '#fff2b2' : '#ffffff',
            }}
          />
        ))}
    </div>
  )
}
