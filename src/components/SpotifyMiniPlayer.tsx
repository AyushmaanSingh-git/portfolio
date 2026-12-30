import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Disc3 } from 'lucide-react'

const TRACK_ID = '5j3QqRGflS4o5jbsFSwKW1' // Six Days - Remix (DJ Shadow, Mos Def — Tokyo Drift OST)
const TRACK_URI = `spotify:track:${TRACK_ID}`
const START_SEC = 24
const EMBED_SRC = `https://open.spotify.com/embed/track/${TRACK_ID}?utm_source=generator&theme=0&t=${START_SEC}`

interface SpotifyController {
  play: () => void
  pause: () => void
  seek?: (seconds: number) => void
  destroy?: () => void
}

interface SpotifyIframeApi {
  createController: (
    element: HTMLElement,
    options: {
      uri: string
      width?: string | number
      height?: number
      theme?: number
    },
    callback: (controller: SpotifyController) => void,
  ) => void
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIframeApi) => void
  }
}

interface SpotifyMiniPlayerProps {
  muted?: boolean
}

/**
 * Compact dark Spotify embed for "Six Days - Remix" (DJ Shadow, Mos Def).
 * - Loads eagerly on-page with zero pop-ups and zero redirects.
 * - Uses Spotify's official iFrame API to attempt instant playback on ready and
 *   once on the visitor's first interaction (falls back to standard embed if blocked).
 * - Syncs cleanly with the top-bar Audio mute toggle (`muted`).
 * - Stays mounted at full dimensions off-screen when minimized so playback persists.
 */
export function SpotifyMiniPlayer({ muted = false }: SpotifyMiniPlayerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const controllerRef = useRef<SpotifyController | null>(null)
  const mutedRef = useRef(muted)
  const firstClickTriedRef = useRef(false)
  const [useFallback, setUseFallback] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    mutedRef.current = muted
    try {
      if (muted) controllerRef.current?.pause()
      else controllerRef.current?.play()
    } catch {
      // ignore if controller not ready yet
    }
  }, [muted])

  useEffect(() => {
    let cancelled = false
    let ready = false

    const mountController = (api: SpotifyIframeApi) => {
      if (cancelled || !hostRef.current) return
      ready = true
      try {
        api.createController(
          hostRef.current,
          { uri: TRACK_URI, width: '100%', height: 80, theme: 0 },
          (controller) => {
            if (cancelled) {
              controller.destroy?.()
              return
            }
            controllerRef.current = controller
            if (!mutedRef.current) {
              try {
                controller.seek?.(START_SEC)
                controller.play()
              } catch {
                // Browser autoplay policy may require clicking Play inside the embed
              }
            }
          },
        )
      } catch {
        setUseFallback(true)
      }
    }

    const prevHandler = window.onSpotifyIframeApiReady
    window.onSpotifyIframeApiReady = (api) => {
      prevHandler?.(api)
      mountController(api)
    }

    const existing = document.querySelector('script[data-spotify-iframe-api]')
    if (!existing) {
      const s = document.createElement('script')
      s.src = 'https://open.spotify.com/embed/iframe-api/v1'
      s.async = true
      s.setAttribute('data-spotify-iframe-api', 'true')
      s.onerror = () => {
        if (!cancelled) setUseFallback(true)
      }
      document.body.appendChild(s)
    }

    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled && !ready) setUseFallback(true)
    }, 2200)

    // Retry playback once on the user's first click/tap on the page
    const onFirstGesture = () => {
      if (firstClickTriedRef.current || mutedRef.current) return
      firstClickTriedRef.current = true
      try {
        controllerRef.current?.seek?.(START_SEC)
        controllerRef.current?.play()
      } catch {
        // ignore if embed still requires clicking Play directly
      }
    }
    window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true })

    return () => {
      cancelled = true
      window.clearTimeout(fallbackTimer)
      window.removeEventListener('pointerdown', onFirstGesture)
      controllerRef.current?.destroy?.()
    }
  }, [])

  return (
    <aside aria-label="Spotify player — Six Days (Remix)">
      {collapsed && (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="fixed right-4 z-40 inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[#eef0f5]/14 bg-[#11141c]/92 px-3.5 font-mono text-xs text-[#eef0f5] shadow-lg backdrop-blur-md transition-colors hover:border-[#e8b84b]/50 max-lg:bottom-20 lg:bottom-[76px] lg:right-6"
        >
          <Disc3 className="h-3.5 w-3.5 text-[#e8b84b]" strokeWidth={1.5} />
          <span>Six Days</span>
        </button>
      )}

      {/* Keep player mounted at full 300x80 size even when minimized so playback persists */}
      <div
        className={`fixed right-4 z-40 w-[288px] overflow-hidden rounded-xl border border-[#eef0f5]/12 bg-[#11141c]/95 shadow-[0_14px_34px_rgba(0,0,0,0.48)] backdrop-blur-md transition-all duration-200 sm:w-[300px] lg:right-6 ${
          collapsed
            ? 'pointer-events-none -bottom-44 opacity-0'
            : 'max-lg:bottom-20 lg:bottom-[76px] opacity-100'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#eef0f5]/8 px-2.5 py-1">
          <span className="font-mono text-[10px] tracking-wide text-[#7a8296]">
            Six Days · Tokyo Drift
          </span>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Minimize Spotify player"
            className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[#7a8296] transition-colors hover:text-[#eef0f5]"
          >
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="h-[80px] w-full bg-[#121212]">
          {useFallback ? (
            <iframe
              title="Spotify Embed: Six Days - Remix"
              src={EMBED_SRC}
              width="100%"
              height="80"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="eager"
              className="block h-[80px] w-full"
            />
          ) : (
            <div ref={hostRef} className="h-[80px] w-full" />
          )}
        </div>
      </div>
    </aside>
  )
}
