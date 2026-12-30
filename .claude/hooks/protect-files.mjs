import fs from 'node:fs'
import path from 'node:path'

let raw = ''
try {
  raw = fs.readFileSync(0, 'utf8')
} catch {
  process.exit(0)
}

if (!raw.trim()) process.exit(0)

let payload
try {
  payload = JSON.parse(raw)
} catch {
  process.exit(0)
}

const filePath = String(payload?.tool_input?.file_path ?? '')
if (!filePath) process.exit(0)

const normalized = filePath.replace(/\\/g, '/')
const base = path.posix.basename(normalized)
const segments = normalized.split('/')

const isProtectedEnv = base === '.env' || base.startsWith('.env.')
const isVercelDir = segments.includes('.vercel')
const isLockfile = base === 'package-lock.json'
const isBustBackup = normalized.endsWith('public/images/ayushmaan-bust-backup.png')

if (isProtectedEnv || isVercelDir || isLockfile || isBustBackup) {
  process.stderr.write(
    `Blocked by protect-files hook: "${filePath}" is protected (.env*, .vercel/, package-lock.json, or ayushmaan-bust-backup.png).\n`,
  )
  process.exit(2)
}

process.exit(0)
