import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'public')
await mkdir(out, { recursive: true })

function iconSvg(size, maskable = false) {
  const pad = maskable ? 0.22 : 0
  const scale = 1 - pad * 2
  const offset = 64 * pad
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#121922"/>
        <stop offset="1" stop-color="#0b0f14"/>
      </linearGradient>
      <linearGradient id="lime" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#d7ff3f"/>
        <stop offset="1" stop-color="#8fe600"/>
      </linearGradient>
    </defs>
    <rect width="64" height="64" fill="url(#bg)"/>
    <g transform="translate(${offset} ${offset}) scale(${scale})" fill="url(#lime)">
      <rect x="10" y="24" width="6" height="16" rx="2.5"/>
      <rect x="18" y="18" width="9" height="28" rx="3"/>
      <rect x="37" y="18" width="9" height="28" rx="3"/>
      <rect x="48" y="24" width="6" height="16" rx="2.5"/>
      <rect x="25" y="29" width="14" height="6" rx="1.5"/>
    </g>
  </svg>`
}

const targets = [
  ['pwa-192x192.png', 192, false],
  ['pwa-512x512.png', 512, false],
  ['pwa-maskable-512x512.png', 512, true],
  ['apple-touch-icon.png', 180, false]
]

for (const [name, size, maskable] of targets) {
  await sharp(Buffer.from(iconSvg(size, maskable))).png().toFile(path.join(out, name))
  console.log(`generado public/${name}`)
}
