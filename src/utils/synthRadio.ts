/**
 * Pure Web Audio API midnight JDM synthwave / lo-fi radio loop.
 * Zero external MP3s, zero CORS issues, instant play/stop with warm analog pad.
 */

class MidnightSynthRadio {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private intervalId: number | null = null
  private isPlaying = false
  private step = 0

  // Dreamy late-night Japanese city-pop / synthwave chord progression (Fmaj7 -> Em7 -> Dm7 -> Cmaj9)
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [130.81, 196.0, 246.94, 293.66], // Cmaj9
  ]

  private readonly arps: number[][] = [
    [523.25, 440.0, 659.25, 523.25],
    [493.88, 392.0, 587.33, 493.88],
    [440.0, 349.23, 523.25, 440.0],
    [392.0, 493.88, 587.33, 659.25],
  ]

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0.0001
      this.masterGain.connect(this.ctx.destination)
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
      env.gain.exponentialRampToValueAtTime(0.11 / freqs.length, now + 0.45)
      env.gain.exponentialRampToValueAtTime(0.06 / freqs.length, now + duration * 0.72)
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
    env.gain.exponentialRampToValueAtTime(0.045, start + 0.04)
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.85)

    osc.connect(env)
    env.connect(this.masterGain)
    osc.start(start)
    osc.stop(start + 0.9)
  }

  private tick() {
    if (!this.isPlaying) return
    const bar = this.step % this.chords.length
    this.playChord(this.chords[bar], 3.15)
    this.arps[bar].forEach((note, i) => {
      this.playBellNote(note, i * 0.68 + 0.15)
    })
    this.step += 1
  }

  public async toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.stop()
      return false
    }
    this.initContext()
    if (!this.ctx || !this.masterGain) return false
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume()
    }
    this.isPlaying = true
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now)
    this.masterGain.gain.exponentialRampToValueAtTime(0.65, now + 0.5)

    this.tick()
    this.intervalId = window.setInterval(() => this.tick(), 2900)
    return true
  }

  public stop() {
    this.isPlaying = false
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

  /** Soft low gear-shift thump (fires only when user turned Audio ON) */
  public playShiftBoom() {
    if (!this.isPlaying || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const env = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(118, now)
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14)
    env.gain.setValueAtTime(0.0001, now)
    env.gain.exponentialRampToValueAtTime(0.28, now + 0.015)
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.2)
    osc.connect(env)
    env.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.22)
  }

  /** Subtle launch tire-whoosh sweep leaving the hero (Audio ON only) */
  public playLaunchWhoosh() {
    if (!this.isPlaying || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return
    const now = this.ctx.currentTime
    const len = Math.floor(this.ctx.sampleRate * 0.42)
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI)
    }
    const src = this.ctx.createBufferSource()
    src.buffer = buf
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(240, now)
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.18)
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.42)
    filter.Q.value = 1.6
    const env = this.ctx.createGain()
    env.gain.setValueAtTime(0.001, now)
    env.gain.linearRampToValueAtTime(0.18, now + 0.08)
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.42)
    src.connect(filter)
    filter.connect(env)
    env.connect(this.masterGain)
    src.start(now)
  }

  public get active() {
    return this.isPlaying
  }
}

export const synthRadio = new MidnightSynthRadio()
