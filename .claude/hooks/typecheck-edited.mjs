import fs from 'node:fs'
import { spawnSync } from 'node:child_process'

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
if (!/\.(ts|tsx)$/.test(filePath)) process.exit(0)

const cwd = typeof payload?.cwd === 'string' && payload.cwd ? payload.cwd : process.cwd()
const result = spawnSync('npx', ['tsc', '--noEmit'], {
  cwd,
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'pipe'],
})

if (result.status !== 0) {
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim()
  process.stderr.write(`TypeScript check failed after editing ${filePath}:\n${output}\n`)
  process.exit(2)
}

process.exit(0)
