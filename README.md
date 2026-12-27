# Ayushmaan Singh — JDM Retro Portfolio

Personal portfolio built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS** — pairing a **16-bit retro pixel-art JDM backdrop** (Midnight Touge & Golden-Hour Hakone) with clean modern typography (`Space Grotesk`, `Caveat`, `Plus Jakarta Sans`, `JetBrains Mono`).

**Live:** https://apex-jdm-portfolio.vercel.app

## Features

- **Image-locked Hero Scene**: Floating callout pins mathematically locked to exact `16:9` landmark pixels (`About`, `Selected Work`, `Journey`, `That's me`, `Working on`, `Graphic Era`) across every desktop aspect ratio.
- **Day / Night Toggle**: Crossfade smoothly between **Midnight Touge** and **Golden-Hour Hakone** scenes (with per-scene pin coordinates).
- **Custom Pixel Mascot**: Interactive transparent pixel-art mascot of Ayushmaan with speech tips & quick access to `Ask`.
- **Ambient Web Audio Music Loop**: Built-in `Play some music` pill powered locally via the Web Audio API — zero external MP3 dependencies.
- **Interactive 7-Stop Journey**: Move a chunky 16-bit pixel JDM coupe across a sunset coastal highway using stamps, buttons, or arrow keys.
- **Template-First Content**: All profile details and social links come from GitHub (`AyushmaanSingh-git`), while projects, experience, journey milestones, and current focus are clean editable template slots.
- **Dynamic Video Slots**: Drop looping `.mp4` files into `public/videos/` and flip `VIDEO_ASSETS` in `src/data/portfolio.ts` to upgrade any still scene to video automatically.

## Quick Customization

Edit one file:

```
src/data/portfolio.ts
```

Swap in your real projects, journey milestones, experience, and optional looping video paths (`VIDEO_ASSETS`).

## Local Development

```bash
npm install
npm run dev
npm run build
```

## Video Slot Filenames

Place looping videos in `public/videos/` and set them in `VIDEO_ASSETS`:

- `public/videos/hero-night.mp4` (16:9)
- `public/videos/hero-day.mp4` (16:9)
- `public/videos/hero-night-mobile.mp4` (9:16)
- `public/videos/journey-bg.mp4` (16:9)
