/**
 * Portfolio Audio Engine:
 * - Real trimmed car SFX from `/public/audio/*.mp3` (ignition, shift-blip, overdrive-rev, gear-idle).
 * - Background music: built-in midnight synth drone by default, OR drop your own legally
 *   obtained MP3 into `public/audio/six-days.mp3` (gitignored!) and set CUSTOM_MUSIC_URL below,
 *   OR pick a local MP3 right in the Audio menu via `loadLocalTrack(file)`.
 */

export const CUSTOM_MUSIC_URL: string | null = null // e.g. '/audio/six-days.mp3'

const SFX_PATHS = {
  ignition: '/audio/ignition.mp3',
  shift: '/audio/shift-blip.mp3',
  overdrive: '/audio/overdrive-rev.mp3',
  idle: '/audio/gear-idle.mp3',
} as const

type SfxKey = keyof typeof SFX_PATHS

export interface AudioSnapshot {
  musicOn: boolean
  sfxOn: boolean
  trackName: string
}

class PortfolioAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private intervalId: number | null = null
  private step = 0

  private musicOn = false
  private sfxOn = false
  private sfxExplicitlyMuted = false

  private customAudio: HTMLAudioElement | null = null
  private customObjectUrl: string | null = null
  private customTrackName = CUSTOM_MUSIC_URL ? 'Six Days' : 'Midnight Synth'
  private duckTimer: number | null = null
  private readonly baseMusicVolume = 0.28

  private sfxClips: Partial<Record<SfxKey, HTMLAudioElement>> = {}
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

  private ensureCustomAudio(url: string) {
    if (!this.customAudio) {
      this.customAudio = new Audio()
      this.customAudio.loop = true
      this.customAudio.preload = 'auto'
      this.customAudio.volume = this.baseMusicVolume
    }
    if (this.customAudio.getAttribute('data-src') !== url) {
      this.customAudio.src = url
      this.customAudio.setAttribute('data-src', url)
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
    this.masterGain.gain.exponentialRampToValueAtTime(0.55, now + 0.5)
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
      this.customAudio.volume = 0.12
    } else if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setTargetAtTime(0.24, now, 0.06)
    }
    if (this.duckTimer) window.clearTimeout(this.duckTimer)
    this.duckTimer = window.setTimeout(() => {
      if (!this.musicOn) return
      if (this.customAudio) {
        this.customAudio.volume = this.baseMusicVolume
      } else if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.55, this.ctx.currentTime, 0.18)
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
      this.stopSynth()
      this.ensureCustomAudio(activeTrack)
      try {
        this.customAudio!.volume = this.baseMusicVolume
        await this.customAudio!.play()
      } catch {
        // Fallback to synth if custom track fails or is blocked
        this.customAudio = null
        this.customTrackName = 'Midnight Synth'
        this.startSynth()
      }
    } else {
      this.startSynth()
    }
    this.emit()
    return true
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxOn = enabled
    this.sfxExplicitlyMuted = !enabled
    if (enabled) this.ensureSfxClips()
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

  /** Load a user-selected local MP3 (e.g. "Six Days.mp3") without uploading it anywhere. */
  public async loadLocalTrack(file: File): Promise<void> {
    if (this.customObjectUrl) URL.revokeObjectURL(this.customObjectUrl)
    this.customObjectUrl = URL.createObjectURL(file)
    this.customTrackName = file.name.replace(/\.[^/.]+$/, '').slice(0, 28)
    this.stopSynth()
    this.ensureCustomAudio(this.customObjectUrl)
    this.ensureSfxClips()
    this.sfxOn = true
    this.sfxExplicitlyMuted = false
    this.musicOn = true
    try {
      this.customAudio!.currentTime = 0
      this.customAudio!.volume = this.baseMusicVolume
      await this.customAudio!.play()
    } catch {
      // keep ready for next gesture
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
          // Autoplay blocked before user gesture; ignore silently
        })
      }
    } catch {
      // ignore playback race errors
    }
  }

  /** Engine cold-start & rev (View work click, turning Audio ON on Hero, or first scroll with SFX ON). */
  public playIgnition(opts?: { force?: boolean }) {
    this.playClip('ignition', 0.62, 1800, Boolean(opts?.force))
  }

  /** Crisp throttle-blip / upshift crack for section snaps & gear changes 1st -> 6th. */
  public playShiftBoom() {
    this.playClip('shift', 0.48, 850)
  }

  /** Deeper pull for Overdrive & Supra MKIV hood reveal. */
  public playOverdriveRev() {
    this.playClip('overdrive', 0.56, 1200)
  }

  /** Soft engine idle-down settle on Contact. */
  public playGearIdle() {
    this.playClip('idle', 0.42, 1000)
  }

  public playLaunchWhoosh() {
    this.playIgnition()
  }

  public get active() {
    return this.musicOn || this.sfxOn
  }
}

export const synthRadio = new PortfolioAudioEngine()
