---
name: deploy-portfolio
description: Build, deploy to Vercel production under jailbreak-jester, and verify ayushmaan-singh.vercel.app responds 200.
disable-model-invocation: true
---

# Deploy Portfolio

Run these steps in order and stop immediately if any step fails:

1. Check working tree cleanliness with `git status -s` (do not stage `.env*`, `.vercel/`, or `public/images/ayushmaan-bust-backup.png`).
2. Run the production type-check and bundle build:
   ```bash
   npm run build
   ```
3. Deploy to Vercel production using the configured scope (Git auto-deploy is not connected):
   ```bash
   npx --yes vercel@latest deploy --prod --yes --scope jailbreak-jester
   ```
4. Confirm the custom project alias returns `HTTP/2 200`:
   ```bash
   curl -sI https://ayushmaan-singh.vercel.app | head -n 10
   ```
5. Report the result with:
   - **URL**: `https://ayushmaan-singh.vercel.app`
   - **Target**: `production`
   - **Status**: `READY` or error summary
   - **Commit**: current `git rev-parse --short HEAD`
   - **Build Duration**: duration reported by Vercel CLI
   - Optional error scan via `npx --yes vercel@latest logs --deployment <deploy-url> -q level:error --scope jailbreak-jester`.
