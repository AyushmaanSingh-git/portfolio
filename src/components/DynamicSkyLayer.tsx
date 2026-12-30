interface DynamicSkyLayerProps {
  isNight: boolean
  variant?: 'hero' | 'journey'
}

/**
 * Minimal static edge vignette preserving the underlying pixel-art scene
 * without distracting looping stars, rain streaks, or shooting stars.
 */
export function DynamicSkyLayer({ isNight }: DynamicSkyLayerProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
      style={{
        background: isNight
          ? 'linear-gradient(to bottom, rgba(11,13,20,0.28) 0%, transparent 40%, rgba(11,13,20,0.5) 100%)'
          : 'linear-gradient(to bottom, rgba(11,13,20,0.12) 0%, transparent 45%, rgba(11,13,20,0.28) 100%)',
      }}
    />
  )
}
