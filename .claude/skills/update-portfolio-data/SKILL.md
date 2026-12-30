---
name: update-portfolio-data
description: Update facts, projects, events, gear milestones, or off-hours copy in Ayushmaan's portfolio without drifting into fake claims, course codes, or mismatched desktop/mobile copy.
---

# Update Portfolio Data

Follow this checklist whenever editing `src/data/portfolio.ts`, `src/components/HorizontalReel.tsx`, or `src/components/HeroScene.tsx`:

## Truthfulness Rules
- Never invent metrics, users, awards, senior titles, or unverified claims.
- Keep omitted items out unless the user explicitly asks them back: MUN delegate, Class 12/JEE scores, teammate roll numbers, specific course codes (`TCS 201`, `TCS 101`, `TCS 104`, `PCS 154`), `CB350 RS`, and `XSR155`.
- Keep campus events tied to verified certificates/posts (currently: Cyber Hunt, Kindle Junior 5.0, TechnIEEEks Phase 3 Valorant Tournament, Arm Wrestling Under 70kg).

## Design & Voice Rules
- Voice: sharp, authentic first-year CS builder — confident without fluff or exclamation marks.
- Palette: Ink neutral ramp (`#0b0d14`, `#11141c`, `#1a1e28`, `#eef0f5`, `#a3a9b8`, `#7a8296`) + single amber accent (`#e8b84b`).
- Typography: `Plus Jakarta Sans` and `JetBrains Mono` (`tabular-nums`) only.

## Sync & Verification Checklist
1. Update the source entry in `src/data/portfolio.ts`.
2. Mirror headline/bio/about/garage changes across both desktop (`src/components/HorizontalReel.tsx`) and mobile (`src/components/HeroScene.tsx` / `src/components/*Section.tsx`).
3. Run `npm run build` (`tsc -b && vite build`).
4. Commit logical changes separately with the repo's configured git author (`Ayushmaan Singh <singh.ayushmaan.2008@gmail.com>`).
