// assets-from-sot/(해시 이름) → 의미 있는 이름으로 복사한다. 해시↔이름 짝은 assets-from-sot/INDEX.md가 기준.
//  - 화면에 쓰는 파일   → public/assets/...
//  - 대조용 화면 캡처   → reference/captures/... (화면에 붙이지 않음, 가이드 2장)
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'assets-from-sot')
const index = readFileSync(join(src, 'INDEX.md'), 'utf8')

/** @type {Array<[string, string]>} [원본 해시 파일, 대상 경로(root 기준)] */
const plan = []
const add = (from, to) => plan.push([from, to])

// 1. 로고·사진 (INDEX 1장·4장)
add('c4e9f63c91.png', 'public/assets/logo/woorilife.png')
add('be521a2f8e.png', 'public/assets/logo/woorifg-white.png')
add('9617fce626.webp', 'public/assets/logo/woorifg-color.webp')
add('c28d4ee5ea.png', 'public/assets/logo/woori-symbol.png')
add('edb325c289.webp', 'public/assets/photos/company-hero.webp')

// 2. 2.5D 오브젝트 (INDEX 2장): | `hash` | service-objects/claim | 뜻 |
for (const m of index.matchAll(/^\| `([0-9a-f]{10}\.webp)` \| ((?:service|support|consumer)-objects\/[a-z-]+) \|/gm)) {
  add(m[1], `public/assets/${m[2]}.webp`)
}

// 3. 상품·분류 그림 (INDEX 3장): | `hash` | abl-annuity | ... |
const productsSection = index.slice(index.indexOf('## 3.'), index.indexOf('## 4.'))
for (const m of productsSection.matchAll(/^\| `([0-9a-f]{10}\.webp)` \| ([a-z0-9-]+) \|/gm)) {
  add(m[1], `public/assets/products/${m[2]}.webp`)
}

// 4. 화면 캡처 (INDEX 5장) — 대조 전용
const captures = [
  ['page-home', '94c954e8d8.webp', 'db2f29463f.webp'],
  ['page-products', 'c4ef901191.webp', '9c63fbe03e.webp'],
  ['page-finder-start', '9c4d0c7577.webp', '7819c7d1bc.webp'],
  ['page-finder-result', '721a85d7cc.webp', 'd55c51253a.webp'],
  ['page-insurance', 'b5cc4c855d.webp', 'c49fe0bb1b.webp'],
  ['page-loan', '63220fca52.webp', '9718003aa7.webp'],
  ['page-landings-support', '5bd84573b9.webp', 'e447d6544c.webp'],
  ['page-landings-consumer', 'a4fd8bac62.webp', 'b3b18408ef.webp'],
  ['page-documents-callcenter', '678c1e5a27.webp', '4f400ec575.webp'],
  ['page-lists-faq', '0face71479.webp', 'd692c35d68.webp'],
  ['page-lists-faq-full', '099da7a62d.webp', 'e3084c0938.webp'],
  ['page-lists-disclosure', '4f0834aaa0.webp', '9d29118a1b.webp'],
  ['page-my', 'cfdfe206c0.jpeg', '2b72c91310.jpeg'],
  ['page-login', 'd66afc47f0.jpeg', 'ee800e5a60.jpeg'],
  ['page-signup-unavailable', '496f2490dc.jpeg', '31f891b609.jpeg'],
  ['page-signup-prepare', '43e0e43d66.webp', '0fd4c7d20d.jpeg'],
  ['page-signup-consent', '529a1781a1.webp', 'c748987fe0.jpeg'],
  ['page-signup-verify', '5de651324b.jpeg', '9e2906fd37.jpeg'],
  ['page-company', '300edc74a8.webp', 'a7465b2c52.webp'],
  ['page-company-history', '9f0083206f.webp', 'bfdc234fde.webp'],
  ['page-company-brand', '013b2b1fce.webp', '15bde937f2.webp'],
  ['page-company-merger', '260ce96543.webp', '02e051e157.webp'],
  ['page-admin-login', 'cfb8e982a9.jpeg', '81e2798d51.jpeg'],
  ['page-policy', '0cc60dbdfc.webp', 'e31b555b9f.webp'],
  ['menu-all', '4cc2a88adf.webp', '0ac48ede77.webp'],
  ['menu-products-open', 'becc9d0db9.webp', null],
]
for (const [name, pc, mobile] of captures) {
  add(pc, `reference/captures/${name}.pc${pc.slice(pc.lastIndexOf('.'))}`)
  if (mobile) add(mobile, `reference/captures/${name}.mobile${mobile.slice(mobile.lastIndexOf('.'))}`)
}

// 5. 글꼴 (INDEX 6장): 조각 92개는 pretendard-subset.css가 해시 이름으로 부르므로 이름을 바꾸지 않는다.
add('6b0ed2fe72.woff2', 'public/assets/fonts/PretendardVariable.woff2')
add('pretendard-subset.css', 'public/assets/fonts/pretendard-subset.css')
for (const f of readdirSync(src)) {
  if (f.endsWith('.woff2') && f !== '6b0ed2fe72.woff2') add(f, `public/assets/fonts/${f}`)
}

// 개수 확인 — INDEX와 어긋나면 멈춘다.
const count = (prefix) => plan.filter(([, to]) => to.startsWith(prefix)).length
const expected = {
  'public/assets/logo/': 4,
  'public/assets/service-objects/': 8,
  'public/assets/support-objects/': 6,
  'public/assets/consumer-objects/': 8,
  'public/assets/products/': 65,
  'public/assets/photos/': 1,
  'public/assets/fonts/': 94, // 전체 1 + 조각 92 + css 1
  'reference/captures/': 51,
}
for (const [prefix, n] of Object.entries(expected)) {
  if (count(prefix) !== n) throw new Error(`${prefix}: ${count(prefix)}개 (기대 ${n}개) — INDEX.md를 확인하세요`)
}

for (const dir of ['public/assets', 'reference/captures']) rmSync(join(root, dir), { recursive: true, force: true })
for (const [from, to] of plan) {
  mkdirSync(dirname(join(root, to)), { recursive: true })
  copyFileSync(join(src, from), join(root, to))
}
writeFileSync(
  join(root, 'reference/captures/README.md'),
  '# 대조용 실제 화면 캡처\n\n디자인 시스템에 들어 있던 실제 구현 화면입니다. **화면에 붙여 쓰지 않고** Playwright 스크린샷과 비교할 때만 씁니다.\n`.pc` = 1440px, `.mobile` = 390px. 원본 해시 이름은 assets-from-sot/INDEX.md 5장에 있습니다.\n',
)
console.log(`복사 ${plan.length}개: ${Object.entries(expected).map(([p, n]) => `${p} ${n}`).join(', ')}`)
