/**
 * ============================================================================
 *  SINGLE SOURCE OF TRUTH — AYUSHMAAN SINGH
 * ============================================================================
 *  Visual theme: Midnight JDM Touge / Golden-Hour Hakone.
 *  Copy & identity: Authentic to Ayushmaan (B.Tech CSE @ Graphic Era, Dehradun).
 *  Projects, journey stops, experience & "now" sections are clean TEMPLATE
 *  slots ready to be filled in later.
 */

export interface HeroPin {
  id: string
  badge: string
  badgeBg: string
  badgeText: string
  label: string
  pillTag?: string
  pillBg?: string
  pillText?: string
  description: string
  action: 'scroll' | 'music' | 'resume' | 'info'
  target?: string
  desktop: { left: string; top: string; stemHeight?: number; stemDir?: 'down' | 'up'; stemColor: string }
  mobile: { left: string; top: string; stemHeight?: number; stemDir?: 'down' | 'up'; stemColor: string }
}

export interface JourneyStop {
  id: number
  year: string
  shortLabel: string
  gear: string
  location: string
  title: string
  subtitle: string
  description: string
  statLabel: string
  statValue: string
  accent: string
  position: number
}

export interface ProjectItem {
  id: string
  code: string
  title: string
  tagline: string
  category: 'Apps' | 'Systems' | 'Hardware'
  year: string
  role: string
  status: string
  statusColor: string
  accent: string
  stack: string[]
  metrics: { label: string; value: string }[]
  summary: string
  highlights: string[]
  liveUrl: string
  repoUrl: string
  theme: 'wangan' | 'touge' | 'telemetry' | 'garage' | 'drift' | 'spec'
}

export interface ServiceTier {
  id: string
  badge: string
  badgeBg: string
  badgeText: string
  title: string
  turnaround: string
  description: string
  features: string[]
  highlight?: boolean
}

export interface StickyNote {
  id: string
  text: string
  meta: string
  bg: string
  ink: string
  tilt: string
  tapeColor: string
}

export interface FaqEntry {
  question: string
  keywords: string[]
  answer: string
}

/**
 * DROP-IN DYNAMIC VIDEO SLOTS
 * When you generate looping .mp4/.webm clips with Nano Banana / Veo, put them in
 * `public/videos/` with matching names and switch `null` -> `'/videos/...'`!
 * Until then, the site gracefully uses the retro pixel-art stills + live sky layer.
 */
export const VIDEO_ASSETS: {
  heroNight: string | null
  heroDay: string | null
  heroNightMobile: string | null
  journeyBg: string | null
} = {
  heroNight: null,       // e.g. '/videos/hero-night.mp4'
  heroDay: null,         // e.g. '/videos/hero-day.mp4'
  heroNightMobile: null, // e.g. '/videos/hero-night-mobile.mp4'
  journeyBg: null,       // e.g. '/videos/journey-bg.mp4'
}

/**
 * OPTIONAL DROP-IN 3D MODEL (.glb / .gltf)
 * Put your sculpted 3D mesh at `public/models/ayushmaan.glb` (e.g. from Blender,
 * Meshy, or Tripo) and set this to '/models/ayushmaan.glb' to upgrade the Hero
 * centerpiece automatically to a full 360° rotatable Three.js mesh.
 */
export const HERO_MODEL_GLB_URL: string | null = null

/**
 * OPTIONAL PHOTO SUBMISSION WEBHOOK (for the Sony DSC-WX150 Shutter Modal)
 * Static sites cannot silently send emails without a backend. To enable 1-click
 * automatic delivery when visitors snap a photo, deploy a Vercel API route
 * (e.g. '/api/send-photo') or connect Formspree / Web3Forms / Cloudinary and
 * paste its HTTPS endpoint here. While `null`, visitors can Save JPG, Share, or
 * attach via mailto directly.
 */
export const PHOTO_WEBHOOK_URL: string | null = null

export const PORTFOLIO = {
  brand: {
    name: 'Ayushmaan Singh',
    driverHandle: '@AyushmaanSingh-git',
    greeting: 'Graphic Era, Dehradun',
    headlineTop: 'Ayushmaan Singh',
    headlineBottomPrefix: 'B.Tech CSE,',
    headlineHighlight: 'first year',
    subheadLead: 'First-year B.Tech CSE student at Graphic Era, Dehradun. Learning',
    subheadUnderline1: 'C and Python',
    subheadMid: ', building small software tools, and shooting',
    subheadUnderline2: 'vintage Sony CCD cameras',
    subheadEnd: '',
    ctaLabel: 'View work',
    email: 'singh.ayushmaan.2008@gmail.com',
    location: 'Dehradun | Varanasi',
    availability: 'B.Tech CSE · Graphic Era, Dehradun',
    timezone: 'Asia/Kolkata',
  },

  socials: [
    { label: 'GitHub', href: 'https://github.com/AyushmaanSingh-git', handle: '@AyushmaanSingh-git' },
    { label: 'Instagram', href: 'https://www.instagram.com/teen.spiritphase/', handle: '@teen.spiritphase' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ayushmaan-singh-73b710301', handle: 'in/ayushmaan-singh-73b710301' },
    { label: 'Spotify', href: 'https://open.spotify.com/user/omq8jo4qm276n3a16tf1s8ecf?si=ca8eeda23ccc4a31', handle: 'Spotify' },
  ],

  /** Interactive floating callout pins anchored to the illustrated JDM backdrop */
  heroPins: [
    {
      id: 'about',
      badge: 'A',
      badgeBg: '#e99824',
      badgeText: '#ffffff',
      label: 'About',
      description: 'Home base — 1st-year B.Tech CSE student between Dehradun and Varanasi.',
      action: 'scroll',
      target: '#story',
      desktop: { left: '16.5%', top: '39.5%', stemHeight: 36, stemDir: 'down', stemColor: '#e99824' },
      mobile: { left: '4%', top: '44%', stemHeight: 16, stemDir: 'down', stemColor: '#e99824' },
    },
    {
      id: 'stops',
      badge: '07',
      badgeBg: '#ffc93c',
      badgeText: '#0d1026',
      label: 'Journey',
      pillTag: 'Template',
      pillBg: '#27315e',
      pillText: '#f7f3e8',
      description: 'The road ahead — 7 milestone template slots ready for your real timeline.',
      action: 'scroll',
      target: '#journey',
      desktop: { left: '15.8%', top: '78.2%', stemHeight: 32, stemDir: 'down', stemColor: '#ffc93c' },
      mobile: { left: '42%', top: '44%', stemHeight: 16, stemDir: 'down', stemColor: '#ffc93c' },
    },
    {
      id: 'me',
      badge: '★',
      badgeBg: '#0d1026',
      badgeText: '#ffc93c',
      label: "That's me",
      description: 'Ayushmaan Singh — B.Tech CSE @ Graphic Era, Dehradun.',
      action: 'scroll',
      target: '#story',
      desktop: { left: '69%', top: '61.5%', stemHeight: 38, stemDir: 'down', stemColor: '#ffc93c' },
      mobile: { left: '54%', top: '53%', stemHeight: 18, stemDir: 'down', stemColor: '#ffc93c' },
    },
    {
      id: 'builds',
      badge: 'W',
      badgeBg: '#1ea68f',
      badgeText: '#ffffff',
      label: 'Selected Work',
      pillTag: 'Template',
      pillBg: '#1ea68f',
      pillText: '#ffffff',
      description: 'The white AE86 spot — 6 clean project template slots waiting for your builds.',
      action: 'scroll',
      target: '#work',
      desktop: { left: '31.8%', top: '58.2%', stemHeight: 28, stemDir: 'down', stemColor: '#1ea68f' },
      mobile: { left: '7%', top: '53%', stemHeight: 16, stemDir: 'down', stemColor: '#1ea68f' },
    },
    {
      id: 'now',
      badge: 'NW',
      badgeBg: '#b83752',
      badgeText: '#ffffff',
      label: 'Working on',
      pillTag: 'TBD',
      pillBg: '#b83752',
      pillText: '#ffffff',
      description: 'Active bay — template slot for whatever you are working on right now.',
      action: 'scroll',
      target: '#experience',
      desktop: { left: '81.2%', top: '69.5%', stemHeight: 34, stemDir: 'down', stemColor: '#d94865' },
      mobile: { left: '47%', top: '65%', stemHeight: 18, stemDir: 'up', stemColor: '#d94865' },
    },
    {
      id: 'stack',
      badge: 'GE',
      badgeBg: '#5b52c4',
      badgeText: '#ffffff',
      label: 'Graphic Era',
      pillTag: 'CSE',
      pillBg: '#5b52c4',
      pillText: '#ffffff',
      description: 'Campus landmark — 1st-year B.Tech CSE undergrad. Core focus: C & Python.',
      action: 'resume',
      desktop: { left: '90%', top: '44%', stemHeight: 38, stemDir: 'down', stemColor: '#7c73e6' },
      mobile: { left: '5%', top: '65%', stemHeight: 16, stemDir: 'up', stemColor: '#7c73e6' },
    },
    {
      id: 'music',
      badge: '♪',
      badgeBg: '#7367d8',
      badgeText: '#ffffff',
      label: 'Play some music',
      description: 'Late-night ambient synth loop powered locally by Web Audio API.',
      action: 'music',
      desktop: { left: '50%', top: '78%', stemHeight: 0, stemDir: 'down', stemColor: '#988ef5' },
      mobile: { left: '20%', top: '74%', stemHeight: 14, stemDir: 'down', stemColor: '#988ef5' },
    },
  ] satisfies HeroPin[],

  story: {
    eyebrow: 'About',
    segments: [
      { text: 'First-year ', hl: null },
      { text: 'B.Tech CSE student at Graphic Era', hl: 'accent' },
      { text: ', building native macOS apps, zero-dependency web games, and ', hl: null },
      { text: 'C and Python', hl: 'accent' },
      { text: ' projects — plus hands-on DIY electronics and Sony CCD cameras, split between ', hl: null },
      { text: 'Dehradun and Varanasi', hl: null },
      { text: '.', hl: null },
    ],
    stickyNotes: [
      {
        id: 'note-1',
        text: 'Self-studying 2nd-semester C (TCS 201: functions, recursion, storage classes) while refining Sony-Memories-Mac and WhatWeUpTo.',
        meta: 'Now · Dec 2026',
        bg: '#11141c',
        ink: '#eef0f5',
        tilt: '',
        tapeColor: 'transparent',
      },
      {
        id: 'note-2',
        text: 'GEU 1st-semester highlights: MUN delegate (Ministry of Road Transport), Market Mayhem, 1-hour video ad sprint, Valorant tournament, participation certificates.',
        meta: 'Campus · 2026',
        bg: '#11141c',
        ink: '#eef0f5',
        tilt: '',
        tapeColor: 'transparent',
      },
      {
        id: 'note-3',
        text: 'Off the clock: Sony DSC-WX150 & W110, two-wheeler upkeep, physics, gym (PPL/Upper), cinema, and scale models.',
        meta: 'Off hours',
        bg: '#11141c',
        ink: '#eef0f5',
        tilt: '',
        tapeColor: 'transparent',
      },
    ] satisfies StickyNote[],
  },

  journey: {
    eyebrow: 'Gearbox',
    titlePrefix: 'Milestones across',
    titleHighlight: 'seven gears',
    subtitle: 'Scroll to shift from May 2026 through December 2026.',
    stops: [
      {
        id: 1,
        year: '1st gear',
        shortLabel: '1st',
        gear: '1st',
        location: 'Varanasi',
        title: 'Sunbeam School Lahartara',
        subtitle: 'May 2026',
        description:
          'Completed Class 12 (CBSE, PCM) and opened GitHub (AyushmaanSingh-git) to track upcoming engineering projects.',
        statLabel: 'Gear',
        statValue: '1st',
        accent: '#e8b84b',
        position: 10,
      },
      {
        id: 2,
        year: '2nd gear',
        shortLabel: '2nd',
        gear: '2nd',
        location: 'Dehradun',
        title: 'Joined Graphic Era University',
        subtitle: 'Aug 2026',
        description:
          'Started B.Tech CSE (Core) and daily-drove a dual-boot Ubuntu 26.04 + Windows setup for C programming.',
        statLabel: 'Gear',
        statValue: '2nd',
        accent: '#e8b84b',
        position: 23,
      },
      {
        id: 3,
        year: '3rd gear',
        shortLabel: '3rd',
        gear: '3rd',
        location: 'GEU · Dehradun',
        title: 'Code repos and campus sprints',
        subtitle: 'Aug 2026',
        description:
          'Launched First-Year-C and First-Year-Python. Represented the Ministry of Road Transport at MUN and joined Market Mayhem and a 1-hour video ad sprint.',
        statLabel: 'Gear',
        statValue: '3rd',
        accent: '#e8b84b',
        position: 36,
      },
      {
        id: 4,
        year: '4th gear',
        shortLabel: '4th',
        gear: '4th',
        location: 'Dehradun',
        title: 'Python PBL and hardware lab',
        subtitle: 'Oct – Nov 2026',
        description:
          'Led the Restaurant Ordering & Sales System in Python and built a standalone Arduino ultrasonic intruder alert after prototyping an ESP8266 + Telegram bot.',
        statLabel: 'Gear',
        statValue: '4th',
        accent: '#e8b84b',
        position: 49,
      },
      {
        id: 5,
        year: '5th gear',
        shortLabel: '5th',
        gear: '5th',
        location: 'Dehradun',
        title: 'Semester 1 wrap and Mac switch',
        subtitle: 'Dec 2026',
        description:
          'Wrapped 1st-semester exams, earned GEU participation certificates, competed in TEC Phase 3 Valorant, and repurposed a 512 GB laptop SSD for macOS.',
        statLabel: 'Gear',
        statValue: '5th',
        accent: '#e8b84b',
        position: 62,
      },
      {
        id: 6,
        year: '6th gear',
        shortLabel: '6th',
        gear: '6th',
        location: 'Apple Silicon',
        title: 'Shipped three apps in one week',
        subtitle: 'Late Dec 2026',
        description:
          'Built Sony-Memories-Mac (SwiftUI + FFmpeg/ExifTool), WhatWeUpTo (Liquid Glass + Apple Intelligence), and SussyBaka (zero-dependency WebSockets).',
        statLabel: 'Gear',
        statValue: '6th',
        accent: '#e8b84b',
        position: 75,
      },
      {
        id: 7,
        year: 'Overdrive',
        shortLabel: 'OD',
        gear: 'OD',
        location: 'Dehradun | Varanasi',
        title: '2nd-semester prep and polish',
        subtitle: 'Now',
        description:
          'Self-studying intermediate C (TCS 201), iterating on Sony-Memories-Mac and WhatWeUpTo, and shipping this portfolio.',
        statLabel: 'Gear',
        statValue: 'OD',
        accent: '#e8b84b',
        position: 86,
      },
    ] satisfies JourneyStop[],
  },

  work: {
    eyebrow: 'Selected work',
    titlePrefix: 'Projects and builds',
    titleHighlight: 'so far',
    subtitle: 'Personal software, native macOS utilities, web apps, and DIY electronics built in year one.',
    categories: ['All', 'Apps', 'Systems', 'Hardware'] as const,
    projects: [
      {
        id: 'sony-memories-mac',
        code: '01',
        title: 'Sony-Memories-Mac',
        tagline: 'Native macOS PlayMemories Home replacement for Sony DSC-WX150: incremental imports, EXIF date sorting, and lossless 50p AVCHD to MP4 rewrapping.',
        category: 'Apps',
        year: '2026',
        role: 'Solo developer',
        status: 'In progress',
        statusColor: '#e8b84b',
        accent: '#e8b84b',
        stack: ['SwiftUI', 'FFmpeg', 'ExifTool', 'Xcode'],
        metrics: [
          { label: 'Dedupe', value: 'SHA-256' },
          { label: 'AVCHD', value: '50p copy' },
          { label: 'Platform', value: 'macOS' },
        ],
        summary:
          'Replaces Sony’s discontinued PlayMemories Home on Apple Silicon Macs without bloated libraries or re-encoding. Auto-detects SD cards via NSWorkspace, tracks imports in a local JSON manifest, sorts shots into YYYY/YYYY-MM-DD folders, and remuxes .MTS clips losslessly with FFmpeg.',
        highlights: [
          'Partial SHA-256 + filename + byte-size manifest prevents duplicate imports across sessions',
          'Remuxes 50 fps AVCHD .MTS/.m2ts to .mp4 with zero video re-encoding and faststart metadata',
          'Includes Dry Run preview mode and live Homebrew FFmpeg/ExifTool health checks',
        ],
        liveUrl: 'https://github.com/AyushmaanSingh-git/Sony-Memories-Mac',
        repoUrl: 'https://github.com/AyushmaanSingh-git/Sony-Memories-Mac',
        theme: 'wangan',
      },
      {
        id: 'whatweupto',
        code: '02',
        title: 'WhatWeUpTo',
        tagline: 'macOS Liquid Glass app and companion Web PWA turning noisy WhatsApp class groups into a read-to-clear checklist.',
        category: 'Apps',
        year: '2026',
        role: 'Solo developer',
        status: 'Active',
        statusColor: '#e8b84b',
        accent: '#e8b84b',
        stack: ['SwiftUI', 'Apple Intelligence', 'Gemini', 'PWA'],
        metrics: [
          { label: 'Filter', value: '2-stage' },
          { label: 'Default AI', value: 'On-device' },
          { label: 'Clients', value: 'Mac + Web' },
        ],
        summary:
          'Filters out spam, memes, and banter from Official and Unofficial college WhatsApp groups while pulling out postponed quizzes, rescheduled labs, and Drive links. Runs locally via Apple FoundationModels by default with optional Gemini, OpenAI, or Claude support.',
        highlights: [
          'Local rule filter removes media spam and banter before AI extraction runs',
          'Read-to-clear checklist moves completed notices to Seen without auto-deleting unread items',
          'Sandboxed folder-only Mac sync with companion phone Web UI served over LAN',
        ],
        liveUrl: 'https://github.com/AyushmaanSingh-git/WhatWeUpTo',
        repoUrl: 'https://github.com/AyushmaanSingh-git/WhatWeUpTo',
        theme: 'garage',
      },
      {
        id: 'sussybaka',
        code: '03',
        title: 'SussyBaka',
        tagline: 'Zero-install, zero-dependency multiplayer bluff and imposter party game built for phones with raw WebSockets.',
        category: 'Apps',
        year: '2026',
        role: 'Solo developer',
        status: 'Completed',
        statusColor: '#4cc38a',
        accent: '#e8b84b',
        stack: ['Node.js', 'JavaScript', 'WebSockets', 'CSS'],
        metrics: [
          { label: 'Deps', value: '0' },
          { label: 'Protocol', value: 'RFC 6455' },
          { label: 'Modes', value: '2' },
        ],
        summary:
          'Browser party game requiring no accounts or installs: friends scan a QR code or open a 4-letter room code on the same Wi-Fi to play Secret Word or Fake Prompt. Built with a hand-written RFC 6455 WebSocket server, server-authoritative timers, and anti-peek player snapshots.',
        highlights: [
          'Custom RFC 6455 WebSocket server (server/ws.js) handling upgrades, frames, masking, and heartbeats',
          'Personalized per-player snapshots withhold imposter identity and hidden prompts from DevTools',
          'Supports custom packs synced live over WebSocket, practice bots, reconnect tokens, and tests',
        ],
        liveUrl: 'https://github.com/AyushmaanSingh-git/SussyBaka',
        repoUrl: 'https://github.com/AyushmaanSingh-git/SussyBaka',
        theme: 'spec',
      },
      {
        id: 'restaurant-system',
        code: '04',
        title: 'Restaurant Ordering & Sales System',
        tagline: 'First-semester Python PBL app for menu categories, customer orders, billing, persistent logs, and Matplotlib charts.',
        category: 'Systems',
        year: '2026',
        role: 'Team lead and lead developer',
        status: 'Completed',
        statusColor: '#4cc38a',
        accent: '#e8b84b',
        stack: ['Python', 'OOP', 'CSV / File I/O', 'Matplotlib'],
        metrics: [
          { label: 'Course', value: 'PCS 154' },
          { label: 'Modules', value: '5' },
          { label: 'Stars', value: '1' },
        ],
        summary:
          'Multi-module Python application designed for the 1st-semester Project-Based Learning course at Graphic Era. Covers OOP class inheritance (FoodItem, MainCourse, Beverage, Dessert), interactive billing with exception handling, persistent order records, and sales trend plots.',
        highlights: [
          'Polymorphic menu hierarchy using inheritance, dictionaries, sets, and tuples',
          'Defensive order and billing flow with try/except validation for invalid items and quantities',
          'Led architecture, implementation, synopsis documentation, testing, and GitHub management',
        ],
        liveUrl: 'https://github.com/AyushmaanSingh-git/restaurant-management-system',
        repoUrl: 'https://github.com/AyushmaanSingh-git/restaurant-management-system',
        theme: 'telemetry',
      },
      {
        id: 'ultrasonic-alert',
        code: '05',
        title: 'Ultrasonic & IoT Intruder Alert',
        tagline: 'Standalone Arduino Uno proximity alarm, evolved from an ESP8266 NodeMCU + Telegram Bot motion-alert prototype.',
        category: 'Hardware',
        year: '2026',
        role: 'Hardware builder',
        status: 'Completed',
        statusColor: '#4cc38a',
        accent: '#e8b84b',
        stack: ['Arduino Uno', 'ESP8266', 'HC-SR501', 'Telegram API'],
        metrics: [
          { label: 'Power', value: '18650' },
          { label: 'Bot', value: 'Telegram' },
          { label: 'Lab demo', value: 'Standalone' },
        ],
        summary:
          'Started as a wireless ESP8266 NodeMCU prototype pairing an HC-SR501 PIR sensor and 18650 Li-ion power to fire real-time alerts via spyalertgeu_bot on Telegram. Finalized as a reliable standalone Arduino Uno + ultrasonic sensor + buzzer unit for electronics lab demonstration.',
        highlights: [
          'Wireless ESP8266 prototype delivered instant Telegram motion notifications',
          'Pivoted to a self-contained Arduino Uno ultrasonic build for zero-Wi-Fi lab reliability',
          'Hands-on circuit wiring, sensor calibration, and lithium-ion power troubleshooting',
        ],
        liveUrl: 'https://github.com/AyushmaanSingh-git',
        repoUrl: 'https://github.com/AyushmaanSingh-git',
        theme: 'drift',
      },
      {
        id: 'cs-codebases',
        code: '06',
        title: 'First-Year C & Python Codebases',
        tagline: 'Topic-organized public repositories documenting first-year CSE coursework, labs, and practice programs.',
        category: 'Systems',
        year: '2026',
        role: 'Author',
        status: 'Ongoing',
        statusColor: '#e8b84b',
        accent: '#e8b84b',
        stack: ['C', 'Python', 'Git', 'GCC'],
        metrics: [
          { label: 'Repos', value: '2' },
          { label: 'Courses', value: 'TCS 101/154' },
          { label: 'Prep', value: 'TCS 201' },
        ],
        summary:
          'Public repositories (First-Year-C and First-Year-Python) structured by topic with granular commits covering control flow, loops, arrays, strings, functions, recursion, modules, exception handling, and OOP.',
        highlights: [
          'First-Year-Python tracks 8 topic modules from basics through OOP and file handling',
          'First-Year-C follows standard ANSI C compiled with GCC on Linux and macOS',
          'Currently expanding with 2nd-semester TCS 201 intermediate C practice',
        ],
        liveUrl: 'https://github.com/AyushmaanSingh-git/First-Year-Python',
        repoUrl: 'https://github.com/AyushmaanSingh-git/First-Year-C',
        theme: 'touge',
      },
    ] satisfies ProjectItem[],
  },

  services: {
    eyebrow: 'Now and campus',
    titlePrefix: 'What I am',
    titleHighlight: 'working on',
    subtitle: 'Current study focus, campus activities, and system setups from year one.',
    barLabel: 'Current focus',
    barCta: 'Contact',
    tiers: [
      {
        id: 'tier-1',
        badge: 'Now',
        badgeBg: '#1a1e28',
        badgeText: '#e8b84b',
        title: 'Current focus',
        turnaround: 'Dec 2026',
        description: 'Preparing ahead of 2nd semester while polishing existing macOS utilities.',
        features: [
          'Self-studying TCS 201 intermediate C (functions, recursion, storage classes)',
          'Iterating on Sony-Memories-Mac for DSC-WX150 offload workflows',
          'Refining WhatWeUpTo local filtering and PWA sync',
          'Deepening core CS and SwiftUI fundamentals',
        ],
      },
      {
        id: 'tier-2',
        badge: 'Campus',
        badgeBg: '#1a1e28',
        badgeText: '#eef0f5',
        title: 'Competitions and activities',
        turnaround: '2026',
        description: 'First-semester participation across policy, business, creative, and gaming events at GEU.',
        highlight: true,
        features: [
          'MUN delegate — Ministry of Road Transport & Urban Development (Aug 2026)',
          'Market Mayhem simulation and 1-hour video ad sprint (Aug 2026)',
          'College arm wrestling (Oct 2026) and TEC Phase 3 Valorant (Dec 2026)',
          'GEU participation certificates (Dec 2026)',
        ],
      },
      {
        id: 'tier-3',
        badge: 'Systems',
        badgeBg: '#1a1e28',
        badgeText: '#a3a9b8',
        title: 'Dev environment and hardware',
        turnaround: 'Daily',
        description: 'Practical rigs across macOS, Linux, and microcontrollers.',
        features: [
          'MacBook Air (Apple Silicon) with Xcode and Antigravity CLI tooling',
          'Dual-boot Ubuntu 26.04 + Windows setup used for C development',
          'Salvaged 512 GB laptop SSD repurposed into an external macOS drive',
          'Arduino Uno, ESP8266 NodeMCU, and sensor prototyping bench',
        ],
      },
      {
        id: 'tier-4',
        badge: 'Beyond code',
        badgeBg: '#1a1e28',
        badgeText: '#a3a9b8',
        title: 'Community and tinkering',
        turnaround: 'Ongoing',
        description: 'Hands-on interests outside lectures and terminals.',
        features: [
          'Google Maps Local Guide submitting verified location updates',
          'Two-wheeler maintenance (Activa 6G, Classic 350, CB350 RS)',
          'Vintage Sony Cyber-shot CCD shooting (DSC-WX150 & W110)',
          'Structured PPL / Upper strength training and football',
        ],
      },
    ] satisfies ServiceTier[],
  },

  /** Real toolkit items verified from master brief + GitHub repos */
  toolkit: [
    { abbr: 'C', name: 'C', color: '#e8b84b', bg: '#1a1e28', note: 'TCS 101/201 core programming and GCC' },
    { abbr: 'Py', name: 'Python', color: '#e8b84b', bg: '#1a1e28', note: 'OOP, NumPy, Pandas, Matplotlib' },
    { abbr: 'Sw', name: 'SwiftUI', color: '#a3a9b8', bg: '#1a1e28', note: 'Sony-Memories-Mac and WhatWeUpTo' },
    { abbr: 'JS', name: 'JavaScript', color: '#a3a9b8', bg: '#1a1e28', note: 'SussyBaka and interactive web UIs' },
    { abbr: 'Nd', name: 'Node.js', color: '#a3a9b8', bg: '#1a1e28', note: 'Custom RFC 6455 WebSocket server' },
    { abbr: 'FF', name: 'FFmpeg', color: '#a3a9b8', bg: '#1a1e28', note: 'Lossless 50p AVCHD to MP4 remuxing' },
    { abbr: 'Ex', name: 'ExifTool', color: '#a3a9b8', bg: '#1a1e28', note: 'EXIF capture date organization' },
    { abbr: 'Ar', name: 'Arduino', color: '#a3a9b8', bg: '#1a1e28', note: 'Uno ultrasonic alarm & ESP8266 IoT' },
    { abbr: 'Gt', name: 'Git', color: '#a3a9b8', bg: '#1a1e28', note: 'Structured repos and granular commits' },
    { abbr: 'Xc', name: 'Xcode', color: '#a3a9b8', bg: '#1a1e28', note: 'Native Apple Silicon development' },
    { abbr: 'VS', name: 'VS Code', color: '#a3a9b8', bg: '#1a1e28', note: 'Primary cross-language editor' },
    { abbr: 'Lx', name: 'Linux', color: '#a3a9b8', bg: '#1a1e28', note: 'Dual-boot Ubuntu 26.04 C workflow' },
  ],

  /** Template-friendly approach flow for the scroll-drawn S-curve road */
  process: [
    { step: '01', title: 'Spot the annoyance', text: 'Start with a real small problem worth fixing — skip bloated specs.' },
    { step: '02', title: 'Build the core', text: 'Get a clean working prototype running fast in C, Python, or the browser.' },
    { step: '03', title: 'Test in the wild', text: 'Use it myself, break edge cases, and keep trimming what feels clunky.' },
    { step: '04', title: 'Polish the feel', text: 'Dial in layout, speed, and micro-details until it feels effortless.' },
    { step: '05', title: 'Ship & keep tuning', text: 'Push to GitHub, deploy live, and iterate as I learn something better.' },
  ],

  /** Real personal touches from Ayushmaan's GitHub README afterhours.svg */
  offHours: {
    music: ['Radiohead', 'Nirvana', 'Arctic Monkeys', 'Pritam', 'Chaar Diwari', 'Arpit Bala'],
    cinema: ['Fight Club', 'Whiplash', 'Taxi Driver', 'Being John Malkovich', 'Kohrra'],
    cameras: ['Sony DSC-WX150', 'Sony DSC-W110', 'Vintage CCD'],
    garage: ['Activa 6G', 'Classic 350', 'CB350 RS', 'Scale models'],
    games: ['GTA IV & V', 'Subnautica', 'Heavy Rain', 'Life is Strange', 'DBZ FighterZ', 'Valorant'],
    routine: 'Gym (PPL / Upper, 4–5×/wk) · Football · Home cooking',
  },

  resume: {
    name: 'Ayushmaan Singh',
    title: 'First-Year B.Tech CSE Student · Graphic Era University, Dehradun',
    summary:
      'First-year B.Tech Computer Science & Engineering student (Aug 2026 – present) building native macOS SwiftUI tools, zero-dependency web apps, C/Python coursework projects, and Arduino/ESP8266 electronics prototypes.',
    experience: [
      {
        period: 'Aug 2026 — Present',
        role: 'B.Tech CSE (Core) & Independent Builder',
        org: 'Graphic Era Deemed University, Dehradun',
        bullets: [
          'Completed 1st semester: C Programming (TCS 101), Python Programming (TCS 104/PCS 154), Basic Electronics, Engineering Maths, and AutoCAD.',
          'Built Sony-Memories-Mac (SwiftUI + FFmpeg/ExifTool), WhatWeUpTo (macOS Liquid Glass + Apple Intelligence), and SussyBaka (RFC 6455 WebSocket game).',
          'Team Lead & Lead Developer for the Python Restaurant Ordering & Sales System; built Arduino Uno ultrasonic intruder alert (prototyped with ESP8266 + Telegram bot).',
        ],
      },
      {
        period: 'Aug — Dec 2026',
        role: 'Campus Activities & Competitions',
        org: 'Graphic Era University, Dehradun',
        bullets: [
          'MUN Delegate — Ministry of Road Transport and Urban Development (social media regulation debate).',
          'Competed in Market Mayhem business simulation, 1-hour video ad sprint, arm wrestling tournament, and TEC Phase 3 Valorant; earned GEU participation certificates.',
        ],
      },
      {
        period: 'Graduated 2026',
        role: 'Senior Secondary (Class 12, CBSE · PCM)',
        org: 'Sunbeam School Lahartara, Varanasi',
        bullets: [
          'Built foundational interest in programming, physics, electromagnetism, and hands-on mechanics.',
        ],
      },
    ],
    skills: [
      'C',
      'Python',
      'SwiftUI',
      'JavaScript',
      'Node.js',
      'FFmpeg',
      'ExifTool',
      'Arduino / ESP8266',
      'NumPy / Pandas / Matplotlib',
      'Git',
      'Xcode',
      'Linux (Ubuntu)',
    ],
    favoriteCars: ['Sony DSC-WX150 & W110', 'Two-wheeler mechanics', 'Physics & EM', 'Gym & football'],
  },

  faqs: [
    {
      question: 'What have you built so far?',
      keywords: ['build', 'project', 'work', 'app', 'repo', 'sony', 'whatweupto', 'sussybaka', 'restaurant', 'arduino'],
      answer:
        'Sony-Memories-Mac (SwiftUI + FFmpeg/ExifTool offload tool for DSC-WX150), WhatWeUpTo (macOS Liquid Glass WhatsApp checklist app + PWA), SussyBaka (zero-dependency WebSocket party game), Restaurant Ordering & Sales System (Python OOP + Matplotlib), and an Arduino/ESP8266 ultrasonic & Telegram intruder alert.',
    },
    {
      question: 'Where can I find your links?',
      keywords: ['link', 'github', 'insta', 'instagram', 'linkedin', 'spotify', 'email', 'social', 'contact'],
      answer:
        'GitHub: github.com/AyushmaanSingh-git · LinkedIn: in/ayushmaan-singh-73b710301 · Instagram: @teen.spiritphase · Email: singh.ayushmaan.2008@gmail.com · Spotify is linked under Contact / Off the clock.',
    },
    {
      question: 'What are you studying right now?',
      keywords: ['stack', 'tech', 'study', 'college', 'graphic era', 'code', 'language', 'c', 'python', 'now'],
      answer:
        'First-year B.Tech CSE (Core) at Graphic Era, Dehradun. Finished 1st semester (C, Python, Basic Electronics, Maths, AutoCAD) and currently self-studying TCS 201 intermediate C (functions, recursion, storage classes) while refining Sony-Memories-Mac and WhatWeUpTo.',
    },
    {
      question: 'What do you do outside code?',
      keywords: ['jdm', 'car', 'theme', 'hobby', 'camera', 'ccd', 'music', 'bike', 'gym', 'game'],
      answer:
        'Shooting vintage Sony CCD cameras (DSC-WX150 & W110), two-wheeler maintenance (Activa 6G, Classic 350, CB350 RS), physics and electromagnetism, PPL/Upper gym training, football, gaming, cinema, and music.',
    },
  ] satisfies FaqEntry[],
}
