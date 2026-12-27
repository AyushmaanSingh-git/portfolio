import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Camera,
  RotateCcw,
  Download,
  Send,
  Mail,
  Share2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import { PORTFOLIO, PHOTO_WEBHOOK_URL } from '../data/portfolio'

interface CameraCaptureModalProps {
  open: boolean
  onClose: () => void
}

/** Play a subtle synthesized compact-camera mechanical shutter sound via Web Audio */
function playShutterClick() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AudioCtx()
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.09), ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 3.2)
      data[i] = (Math.random() * 2 - 1) * env * 0.45
    }
    const src = ctx.createBufferSource()
    src.buffer = buf
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1850
    filter.Q.value = 1.4
    src.connect(filter)
    filter.connect(ctx.destination)
    src.start()
    window.setTimeout(() => ctx.close().catch(() => {}), 250)
  } catch {
    // ignore audio restriction
  }
}

export function CameraCaptureModal({ open, onClose }: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [status, setStatus] = useState<'idle' | 'starting' | 'live' | 'denied' | 'captured'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [retroFilter, setRetroFilter] = useState(true)
  const [flash, setFlash] = useState(false)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [photoBlob, setPhotoBlob] = useState<Blob | null>(null)
  const [senderNote, setSenderNote] = useState('')
  const [sendState, setSendState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [sendMessage, setSendMessage] = useState('')

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }

  const startCamera = async () => {
    setErrorMsg('')
    setSendState('idle')
    setSendMessage('')
    if (photoUrl) {
      URL.revokeObjectURL(photoUrl)
      setPhotoUrl(null)
    }
    setPhotoBlob(null)

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus('denied')
      setErrorMsg('Live camera API unavailable in this browser — use the upload/camera button below.')
      return
    }

    setStatus('starting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => {})
      }
      setStatus('live')
    } catch {
      setStatus('denied')
      setErrorMsg('Camera permission was blocked or no webcam was found. You can still upload or snap via your device camera below.')
    }
  }

  useEffect(() => {
    if (open) {
      startCamera()
    } else {
      stopCamera()
      setStatus('idle')
    }
    return () => stopCamera()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const stampAndSaveCanvas = (drawSource: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number) => {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')!

    if (retroFilter) {
      ctx.filter = 'contrast(1.08) saturate(1.12) sepia(0.14) brightness(1.02)'
    }
    drawSource(ctx, w, h)
    ctx.filter = 'none'

    // Subtle vintage CCD date stamp in bottom right
    if (retroFilter) {
      const d = new Date()
      const stamp = `${d.getFullYear().toString().slice(-2)}' ${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getDate()).padStart(2, '0')}`
      ctx.font = `700 ${Math.max(18, Math.round(h * 0.036))}px "JetBrains Mono", monospace`
      ctx.fillStyle = 'rgba(255, 166, 48, 0.92)'
      ctx.shadowColor = 'rgba(0,0,0,0.75)'
      ctx.shadowBlur = 4
      ctx.textAlign = 'right'
      ctx.fillText(stamp, w - Math.round(w * 0.04), h - Math.round(h * 0.045))
      ctx.shadowBlur = 0
    }

    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const url = URL.createObjectURL(blob)
        setPhotoBlob(blob)
        setPhotoUrl(url)
        setStatus('captured')
        stopCamera()
      },
      'image/jpeg',
      0.9,
    )
  }

  const handleShutter = () => {
    const video = videoRef.current
    if (!video || status !== 'live') return
    playShutterClick()
    setFlash(true)
    window.setTimeout(() => setFlash(false), 260)

    const w = video.videoWidth || 960
    const h = video.videoHeight || 720
    stampAndSaveCanvas(
      (ctx, cw, ch) => {
        // Mirror front-facing preview naturally so snapshot matches what user saw
        ctx.save()
        ctx.translate(cw, 0)
        ctx.scale(-1, 1)
        ctx.drawImage(video, 0, 0, cw, ch)
        ctx.restore()
      },
      w,
      h,
    )
  }

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const img = new Image()
    const tempUrl = URL.createObjectURL(file)
    img.onload = () => {
      playShutterClick()
      setFlash(true)
      window.setTimeout(() => setFlash(false), 220)
      const maxDim = 1280
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
      const w = Math.max(320, Math.round(img.width * scale))
      const h = Math.max(240, Math.round(img.height * scale))
      stampAndSaveCanvas((ctx, cw, ch) => ctx.drawImage(img, 0, 0, cw, ch), w, h)
      URL.revokeObjectURL(tempUrl)
    }
    img.src = tempUrl
    e.target.value = ''
  }

  const filename = `DSC_WX150_${new Date().toISOString().slice(11, 19).replace(/:/g, '')}.jpg`

  const handleDownload = () => {
    if (!photoUrl) return
    const a = document.createElement('a')
    a.href = photoUrl
    a.download = filename
    a.click()
  }

  const handleNativeShare = async () => {
    if (!photoBlob) return
    try {
      const file = new File([photoBlob], filename, { type: 'image/jpeg' })
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'WX150 Snap for Ayushmaan',
          text: senderNote || 'Clicked on your portfolio WX150 camera!',
        })
      } else {
        handleDownload()
      }
    } catch {
      // user cancelled share sheet
    }
  }

  const handleSendToWebhook = async () => {
    if (!photoBlob || !PHOTO_WEBHOOK_URL) return
    setSendState('sending')
    setSendMessage('')
    try {
      const fd = new FormData()
      fd.append('file', photoBlob, filename)
      fd.append('note', senderNote || 'Captured via Sony DSC-WX150 portfolio camera')
      fd.append('source', window.location.origin)
      const res = await fetch(PHOTO_WEBHOOK_URL, { method: 'POST', body: fd })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setSendState('sent')
      setSendMessage('Photo delivered to Ayushmaan!')
    } catch {
      setSendState('error')
      setSendMessage('Upload failed — download or email the photo instead.')
    }
  }

  const canWebShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#060814]/88 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.94, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 14, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl overflow-hidden rounded-[2rem] border-2 border-[#f7f3e8]/30 bg-[#12162f] shadow-[0_30px_90px_rgba(0,0,0,0.8)]"
          >
            {/* Camera Top Bar */}
            <div className="flex items-center justify-between border-b border-white/12 bg-[#0d1026] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#e04f6e] shadow-[0_0_8px_#e04f6e]" />
                <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#f7f3e8]">
                  SONY DSC-WX150 · SHUTTER
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#b8bfd6] transition hover:border-white hover:text-white"
                aria-label="Close camera"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* LCD Viewfinder Frame */}
            <div className="p-4 sm:p-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 border-[#394163] bg-black">
                {/* Live Video */}
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={`h-full w-full -scale-x-100 object-cover transition ${
                    status === 'live' ? 'opacity-100' : 'opacity-0'
                  } ${retroFilter ? 'contrast-[1.08] saturate-[1.12] sepia-[0.14]' : ''}`}
                />

                {/* Captured Photo Preview */}
                {status === 'captured' && photoUrl && (
                  <img
                    src={photoUrl}
                    alt="Captured snapshot from WX150 viewfinder"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}

                {/* Starting / Denied States */}
                {(status === 'starting' || status === 'idle') && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-[#cfd4e6]">
                    <Camera className="h-8 w-8 animate-pulse text-[#ffc93c]" />
                    <p className="font-mono text-xs">Powering up WX150 sensor…</p>
                  </div>
                )}

                {status === 'denied' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                    <AlertCircle className="h-8 w-8 text-[#ffc93c]" />
                    <p className="max-w-xs text-xs leading-relaxed text-[#cfd4e6]">{errorMsg}</p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#ffc93c] px-4 py-2 font-mono text-xs font-extrabold text-[#0d1026]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Open Device Camera / Upload
                    </button>
                  </div>
                )}

                {/* Authentic Sony Cyber-shot LCD HUD */}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-black/45 px-3 py-1.5 font-mono text-[10px] font-bold">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[#ffc93c]">iSCN</span>
                    <span className="text-white">18M 4:3</span>
                    {retroFilter && <span className="text-[#ff9c42]">CCD</span>}
                  </div>
                  <div className="flex items-center gap-2 text-[#4ade80]">
                    <span>{status === 'captured' ? 'REVIEW' : 'STBY'}</span>
                    <span className="inline-block h-2.5 w-5 rounded-[2px] border border-[#4ade80] p-[1px]">
                      <span className="block h-full w-3/4 bg-[#4ade80]" />
                    </span>
                  </div>
                </div>

                {/* Green AF Focus Brackets while live */}
                {status === 'live' && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="relative h-28 w-36">
                      <span className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-[#4ade80]" />
                      <span className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-[#4ade80]" />
                      <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-[#4ade80]" />
                      <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-[#4ade80]" />
                    </div>
                  </div>
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/45 px-3 py-1.5 font-mono text-[10px] text-[#f7f3e8]">
                  <span>1/125 · F3.3 · ISO 400</span>
                  <span className="text-[#ffc93c]">DSC_WX150.JPG</span>
                </div>

                {/* Xenon Shutter Flash */}
                {flash && <div className="pointer-events-none absolute inset-0 bg-white/95" />}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="user"
                onChange={handleFilePick}
                className="hidden"
              />

              {/* Controls: Live Mode vs Captured Mode */}
              {status !== 'captured' ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setRetroFilter((v) => !v)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] font-bold transition ${
                      retroFilter
                        ? 'border-[#ffc93c] bg-[#ffc93c]/15 text-[#ffc93c]'
                        : 'border-white/20 text-[#9aa3c2] hover:text-white'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{retroFilter ? 'CCD Warmth: ON' : 'CCD Warmth: OFF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShutter}
                    disabled={status !== 'live'}
                    className="group flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-[3px] border-[#f7f3e8] bg-[#e04f6e] shadow-[0_0_24px_rgba(224,79,110,0.45)] transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Capture photo"
                    title="Press shutter"
                  >
                    <span className="h-9 w-9 rounded-full border-2 border-white/75 bg-white/20 transition group-active:bg-white/60" />
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 font-mono text-[11px] text-[#cfd4e6] transition hover:border-white hover:text-white"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload</span>
                  </button>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    value={senderNote}
                    onChange={(e) => setSenderNote(e.target.value)}
                    placeholder="Add a quick note (optional)…"
                    className="w-full rounded-xl border border-white/15 bg-[#0d1026] px-3.5 py-2 text-xs text-[#f7f3e8] placeholder-[#7d86a8] focus:border-[#ffc93c] focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 font-mono text-[11px] font-bold text-[#e6eaf5] hover:border-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Retake
                    </button>

                    <button
                      type="button"
                      onClick={handleDownload}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 font-mono text-[11px] font-bold text-[#e6eaf5] hover:border-[#ffc93c] hover:text-[#ffc93c]"
                    >
                      <Download className="h-3.5 w-3.5" /> Save JPG
                    </button>

                    {canWebShare && (
                      <button
                        type="button"
                        onClick={handleNativeShare}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1c9e6c] px-3.5 py-2 font-mono text-[11px] font-bold text-white hover:brightness-110"
                      >
                        <Share2 className="h-3.5 w-3.5" /> Share
                      </button>
                    )}

                    {PHOTO_WEBHOOK_URL ? (
                      <button
                        type="button"
                        onClick={handleSendToWebhook}
                        disabled={sendState === 'sending' || sendState === 'sent'}
                        className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#ffc93c] px-4 py-2 font-mono text-[11px] font-extrabold text-[#0d1026] disabled:opacity-60"
                      >
                        {sendState === 'sent' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Send className="h-3.5 w-3.5" />}
                        {sendState === 'sending' ? 'Sending…' : sendState === 'sent' ? 'Sent!' : 'Send to Ayushmaan'}
                      </button>
                    ) : (
                      <a
                        href={`mailto:${PORTFOLIO.brand.email}?subject=${encodeURIComponent('WX150 Photo from your portfolio')}&body=${encodeURIComponent(`${senderNote ? senderNote + '\n\n' : ''}(Attach the downloaded ${filename} photo before sending!)`)}`}
                        className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[#ffc93c] px-4 py-2 font-mono text-[11px] font-extrabold text-[#0d1026] hover:brightness-105"
                      >
                        <Mail className="h-3.5 w-3.5" /> Email Ayushmaan
                      </a>
                    )}
                  </div>

                  {/* Honest transparency note when static webhook is not wired yet */}
                  {sendMessage ? (
                    <p className={`font-mono text-[11px] ${sendState === 'sent' ? 'text-[#4ade80]' : 'text-[#ff8aa3]'}`}>
                      {sendMessage}
                    </p>
                  ) : !PHOTO_WEBHOOK_URL ? (
                    <p className="font-mono text-[10px] leading-relaxed text-[#9aa3c2]">
                      Static site mode: save/share your snap and attach it via email — automatic 1-click inbox delivery unlocks once you set{' '}
                      <code className="rounded bg-white/10 px-1 py-0.5 text-[#ffc93c]">PHOTO_WEBHOOK_URL</code> in{' '}
                      <code className="rounded bg-white/10 px-1 py-0.5 text-[#cfd4e6]">src/data/portfolio.ts</code>.
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
