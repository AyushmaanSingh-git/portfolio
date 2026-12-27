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
  category: 'Apps' | 'Systems' | 'Experiments'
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
    name: 'AYUSHMAAN SINGH',
    driverHandle: '@AyushmaanSingh-git',
    greeting: 'hey, Ayushmaan here',
    headlineTop: 'Learning fast, building',
    headlineBottomPrefix: 'things that actually',
    headlineHighlight: 'work.',
    subheadLead: '1st-year B.Tech CSE undergrad at Graphic Era, Dehradun. Mastering',
    subheadUnderline1: 'C and Python',
    subheadMid: ', exploring',
    subheadUnderline2: 'software & sharp tools',
    subheadEnd: '.',
    ctaLabel: 'See my work',
    email: 'singh.ayushmaan.2008@gmail.com',
    location: 'Dehradun | Varanasi',
    availability: 'Template mode · Projects & experience coming soon',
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
    eyebrow: 'HOW I GOT HERE',
    segments: [
      { text: 'I’m a 1st-year ', hl: null },
      { text: 'B.Tech CSE undergrad at Graphic Era', hl: 'hl-blue' },
      { text: ', currently focused on mastering the fundamentals of ', hl: null },
      { text: 'C and Python', hl: 'hl-amber-line' },
      { text: '. I like building clean, practical software — starting small, learning by shipping, and keeping the details sharp. Just a personal site in a ', hl: null },
      { text: 'late-night JDM aesthetic', hl: 'hl-crimson' },
      { text: ' — between ', hl: null },
      { text: 'Dehradun and Varanasi', hl: 'hl-indigo' },
      { text: '.', hl: null },
    ],
    stickyNotes: [
      {
        id: 'note-1',
        text: '[Add what you are currently learning or building right now.]',
        meta: 'NOW // TEMPLATE',
        bg: '#f7e58b',
        ink: '#1f233b',
        tilt: '-rotate-2',
        tapeColor: 'rgba(255,255,255,0.52)',
      },
      {
        id: 'note-2',
        text: '[Add your real project wins, stats, or milestones here later.]',
        meta: 'EXPERIENCE // TEMPLATE',
        bg: '#f5b8bd',
        ink: '#241826',
        tilt: 'rotate-1',
        tapeColor: 'rgba(255,255,255,0.48)',
      },
      {
        id: 'note-3',
        text: 'Off the clock: vintage CCD cameras, late-night playlists, cinema & die-cast cars.',
        meta: 'OFF HOURS',
        bg: '#bce8e0',
        ink: '#10282c',
        tilt: '-rotate-1',
        tapeColor: 'rgba(255,255,255,0.55)',
      },
    ] satisfies StickyNote[],
  },

  journey: {
    eyebrow: 'THE GEARBOX (TEMPLATE)',
    titlePrefix: 'Shift through the chapters,',
    titleHighlight: 'one gear at a time.',
    subtitle: '7 editable milestone gears synced directly to your scroll — keep scrolling to climb from 1st Gear through Overdrive.',
    stops: [
      {
        id: 1,
        year: '1ST GEAR',
        shortLabel: '1st',
        gear: '1ST',
        location: '[City / Place]',
        title: '[Milestone 01 title]',
        subtitle: '[Date or short subtitle]',
        description:
          'Template slot — add where your story started (school, first computer, or first line of code).',
        statLabel: 'GEAR',
        statValue: '1ST · LAUNCH',
        accent: '#ffc93c',
        position: 10,
      },
      {
        id: 2,
        year: '2ND GEAR',
        shortLabel: '2nd',
        gear: '2ND',
        location: '[City / Place]',
        title: '[Milestone 02 title]',
        subtitle: '[Date or short subtitle]',
        description:
          'Template slot — add an early project, curiosity, or milestone whenever you are ready.',
        statLabel: 'GEAR',
        statValue: '2ND · BUILD',
        accent: '#1ea68f',
        position: 23,
      },
      {
        id: 3,
        year: '3RD GEAR',
        shortLabel: '3rd',
        gear: '3RD',
        location: '[City / Place]',
        title: '[Milestone 03 title]',
        subtitle: '[Date or short subtitle]',
        description:
          'Template slot — drop in a turning point, event, or creative project you want to remember.',
        statLabel: 'GEAR',
        statValue: '3RD · PULL',
        accent: '#6157c4',
        position: 36,
      },
      {
        id: 4,
        year: '4TH GEAR',
        shortLabel: '4th',
        gear: '4TH',
        location: 'Dehradun',
        title: '[Milestone 04 title]',
        subtitle: '[Date or short subtitle]',
        description:
          'Template slot — add a Graphic Era / 1st-year B.Tech CSE chapter or club milestone later.',
        statLabel: 'GEAR',
        statValue: '4TH · CAMPUS',
        accent: '#e99824',
        position: 49,
      },
      {
        id: 5,
        year: '5TH GEAR',
        shortLabel: '5th',
        gear: '5TH',
        location: '[Location]',
        title: '[Milestone 05 title]',
        subtitle: '[Date or short subtitle]',
        description:
          'Template slot — highlight a favorite project, hackathon, or learning sprint here.',
        statLabel: 'GEAR',
        statValue: '5TH · SHIP',
        accent: '#3165ad',
        position: 62,
      },
      {
        id: 6,
        year: '6TH GEAR',
        shortLabel: '6th',
        gear: '6TH',
        location: '[Location]',
        title: '[Milestone 06 title]',
        subtitle: '[Date or short subtitle]',
        description:
          'Template slot — add recent work, open-source contributions, or experience here.',
        statLabel: 'GEAR',
        statValue: '6TH · CRUISE',
        accent: '#b83752',
        position: 75,
      },
      {
        id: 7,
        year: 'OVERDRIVE',
        shortLabel: 'OD',
        gear: 'OD',
        location: 'Dehradun | Varanasi',
        title: '[Currently working on…]',
        subtitle: '[Add current focus later]',
        description:
          'Template slot — update this with whatever project, skill, or goal you are actively focused on.',
        statLabel: 'GEAR',
        statValue: 'OD · NOW',
        accent: '#ffc93c',
        position: 86,
      },
    ] satisfies JourneyStop[],
  },

  work: {
    eyebrow: 'SELECTED WORK (TEMPLATE)',
    titlePrefix: 'Projects & builds,',
    titleHighlight: 'coming soon.',
    subtitle: 'All 6 cards are clean placeholder templates. Pick any card to preview the detail modal — we’ll swap in your real repos and screenshots later.',
    categories: ['All', 'Apps', 'Systems', 'Experiments'] as const,
    projects: [
      {
        id: 'slot-01',
        code: 'PROJECT // 01',
        title: '[Project 01 — Title]',
        tagline: 'One-line description of what this project does or solves.',
        category: 'Apps',
        year: 'YYYY',
        role: '[Your Role]',
        status: 'Template',
        statusColor: '#ffc93c',
        accent: '#3165ad',
        stack: ['[Tech 1]', '[Tech 2]', '[Tech 3]'],
        metrics: [
          { label: 'Highlight 1', value: '—' },
          { label: 'Highlight 2', value: '—' },
          { label: 'Year', value: 'TBD' },
        ],
        summary:
          'Placeholder overview. Replace this with the problem you solved, how you built it, and what came out of it.',
        highlights: [
          '[Key feature or technical highlight #1]',
          '[Key feature or technical highlight #2]',
          '[Result or what you learned #3]',
        ],
        liveUrl: 'https://github.com/AyushmaanSingh-git',
        repoUrl: 'https://github.com/AyushmaanSingh-git',
        theme: 'wangan',
      },
      {
        id: 'slot-02',
        code: 'PROJECT // 02',
        title: '[Project 02 — Title]',
        tagline: 'One-line description for a C, Python, or systems project.',
        category: 'Systems',
        year: 'YYYY',
        role: '[Your Role]',
        status: 'Template',
        statusColor: '#1ea68f',
        accent: '#b83752',
        stack: ['[Tech 1]', '[Tech 2]', '[Tech 3]'],
        metrics: [
          { label: 'Highlight 1', value: '—' },
          { label: 'Highlight 2', value: '—' },
          { label: 'Year', value: 'TBD' },
        ],
        summary:
          'Placeholder overview. Great slot for a CLI tool, utility, algorithm study, or backend project.',
        highlights: [
          '[Key feature or technical highlight #1]',
          '[Key feature or technical highlight #2]',
          '[Result or what you learned #3]',
        ],
        liveUrl: 'https://github.com/AyushmaanSingh-git',
        repoUrl: 'https://github.com/AyushmaanSingh-git',
        theme: 'telemetry',
      },
      {
        id: 'slot-03',
        code: 'PROJECT // 03',
        title: '[Project 03 — Title]',
        tagline: 'One-line description for a web or desktop app.',
        category: 'Apps',
        year: 'YYYY',
        role: '[Your Role]',
        status: 'Template',
        statusColor: '#6157c4',
        accent: '#6157c4',
        stack: ['[Tech 1]', '[Tech 2]', '[Tech 3]'],
        metrics: [
          { label: 'Highlight 1', value: '—' },
          { label: 'Highlight 2', value: '—' },
          { label: 'Year', value: 'TBD' },
        ],
        summary:
          'Placeholder overview. Drop in your demo link, GitHub repo, and key screenshots whenever ready.',
        highlights: [
          '[Key feature or technical highlight #1]',
          '[Key feature or technical highlight #2]',
          '[Result or what you learned #3]',
        ],
        liveUrl: 'https://github.com/AyushmaanSingh-git',
        repoUrl: 'https://github.com/AyushmaanSingh-git',
        theme: 'garage',
      },
      {
        id: 'slot-04',
        code: 'PROJECT // 04',
        title: '[Project 04 — Title]',
        tagline: 'One-line description for a side project or creative experiment.',
        category: 'Experiments',
        year: 'YYYY',
        role: '[Your Role]',
        status: 'Template',
        statusColor: '#e99824',
        accent: '#e99824',
        stack: ['[Tech 1]', '[Tech 2]', '[Tech 3]'],
        metrics: [
          { label: 'Highlight 1', value: '—' },
          { label: 'Highlight 2', value: '—' },
          { label: 'Year', value: 'TBD' },
        ],
        summary:
          'Placeholder overview. Swap this in for a weekend build, game, or prototype anytime.',
        highlights: [
          '[Key feature or technical highlight #1]',
          '[Key feature or technical highlight #2]',
          '[Result or what you learned #3]',
        ],
        liveUrl: 'https://github.com/AyushmaanSingh-git',
        repoUrl: 'https://github.com/AyushmaanSingh-git',
        theme: 'spec',
      },
      {
        id: 'slot-05',
        code: 'PROJECT // 05',
        title: '[Project 05 — Title]',
        tagline: 'One-line description for coursework, labs, or open-source work.',
        category: 'Systems',
        year: 'YYYY',
        role: '[Your Role]',
        status: 'Template',
        statusColor: '#1ea68f',
        accent: '#1ea68f',
        stack: ['[Tech 1]', '[Tech 2]', '[Tech 3]'],
        metrics: [
          { label: 'Highlight 1', value: '—' },
          { label: 'Highlight 2', value: '—' },
          { label: 'Year', value: 'TBD' },
        ],
        summary:
          'Placeholder overview. Update this slot from src/data/portfolio.ts whenever you want.',
        highlights: [
          '[Key feature or technical highlight #1]',
          '[Key feature or technical highlight #2]',
          '[Result or what you learned #3]',
        ],
        liveUrl: 'https://github.com/AyushmaanSingh-git',
        repoUrl: 'https://github.com/AyushmaanSingh-git',
        theme: 'touge',
      },
      {
        id: 'slot-06',
        code: 'PROJECT // 06',
        title: '[Project 06 — Title]',
        tagline: 'One-line description for whatever you build next.',
        category: 'Experiments',
        year: 'YYYY',
        role: '[Your Role]',
        status: 'Template',
        statusColor: '#b83752',
        accent: '#b83752',
        stack: ['[Tech 1]', '[Tech 2]', '[Tech 3]'],
        metrics: [
          { label: 'Highlight 1', value: '—' },
          { label: 'Highlight 2', value: '—' },
          { label: 'Year', value: 'TBD' },
        ],
        summary:
          'Placeholder overview. Ready whenever your next idea lands.',
        highlights: [
          '[Key feature or technical highlight #1]',
          '[Key feature or technical highlight #2]',
          '[Result or what you learned #3]',
        ],
        liveUrl: 'https://github.com/AyushmaanSingh-git',
        repoUrl: 'https://github.com/AyushmaanSingh-git',
        theme: 'drift',
      },
    ] satisfies ProjectItem[],
  },

  services: {
    eyebrow: 'NOW & EXPERIENCE (TEMPLATE)',
    titlePrefix: 'What I’m working on,',
    titleHighlight: '& where I’ve been.',
    subtitle: 'Clean template slots for your active projects, experience, and future collaborations — fill them in whenever you’re ready.',
    barLabel: 'Project & experience slots · Template',
    barCta: 'Say hi',
    tiers: [
      {
        id: 'tier-1',
        badge: 'NOW // TEMPLATE',
        badgeBg: '#1ea68f',
        badgeText: '#ffffff',
        title: '[Currently working on]',
        turnaround: 'TBD',
        description: 'Slot for your active project, current focus, or main thing you are building right now.',
        features: [
          '[Active project or focus #1]',
          '[Active project or focus #2]',
          '[Repo or live link — add later]',
          '[Progress note]',
        ],
      },
      {
        id: 'tier-2',
        badge: 'EXPERIENCE // TEMPLATE',
        badgeBg: '#6157c4',
        badgeText: '#ffffff',
        title: '[Experience / Role]',
        turnaround: 'YYYY — YYYY',
        description: 'Slot for internships, clubs, freelance work, or team collaborations.',
        highlight: true,
        features: [
          '[Organization / Club / Team]',
          '[Role & responsibility]',
          '[Key deliverable or outcome]',
          '[Tools or languages used]',
        ],
      },
      {
        id: 'tier-3',
        badge: 'NEXT // TEMPLATE',
        badgeBg: '#e99824',
        badgeText: '#0d1026',
        title: '[Open for / Goals]',
        turnaround: 'TBD',
        description: 'Optional slot for collaborations, freelance inquiries, or what you want to tackle next.',
        features: [
          '[Goal or collab area #1]',
          '[Goal or collab area #2]',
          '[Availability or details — add later]',
          '[Best way to reach out]',
        ],
      },
      {
        id: 'tier-4',
        badge: 'ARCHIVE // TEMPLATE',
        badgeBg: '#1ea68f',
        badgeText: '#0d1026',
        title: '[Side Quests / Notes]',
        turnaround: '2026+',
        description: 'Extra slot for clubs, hackathons, coursework builds, or experiments you want linked.',
        features: [
          '[Club or community highlight]',
          '[Hackathon or sprint entry]',
          '[Favorite course project]',
          '[Link to GitHub repo]',
        ],
      },
    ] satisfies ServiceTier[],
  },

  /** Real toolkit items pulled straight from Ayushmaan's GitHub README toolkit.svg */
  toolkit: [
    { abbr: 'C', name: 'C', color: '#3b82f6', bg: '#15254d', note: 'Core systems & fundamentals' },
    { abbr: 'Py', name: 'Python', color: '#ffc93c', bg: '#2c2512', note: 'Scripting & CS foundations' },
    { abbr: 'Sw', name: 'SwiftUI', color: '#ff6b4a', bg: '#301a16', note: 'Native macOS app UIs' },
    { abbr: 'JS', name: 'JavaScript', color: '#f7df1e', bg: '#2b2812', note: 'Interactive web builds' },
    { abbr: 'UI', name: 'HTML / CSS', color: '#e34f26', bg: '#2e1915', note: 'Layouts & motion polish' },
    { abbr: 'Nd', name: 'Node.js', color: '#4ade80', bg: '#132a1d', note: 'Runtime & local tooling' },
    { abbr: 'FF', name: 'FFmpeg', color: '#2fd3b6', bg: '#102824', note: 'Video & AVCHD pipelines' },
    { abbr: 'Ex', name: 'ExifTool', color: '#a78bfa', bg: '#221c3a', note: 'Camera metadata automation' },
    { abbr: 'Gt', name: 'Git', color: '#f97316', bg: '#2e1c12', note: 'Version control & GitHub' },
    { abbr: 'Xc', name: 'Xcode', color: '#60a5fa', bg: '#162540', note: 'Apple Silicon dev bench' },
    { abbr: 'VS', name: 'VS Code', color: '#38bdf8', bg: '#122638', note: 'Primary code editor' },
    { abbr: 'Jy', name: 'JupyterLab', color: '#fb923c', bg: '#2f1f14', note: 'Python notebooks & labs' },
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
    music: ['Radiohead', 'Arctic Monkeys', 'Nirvana', 'Lana Del Rey', 'Laufey', 'Chaar Diwari'],
    cinema: ['Whiplash', 'Fight Club', 'Taxi Driver', 'Being John Malkovich'],
    cameras: ['Sony DSC-WX150', 'Sony DSC-W110', 'Vintage CCD'],
    garage: ['RC Drift Cars', 'Hot Wheels', 'CB350RS', 'XSR155'],
    games: ['GTA IV & V', 'NFS MW ’12', 'Valorant', 'Subnautica'],
    routine: 'Gym (PPL / Upper) · Football · High-protein cooking',
  },

  resume: {
    name: 'Ayushmaan Singh',
    title: '1st-Year B.Tech CSE Undergrad · Graphic Era, Dehradun',
    summary:
      '1st-year B.Tech CSE undergrad at Graphic Era, Dehradun, currently mastering the fundamentals of C and Python. Experience and project entries below are template slots ready to be filled in later.',
    experience: [
      {
        period: 'YYYY — Present',
        role: '[Experience / Role Title — Template]',
        org: '[Organization / Project Name]',
        bullets: [
          '[Add key bullet point or milestone here later.]',
          '[Add tools used, results, or links here later.]',
        ],
      },
      {
        period: 'YYYY — YYYY',
        role: '[Previous Role / Project — Template]',
        org: '[Organization / Club / Self-initiated]',
        bullets: [
          '[Add key bullet point or milestone here later.]',
          '[Add tools used, results, or links here later.]',
        ],
      },
    ],
    skills: [
      'C',
      'Python',
      'SwiftUI',
      'JavaScript',
      'HTML / CSS',
      'Node.js',
      'FFmpeg',
      'ExifTool',
      'Git',
    ],
    favoriteCars: ['Vintage CCD Cameras', 'Music & Cinema', 'Die-Cast & RC Cars', 'Bikes'],
  },

  faqs: [
    {
      question: 'Where can I find your links?',
      keywords: ['link', 'github', 'insta', 'instagram', 'linkedin', 'spotify', 'email', 'social', 'contact'],
      answer:
        'GitHub: github.com/AyushmaanSingh-git · Instagram: @teen.spiritphase · LinkedIn: in/ayushmaan-singh-73b710301 · Email: singh.ayushmaan.2008@gmail.com · Spotify is linked in the Contact section.',
    },
    {
      question: 'What are you studying & using?',
      keywords: ['stack', 'tech', 'study', 'college', 'graphic era', 'code', 'language', 'c', 'python'],
      answer:
        '1st-year B.Tech CSE undergrad at Graphic Era, Dehradun — currently mastering C and Python, with hands-on exposure to SwiftUI, JavaScript, HTML/CSS, Node.js, FFmpeg, ExifTool, and Git.',
    },
    {
      question: 'Where are your projects & experience?',
      keywords: ['project', 'work', 'experience', 'working', 'resume', 'build'],
      answer:
        'All project cards, experience entries, journey stops, and "working on" slots are clean templates right now — ready to add later in src/data/portfolio.ts.',
    },
    {
      question: 'Why the JDM theme?',
      keywords: ['jdm', 'car', 'theme', 'design', 'hobby', 'camera', 'ccd', 'music'],
      answer:
        'Just love the visual vibe — late-night touge & golden-hour illustrations paired with a clean developer portfolio. Off the clock it’s vintage CCD cameras, music, cinema, and cars/bikes.',
    },
  ] satisfies FaqEntry[],
}
