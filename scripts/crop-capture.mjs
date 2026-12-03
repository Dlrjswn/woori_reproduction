// 캡처(webp/jpeg/png)의 일부를 잘라 PNG로 저장한다. 비교·검수용 도구.
// 사용: node scripts/crop-capture.mjs <입력 이미지> <출력.png> <x> <y> <w> <h> [<출력2.png> <x> <y> <w> <h> ...]
import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { extname, resolve } from 'node:path'

const [input, ...rest] = process.argv.slice(2)
if (!input || rest.length < 5 || rest.length % 5 !== 0) {
  console.error('사용: node scripts/crop-capture.mjs <입력> <출력.png> <x> <y> <w> <h> [...]')
  process.exit(1)
}
const mime = { '.webp': 'image/webp', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.png': 'image/png' }[extname(input)]
const dataUrl = `data:${mime};base64,${readFileSync(resolve(input)).toString('base64')}`

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ deviceScaleFactor: 1 })
await page.setContent(`<style>*{margin:0}img{display:block}</style><img src="${dataUrl}">`)
const img = page.locator('img')
await img.evaluate((el) => el.decode())
const { w, h } = await img.evaluate((el) => ({ w: el.naturalWidth, h: el.naturalHeight }))
await page.setViewportSize({ width: w, height: Math.min(h, 16000) })
for (let i = 0; i < rest.length; i += 5) {
  const [out, x, y, cw, ch] = [rest[i], ...rest.slice(i + 1, i + 5).map(Number)]
  await page.screenshot({ path: out, clip: { x, y, width: Math.min(cw, w - x), height: Math.min(ch, h - y) }, fullPage: true })
  console.log(`${out} (${x},${y} ${cw}×${ch}) / 원본 ${w}×${h}`)
}
await browser.close()
