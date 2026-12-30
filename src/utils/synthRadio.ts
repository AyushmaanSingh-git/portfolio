/**
 * Portfolio Audio Engine:
 * - Authentic starter-motor `ignition.mp3` (first seconds of user's supercar clip).
 * - Progressive 7-gear upshift clips `gear-1.mp3` .. `gear-7.mp3` (played in order inside Gearbox).
 * - Subtle tactile dashboard detent tick (`playUiTick`) for normal page snaps (no rev spam).
 * - Background music: built-in midnight synth drone by default, OR drop your own legally
 *   obtained MP3 into `public/audio/six-days.mp3` (gitignored!) and set CUSTOM_MUSIC_URL below,
 *   OR pick a local MP3 right in the Audio menu via `loadLocalTrack(file)`.
 *   `CUSTOM_MUSIC_START_SEC` cues directly to 0:24 in Six Days.
 */

export const CUSTOM_MUSIC_URL: string | null = null // e.g. '/audio/six-days.mp3'
export const CUSTOM_MUSIC_START_SEC = 24.0 // Starts at 0:24 in Six Days

const SFX_PATHS = {
  ignition: '/audio/ignition.mp3',
  overdrive: '/audio/overdrive-rev.mp3',
  idle: '/audio/gear-idle.mp3',
  gear1: '/audio/gear-1.mp3',
  gear2: '/audio/gear-2.mp3',
  gear3: '/audio/gear-3.mp3',
  gear4: '/audio/gear-4.mp3',
  gear5: '/audio/gear-5.mp3',
  gear6: '/audio/gear-6.mp3',
  gear7: '/audio/gear-7.mp3',
} as const

type SfxKey = keyof typeof SFX_PATHS
const GEAR_KEYS: SfxKey[] = ['gear1', 'gear2', 'gear3', 'gear4', 'gear5', 'gear6', 'gear7']

export interface AudioSnapshot {
  musicOn: boolean
  sfxOn: boolean
  trackName: string
  startAtVerse: boolean
}

class PortfolioAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private intervalId: number | null = null
  private step = 0

  private musicOn = true
  private sfxOn = true
  private sfxExplicitlyMuted = false
  private startAtVerse = true
  private usingLocalSynth = false

  private customAudio: HTMLAudioElement | null = null
  private customObjectUrl: string | null = null
  private customTrackName = CUSTOM_MUSIC_URL ? 'Six Days' : 'Six Days (Spotify)'
  private duckTimer: number | null = null
  private readonly baseMusicVolume = 0.22

  private sfxClips: Partial<Record<SfxKey, HTMLAudioElement>> = {}
  private activeGearKey: SfxKey | null = null
  private listeners = new Set<(snap: AudioSnapshot) => void>()

  // Dreamy late-night Japanese city-pop / synthwave fallback (Fmaj7 -> Em7 -> Dm7 -> Cmaj9)
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63],
    [164.81, 196.0, 246.94, 293.66],
    [146.83, 174.61, 220.0, 261.63],
    [130.81, 196.0, 246.94, 293.66],
  ]

  private readonly arps: number[][] = [
    [523.25, 440.0, 659.25, 523.25],
    [493.88, 392.0, 587.33, 493.88],
    [440.0, 349.23, 523.25, 440.0],
    [392.0, 493.88, 587.33, 659.25],
  ]

  public subscribe(fn: (snap: AudioSnapshot) => void): () => void {
    this.listeners.add(fn)
    fn(this.getState())
    return () => this.listeners.delete(fn)
  }

  public getState(): AudioSnapshot {
    return {
      musicOn: this.musicOn,
      sfxOn: this.sfxOn,
      trackName: this.customTrackName,
      startAtVerse: this.startAtVerse,
    }
  }

  private emit() {
    const snap = this.getState()
    this.listeners.forEach((fn) => fn(snap))
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0.0001
      this.masterGain.connect(this.ctx.destination)
    }
  }

  private ensureSfxClips() {
    if (typeof Audio === 'undefined') return
    ;(Object.keys(SFX_PATHS) as SfxKey[]).forEach((key) => {
      if (!this.sfxClips[key]) {
        const a = new Audio(SFX_PATHS[key])
        a.preload = 'auto'
        this.sfxClips[key] = a
      }
    })
  }

  private getStartOffset(): number {
    return this.startAtVerse ? CUSTOM_MUSIC_START_SEC : 0
  }

  private seekToCue(audio: HTMLAudioElement) {
    const target = this.getStartOffset()
    const apply = () => {
      try {
        if (target > 0 && Number.isFinite(audio.duration) && audio.duration > target + 2) {
          audio.currentTime = target
        } else {
          audio.currentTime = 0
        }
      } catch {
        // ignore seek before metadata
      }
    }
    if (audio.readyState >= 1) {
      apply()
    } else {
      audio.addEventListener('loadedmetadata', apply, { once: true })
    }
  }

  private ensureCustomAudio(url: string) {
    if (!this.customAudio) {
      this.customAudio = new Audio()
      this.customAudio.preload = 'auto'
      this.customAudio.volume = this.baseMusicVolume
      // Loop back directly to the start cue (0:24 for Six Days)
      this.customAudio.addEventListener('ended', () => {
        if (!this.customAudio || !this.musicOn) return
        this.seekToCue(this.customAudio)
        void this.customAudio.play().catch(() => {})
      })
    }
    if (this.customAudio.getAttribute('data-src') !== url) {
      this.customAudio.src = url
      this.customAudio.setAttribute('data-src', url)
      this.seekToCue(this.customAudio)
    }
  }

  private playChord(freqs: number[], duration: number) {
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(920, now)
    filter.Q.value = 1.2
    filter.connect(this.masterGain)

    freqs.forEach((f, idx) => {
      if (!this.ctx) return
      const osc = this.ctx.createOscillator()
      const env = this.ctx.createGain()
      osc.type = idx === 0 ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(f, now)
      osc.detune.setValueAtTime((idx - 1.5) * 4.5, now)

      env.gain.setValueAtTime(0.0001, now)
      env.gain.exponentialRampToValueAtTime(0.1 / freqs.length, now + 0.45)
      env.gain.exponentialRampToValueAtTime(0.055 / freqs.length, now + duration * 0.72)
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration)

      osc.connect(env)
      env.connect(filter)
      osc.start(now)
      osc.stop(now + duration + 0.05)
    })
  }

  private playBellNote(freq: number, delay: number) {
    if (!this.ctx || !this.masterGain) return
    const start = this.ctx.currentTime + delay
    const osc = this.ctx.createOscillator()
    const env = this.ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, start)

    env.gain.setValueAtTime(0.0001, start)
    env.gain.exponentialRampToValueAtTime(0.04, start + 0.04)
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.85)

    osc.connect(env)
    env.connect(this.masterGain)
    osc.start(start)
    osc.stop(start + 0.9)
  }

  private tickSynth() {
    if (!this.musicOn || this.customAudio) return
    const bar = this.step % this.chords.length
    this.playChord(this.chords[bar], 3.15)
    this.arps[bar].forEach((note, i) => {
      this.playBellNote(note, i * 0.68 + 0.15)
    })
    this.step += 1
  }

  private startSynth() {
    this.initContext()
    if (!this.ctx || !this.masterGain) return
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now)
    this.masterGain.gain.exponentialRampToValueAtTime(0.45, now + 0.5)
    this.tickSynth()
    if (this.intervalId === null) {
      this.intervalId = window.setInterval(() => this.tickSynth(), 2900)
    }
  }

  private stopSynth() {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId)
      this.intervalId = null
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25)
    }
  }

  private duckMusic(durationMs = 900) {
    if (!this.musicOn) return
    if (this.customAudio) {
      this.customAudio.volume = 0.11
    } else if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setTargetAtTime(0.2, now, 0.06)
    }
    if (this.duckTimer) window.clearTimeout(this.duckTimer)
    this.duckTimer = window.setTimeout(() => {
      if (!this.musicOn) return
      if (this.customAudio) {
        this.customAudio.volume = this.baseMusicVolume
      } else if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.45, this.ctx.currentTime, 0.18)
      }
    }, durationMs)
  }

  public async setMusicEnabled(enabled: boolean): Promise<boolean> {
    this.musicOn = enabled
    if (!enabled) {
      this.stopSynth()
      if (this.customAudio) this.customAudio.pause()
      this.emit()
      return false
    }

    const activeTrack = this.customObjectUrl ?? CUSTOM_MUSIC_URL
    if (activeTrack) {
      this.usingLocalSynth = false
      this.stopSynth()
      this.ensureCustomAudio(activeTrack)
      try {
        this.customAudio!.volume = this.baseMusicVolume
        await this.customAudio!.play()
      } catch {
        this.customAudio = null
        this.customTrackName = 'Midnight Synth'
        this.usingLocalSynth = true
        this.startSynth()
      }
    } else if (this.usingLocalSynth) {
      this.startSynth()
    }
    this.emit()
    return true
  }

  public async useSynthFallback(enabled: boolean) {
    this.usingLocalSynth = enabled
    if (enabled) {
      this.musicOn = true
      this.startSynth()
    } else {
      this.stopSynth()
    }
    this.emit()
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxOn = enabled
    this.sfxExplicitlyMuted = !enabled
    if (enabled) this.ensureSfxClips()
    this.emit()
  }

  public toggleStartAtVerse() {
    this.startAtVerse = !this.startAtVerse
    if (this.customAudio) {
      this.seekToCue(this.customAudio)
      if (this.musicOn) void this.customAudio.play().catch(() => {})
    }
    this.emit()
  }

  /** Toggle BOTH background music and car SFX together with one click. */
  public async toggle(): Promise<boolean> {
    const turnOn = !(this.musicOn || this.sfxOn)
    if (turnOn) {
      this.ensureSfxClips()
      this.sfxOn = true
      this.sfxExplicitlyMuted = false
      await this.setMusicEnabled(true)
      return true
    }
    this.sfxExplicitlyMuted = true
    this.stop()
    return false
  }

  /** Load a user-selected local MP3 (e.g. "Six Days.mp3") locally — jumps right to 0:27.1 if enabled. */
  public async loadLocalTrack(file: File): Promise<void> {
    if (this.customObjectUrl) URL.revokeObjectURL(this.customObjectUrl)
    this.customObjectUrl = URL.createObjectURL(file)
    this.customTrackName = file.name.replace(/\.[^/.]+$/, '').slice(0, 28)
    this.usingLocalSynth = false
    this.stopSynth()
    this.ensureCustomAudio(this.customObjectUrl)
    this.seekToCue(this.customAudio!)
    this.ensureSfxClips()
    this.sfxOn = true
    this.sfxExplicitlyMuted = false
    this.musicOn = true
    try {
      this.customAudio!.volume = this.baseMusicVolume
      await this.customAudio!.play()
    } catch {
      // ready for next gesture
    }
    this.emit()
  }

  public stop() {
    this.musicOn = false
    this.sfxOn = false
    this.stopSynth()
    if (this.customAudio) this.customAudio.pause()
    if (this.duckTimer) window.clearTimeout(this.duckTimer)
    this.emit()
  }

  private playClip(key: SfxKey, volume: number, duckMs: number, force = false) {
    if (!force && !this.sfxOn) return
    if (force && this.sfxExplicitlyMuted) return
    this.ensureSfxClips()
    const clip = this.sfxClips[key]
    if (!clip) return
    try {
      clip.pause()
      clip.currentTime = 0
      clip.volume = volume
      const p = clip.play()
      if (p) {
        p.then(() => {
          this.duckMusic(duckMs)
          if (force && !this.sfxOn && !this.sfxExplicitlyMuted) {
            this.sfxOn = true
            this.emit()
          }
        }).catch(() => {
          // Autoplay blocked before user gesture
        })
      }
    } catch {
      // ignore playback race
    }
  }

  /** Authentic starter-motor electrical/mechanical crank + low catch (first 2.4s of supercar clip). */
  public playIgnition(opts?: { force?: boolean }) {
    this.playClip('ignition', 0.34, 1400, Boolean(opts?.force))
  }

  /** True progressive gear shifting: 0 -> gear-1.mp3 .. 6 -> gear-7.mp3 (never spams the same clip). */
  public playGearShift(gearIndex: number) {
    const idx = Math.max(0, Math.min(GEAR_KEYS.length - 1, gearIndex))
    const key = GEAR_KEYS[idx]
    if (this.activeGearKey && this.activeGearKey !== key) {
      const prev = this.sfxClips[this.activeGearKey]
      if (prev) prev.pause()
    }
    this.activeGearKey = key
    this.playClip(key, 0.22, 1100)
  }

  /** Quiet tactile dashboard detent tick for non-Gearbox page snaps. */
  public playUiTick() {
    if (!this.sfxOn) return
    try {
      this.initContext()
      if (!this.ctx || this.ctx.state !== 'running') return
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const env = this.ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(160, now)
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.04)
      env.gain.setValueAtTime(0.0001, now)
      env.gain.exponentialRampToValueAtTime(0.06, now + 0.005)
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.05)
      osc.connect(env)
      env.connect(this.ctx.destination)
      osc.start(now)
      osc.stop(now + 0.06)
    } catch {
      // ignore audio context init errors
    }
  }

  /** Subtle deep pull for Supra MKIV hood opening wide. */
  public playOverdriveRev() {
    this.playClip('overdrive', 0.2, 1000)
  }

  /** Gentle engine idle-down settle arriving on Contact. */
  public playGearIdle() {
    this.playClip('idle', 0.15, 900)
  }

  public playShiftBoom() {
    this.playUiTick()
  }

  public playLaunchWhoosh() {
    this.playIgnition()
  }

  public get active() {
    return this.musicOn || this.sfxOn
  }
}

export const synthRadio = new PortfolioAudioEngine()
