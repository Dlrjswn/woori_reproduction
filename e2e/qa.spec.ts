import fs from 'node:fs'
import type { Page } from '@playwright/test'
import { INSURANCE_PRODUCTS } from '../src/mocks/products.ts'
import { MENU, MENU_LINKS } from '../src/routes/menu.ts'
import { expect, test } from './fixtures.ts'

/*
 * REPRODUCTION_GUIDE.md "4. 검수" 5·6번 점검 (전 화면).
 * 결과는 test-results/qa/*.json 에 남기고 docs/qa.md 에 정리한다.
 *  - 전 화면 가로 넘침 (PC 1440, 모바일 390, 보조 폭 360·768·1023·1024)
 *  - 키보드만으로 돌아보기: Tab 순서·초점 표시·가려짐·초점 잃음·Shift+Tab 역순
 *  - 동작 줄이기, 긴 상품명, 자료 없음, 요청 실패
 */
// test-results/ 는 실행할 때마다 지워지므로 따로 둔다
const OUT = 'qa-results'
const save = (name: string, data: unknown) => {
  fs.mkdirSync(OUT, { recursive: true })
  fs.writeFileSync(`${OUT}/${name}.json`, JSON.stringify(data, null, 2))
}

const byCode = (code: string) => `/Good/Products/Detail?id=${encodeURIComponent(INSURANCE_PRODUCTS.find((p) => p.code === code)!.id)}`
const CANCER = byCode('P80121AB5')
const NO_TABS = byCode('P80137DT8')
const ENDED = byCode('A21111WM1')

/** 전 화면: 메뉴 77개 링크 + 분류 제목·바로가기 + 메뉴 밖 화면 + 약관 9 + 상태 화면 */
const ALL_ROUTES = [
  ...new Set([
    '/Mn',
    ...MENU_LINKS.map((l) => l.to),
    ...MENU.flatMap((c) => [c.to, c.toWhenLoggedIn, c.shortcut?.to, c.extraLink?.to, ...c.columns.flat().map((s) => s.to)]),
    '/Lgn?next=/MyTyli',
    CANCER,
    NO_TABS,
    ENDED,
    '/Good/Products/Detail?id=none',
    '/Good/Finder',
    '/cscntr',
    '/fcl',
    '/Company/CoMn',
    '/Company/Disclosure',
    '/admin/content',
    '/signup/prepare',
    // IA 푸터 약관·방침 9개 (routes/screens.ts POLICY_DOCS)
    ...['privacy', 'rights', 'cctv', 'credit-use', 'group', 'terms', 'efin-service', 'efin-basic', 'credit-system'].map((d) => `/Policy/${d}`),
    '/does-not-exist',
  ]),
].filter((r): r is string => Boolean(r))

/** 키보드로 끝까지 돌아볼 대표 화면 (공통 틀은 모든 화면이 같다) */
const WALK = [
  ['home', '/Mn'],
  ['products', '/Good/Products'],
  ['products-loan', '/Good/Products?department=loan'],
  ['insurance', CANCER],
  ['insurance-no-tabs', NO_TABS],
  ['insurance-notfound', '/Good/Products/Detail?id=none'],
  ['placeholder', '/cscntr/csFaqLst'],
  ['login-required', '/MyTyli'],
  ['login', '/Lgn?next=/MyTyli'],
  ['disclosure-tab', '/Company/Disclosure?tab=pension-rate'],
  ['not-found', '/does-not-exist'],
] as const

/** 해시 주소만 바꾸면 새 화면이 그려지기 전 값을 읽을 수 있어, 매번 빈 문서에서 새로 연다 */
async function fresh(page: Page, route: string) {
  await page.goto('about:blank')
  await page.goto(`/#${route}`)
  await expect(page.locator('main h1').first()).toBeVisible()
}

/** 많은 화면을 돌 때: 해시만 바꾸고 화면이 바뀔 시간을 잠깐 준다 */
async function quick(page: Page, route: string) {
  await page.goto(`/#${route}`)
  await page.waitForTimeout(300)
  await expect(page.locator('main h1').first()).toBeVisible()
}

/* ───────────── 1. 가로 넘침 ───────────── */

async function overflow(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth
    const page = document.documentElement.scrollWidth - vw
    // 가로로 넘기도록 만든 영역(카드 줄·표) 안은 제외하고, 화면 밖으로 나간 요소를 찾는다
    const scrollers = [...document.querySelectorAll<HTMLElement>('*')].filter((el) => {
      const s = getComputedStyle(el)
      return (s.overflowX === 'auto' || s.overflowX === 'scroll' || s.overflowX === 'hidden') && el !== document.documentElement && el !== document.body
    })
    const out: string[] = []
    for (const el of document.querySelectorAll<HTMLElement>('main *, header *, footer *')) {
      if (scrollers.some((sc) => sc !== el && sc.contains(el))) continue
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      if (r.right > vw + 1 || r.left < -1) out.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 30)} ${Math.round(r.left)}~${Math.round(r.right)}`)
    }
    return { page, elements: out.slice(0, 5) }
  })
}

test('전 화면 가로 넘침', async ({ page }, info) => {
  test.setTimeout(900_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`${page.url()} ${e.message}`))
  const rows: { route: string; page: number; elements: string[] }[] = []
  for (const route of ALL_ROUTES) {
    await quick(page, route)
    rows.push({ route, ...(await overflow(page)) })
  }
  // 메뉴를 연 상태
  await page.goto('/#/Good/Products')
  if (info.project.name === 'pc') {
    await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '상품', exact: true }).focus()
    rows.push({ route: '[상품 펼침 패널]', ...(await overflow(page)) })
  }
  await page.getByRole('button', { name: '전체메뉴 열기' }).click()
  rows.push({ route: '[전체메뉴]', ...(await overflow(page)) })
  save(`overflow-${info.project.name}`, { count: rows.length, failed: rows.filter((r) => r.page > 0 || r.elements.length), errors, rows })
  expect(rows.filter((r) => r.page > 0)).toEqual([])
  expect(errors).toEqual([])
})

test('보조 폭(360·768·1023·1024)에서도 넘치지 않는다', async ({ page }, info) => {
  test.skip(info.project.name !== 'pc', 'PC 창에서 폭만 바꿔 확인')
  test.setTimeout(300_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const rows: { width: number; route: string; page: number; elements: string[] }[] = []
  for (const width of [360, 768, 1023, 1024]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ['/Mn', '/Good/Products', '/Good/Products?category=인터넷보험', CANCER, '/cscntr', '/MyTyli']) {
      await quick(page, route)
      rows.push({ width, route, ...(await overflow(page)) })
    }
  }
  save('overflow-widths', rows)
  expect(rows.filter((r) => r.page > 0)).toEqual([])
})

/* ───────────── 2. 키보드만으로 돌아보기 ───────────── */

type Stop = { i: number; name: string; tag: string; h: number; w: number; outline: boolean; obscured: boolean; hidden: boolean }

async function focusInfo(page: Page, i: number): Promise<Stop | null> {
  return page.evaluate((i) => {
    const el = document.activeElement as HTMLElement | null
    if (!el || el === document.body) return null
    const r = el.getBoundingClientRect()
    const label = el.getAttribute('aria-label') || el.innerText || el.querySelector('img')?.alt || (el as HTMLInputElement).placeholder || el.getAttribute('title') || ''
    // 초점 표시: 자신 또는 가까운 조상(카드 전체 외곽선 등)의 outline, 입력 묶음은 초점 테두리(box-shadow)
    let outline = false
    let node: HTMLElement | null = el
    for (let k = 0; k < 4 && node; k++, node = node.parentElement) {
      const s = getComputedStyle(node)
      if (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) outline = true
      if (k > 0 && node.matches(':focus-within') && s.boxShadow.includes('0px 0px 0px 1px')) outline = true
    }
    // 가려짐: 가운데 점의 맨 위 요소가 자신(또는 자손·조상)이 아니면 sticky 헤더 등에 가려진 것
    const cx = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1)
    const cy = Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1)
    const hit = document.elementFromPoint(cx, cy)
    const obscured = !!hit && !(el.contains(hit) || hit.contains(el) || hit.closest('label')?.contains(el))
    const hidden = r.width === 0 || r.height === 0 || r.bottom < 0 || r.top > innerHeight
    return { i, name: label.replace(/\s+/g, ' ').trim().slice(0, 40), tag: el.tagName.toLowerCase(), h: Math.round(r.height), w: Math.round(r.width), outline, obscured, hidden }
  }, i)
}

for (const [name, route] of WALK) {
  test(`키보드 돌아보기 ${name}`, async ({ page }, info) => {
    test.setTimeout(240_000)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`/#${route}`)
    await page.mouse.move(0, 0)
    const stops: Stop[] = []
    let lost = 0
    let first = ''
    for (let i = 0; i < 260; i++) {
      await page.keyboard.press('Tab')
      const s = await focusInfo(page, i)
      if (!s) {
        // 마지막 요소 다음에는 브라우저 밖으로 나간다(정상). 중간이면 초점 잃음
        if (stops.length > 0) break
        lost++
        continue
      }
      const key = `${s.tag}:${s.name}`
      if (i > 0 && key === first) break
      if (!first) first = key
      stops.push(s)
    }
    // Shift+Tab 역순: 마지막에서 5번 되돌아간 순서가 앞 순서의 역순인지
    const back: string[] = []
    await page.keyboard.press('Shift+Tab')
    for (let k = 0; k < 5; k++) {
      const s = await focusInfo(page, -1)
      back.push(s ? `${s.tag}:${s.name}` : 'body')
      await page.keyboard.press('Shift+Tab')
    }
    const forwardTail = stops.slice(-5).reverse().map((s) => `${s.tag}:${s.name}`)
    const result = {
      route,
      stops: stops.length,
      lostAtStart: lost,
      reachedFooter: stops.some((s) => s.name.includes('우리금융그룹 사이트로 이동')),
      noOutline: stops.filter((s) => !s.outline),
      obscured: stops.filter((s) => s.obscured),
      hidden: stops.filter((s) => s.hidden),
      small: stops.filter((s) => s.h < 44 && s.w < 44).map((s) => `${s.name} ${s.w}×${s.h}`),
      shortH: stops.filter((s) => s.h < 44).map((s) => `${s.name} ${s.h}px`),
      reverseOk: JSON.stringify(back) === JSON.stringify(forwardTail),
      back,
      forwardTail,
      order: stops.map((s) => `${s.tag}:${s.name}`),
    }
    save(`walk-${info.project.name}-${name}`, result)
    expect(result.reachedFooter).toBe(true)
    expect(result.noOutline.map((s) => s.name)).toEqual([])
    expect(result.hidden.map((s) => s.name)).toEqual([])
    expect(result.obscured.map((s) => s.name)).toEqual([])
    expect(result.reverseOk).toBe(true)
  })
}

/* Enter·Space·방향키·Esc 로만 하는 이용 흐름 */
test('키보드만으로: 홈 → 상품 목록 → 분류 → 카드 → 상세 → 탭 → 질문', async ({ page }, info) => {
  test.setTimeout(180_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/Mn')
  const steps: string[] = []
  if (info.project.name === 'pc') {
    // 주 메뉴 "상품"에서 Enter: 패널만 열고 첫 링크로(↓와 같음) → Esc로 닫고 초점 복귀
    const products = page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '상품', exact: true })
    await products.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator(':focus')).not.toHaveText('상품')
    await page.keyboard.press('Escape')
    await expect(products).toBeFocused()
    steps.push('주 메뉴 Enter → 패널 첫 링크, Esc → 메뉴로 초점 복귀')
  }
  // ☰ 전체메뉴: Enter로 열고 Esc로 닫으면 ☰로 초점 복귀
  const all = page.getByRole('button', { name: '전체메뉴 열기' })
  await all.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: '전체메뉴' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.locator('dialog :focus')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(all).toBeFocused()
  steps.push('☰ Enter → 전체메뉴(초점이 대화상자 안), Esc → ☰ 복귀')
  // 상품 목록으로: 홈 "보험상품 전체 보기" 링크를 Enter
  await page.getByRole('link', { name: /보험상품 전체 보기/ }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#\/Good\/Products$/)
  // 주소가 먼저 바뀌므로 홈의 같은 이름 탭(보험상품)을 잡지 않도록 새 화면이 그려진 뒤 진행
  await expect(page.locator('main h1')).toHaveText('보험상품 살펴보기')
  steps.push('링크 Enter → 상품 목록')
  // 분야 탭 → 방향키
  await page.getByRole('tab', { name: '보험상품' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: '대출상품' })).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('tab', { name: '보험상품' })).toBeFocused()
  steps.push('분야 탭 ←→')
  // 분류: Tab으로 들어가면 선택된 탭에서 시작 (보험상품 분류가 다시 그려진 뒤)
  await expect(page.getByRole('tab', { name: '추천상품' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('tab', { name: '추천상품' })).toBeFocused()
  await page.keyboard.press('End')
  await expect(page.getByRole('tab', { name: '방카슈랑스' })).toBeFocused()
  await page.keyboard.press('Home')
  await expect(page.getByRole('tab', { name: '추천상품' })).toBeFocused()
  await expect(page.getByRole('tab', { name: '추천상품' })).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: '건강/상해' })).toHaveAttribute('aria-selected', 'true')
  steps.push('분류 Tab 진입(선택 항목부터) → End·Home·→')
  // 목록 패널 → 첫 카드 링크 Enter
  await page.keyboard.press('Tab')
  const firstCard = page.getByRole('tabpanel').locator('article a').first()
  await firstCard.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/Detail\?id=/)
  steps.push('카드 링크 Enter → 상세')
  // 상세 탭 →, 패널 Tab
  await page.goto(`/#${CANCER}`)
  await page.getByRole('tab', { name: '상품특징' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: '보장내용' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('tabpanel')).toBeFocused()
  steps.push('상세 탭 → , Tab → 탭 패널')
  // 질문: Space로 펼침·접힘
  const summary = page.locator('summary', { hasText: '보험료는 몇 년 동안 내나요?' })
  await summary.focus()
  await page.keyboard.press('Space')
  await expect(page.locator('details', { has: summary })).toHaveAttribute('open', '')
  await page.keyboard.press('Space')
  await expect(page.locator('details', { has: summary })).not.toHaveAttribute('open', '')
  steps.push('질문 Space 펼침·접힘')
  // 보험료 계산: Space로 열고, 방향키로 성별, Enter로 제출
  const toggle = page.getByRole('button', { name: '보험료 계산하기' }).first()
  await toggle.focus()
  await page.keyboard.press('Space')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Tab')
  await page.keyboard.type('19800101')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await expect(page.getByRole('radio', { name: '남자' })).toBeChecked()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: '여자' })).toBeChecked()
  await page.keyboard.press('Enter')
  await expect(page.getByText(/^월 [\d,]+원$/)).toBeVisible()
  steps.push('보험료 계산 Space 열기 → 입력 → 성별 Space·→ → Enter 계산')
  // 본문 바로가기
  await page.goto('/#/Good/Products')
  // 화면이 바뀌어 순회 시작점이 문서 맨 앞으로 돌아간 뒤
  await expect(page.locator('main h1')).toHaveText('보험상품 살펴보기')
  await expect.poll(() => page.evaluate(() => { const e = document.activeElement as HTMLElement; return e === document.body ? 'body' : `${e.tagName} ${e.className} ${(e.innerText || '').slice(0, 20)}` })).toBe('body')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: '본문 바로가기' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()
  steps.push('첫 Tab 본문 바로가기 Enter → 본문')
  save(`keyboard-flow-${info.project.name}`, steps)
})

test('키보드만으로: 주 메뉴 Space·↑, 전체메뉴 모바일 펼침, 푸터 펼침', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/cscntr')
  if (info.project.name === 'pc') {
    const nav = page.getByRole('navigation', { name: '주 메뉴' })
    const support = nav.getByRole('link', { name: '고객지원', exact: true })
    await support.focus()
    await page.keyboard.press('Space')
    await expect(page).toHaveURL(/#\/cscntr$/) // Space는 이동하지 않고 패널로
    // 패널 첫 항목은 열 제목 링크 "고객지원"(#/cscntr)이므로 트리거에서 초점이 떠났는지로 본다
    await expect(support.first()).not.toBeFocused()
    await expect(page.locator('header :focus')).toHaveAttribute('href', '#/cscntr')
    await page.keyboard.press('Escape')
    await expect(support).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(page.locator('header :focus')).toContainText('자주 묻는 질문') // 마지막: 바로가기 카드
    await page.keyboard.press('Escape')
  } else {
    await page.getByRole('button', { name: '전체메뉴 열기' }).focus()
    await page.keyboard.press('Enter')
    const toggle = page.getByRole('dialog').getByRole('button', { name: '상품', exact: true })
    await toggle.focus()
    await page.keyboard.press('Enter')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Space')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await page.keyboard.press('Escape')
  }
  const cell = page.getByRole('button', { name: '개인정보' })
  await cell.focus()
  await page.keyboard.press('Enter')
  await expect(cell).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Tab')
  await expect(page.locator(':focus')).toHaveText(/고객정보 취급방침/)
})

/* ───────────── 3. 동작 줄이기 ───────────── */

test('동작 줄이기', async ({ page }, info) => {
  test.setTimeout(180_000)
  const rows: Record<string, unknown>[] = []
  const running = () =>
    page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.playState === 'running')
        .map((a) => {
          const t = a.effect?.getComputedTiming()
          return `${(a as CSSAnimation).animationName ?? 'transition'} ${Math.round(Number(t?.duration ?? 0))}ms×${t?.iterations}`
        }),
    )
  for (const motion of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion: motion })
    for (const route of ['/Mn', '/Good/Products', CANCER]) {
      await page.evaluate(() => sessionStorage.clear()).catch(() => {})
      await page.goto(`/#${route}`)
      await page.waitForTimeout(800)
      const anims = await running()
      rows.push({ motion, route, runningAnimations: anims.length, sample: anims.slice(0, 4) })
    }
  }
  // 카드 hover: 동작 줄이기에서는 위치 이동 없음
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/Good/Products')
  const card = page.locator('article').first()
  await card.scrollIntoViewIfNeeded()
  const before = (await card.boundingBox())!
  if (info.project.name === 'pc') await card.hover()
  const after = (await card.boundingBox())!
  // 홈: 인트로 없이 상담 화면, 건너뛰기 단추 없음
  await page.goto('/#/Mn')
  const homeAi = await page
    .getByRole('textbox', { name: '우리생명 상담에 질문하기' })
    .waitFor({ timeout: 10_000 })
    .then(() => true, () => false)
  const skip = await page.getByRole('button', { name: '예시 건너뛰고 바로 물어보기' }).count()
  const result = { rows, cardMovedOnHover: Math.round(before.y - after.y), homeAi, skipButton: skip }
  save(`motion-${info.project.name}`, result)
  expect(rows.filter((r) => r.motion === 'reduce' && (r.runningAnimations as number) > 0)).toEqual([])
  expect(result.cardMovedOnHover).toBe(0)
  expect(homeAi).toBe(true)
  expect(skip).toBe(0)
})

/* ───────────── 4. 긴 상품명 ───────────── */

const LONG_NAME = '무배당우리WON하는건강N더보장종합보험(해약환급금미지급형)플러스2601간편심사형갱신형특약포함상품'
const LONG_TAG = '#재해로인한입원과수술보장및통원치료비지급특약'

async function contained(page: Page, sel: string) {
  return page.evaluate((sel) => {
    const bad: string[] = []
    for (const box of document.querySelectorAll<HTMLElement>(sel)) {
      const b = box.getBoundingClientRect()
      for (const el of box.querySelectorAll<HTMLElement>('*')) {
        // 표처럼 가로로 넘기도록 만든 영역 안은 제외
        let p = el.parentElement
        let inScroller = false
        while (p && p !== box) {
          if (getComputedStyle(p).overflowX === 'auto') inScroller = true
          p = p.parentElement
        }
        if (inScroller) continue
        const r = el.getBoundingClientRect()
        if (r.width === 0) continue
        if (r.right > b.right + 0.5 || r.left < b.left - 0.5) bad.push(`${el.tagName} ${el.textContent?.slice(0, 20)} ${Math.round(r.right - b.right)}px`)
      }
    }
    return bad.slice(0, 5)
  }, sel)
}

test('긴 상품명·긴 태그', async ({ page }) => {
  test.setTimeout(120_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const setLong = () =>
    page.evaluate(
      ([name, tag]) => {
        for (const h of document.querySelectorAll('main article h3, main ul a b, main h1, nav[aria-label="현재 위치"] [aria-current]')) h.textContent = name
        for (const t of document.querySelectorAll('main ul[aria-label="상품 특징"] li')) t.textContent = tag
      },
      [LONG_NAME, LONG_TAG],
    )
  const rows: Record<string, unknown>[] = []
  for (const [label, route, sel] of [
    ['상품 목록 카드', '/Good/Products?category=인터넷보험', 'main article'],
    ['홈 상품 카드', '/Mn', 'main [role="tabpanel"] li'],
    ['상세 머리·현재 위치', CANCER, 'main'],
    ['상세 머리(그림 숨김)', NO_TABS, 'main'],
  ] as const) {
    await fresh(page, route)
    await setLong()
    await page.waitForTimeout(100)
    rows.push({ label, outside: await contained(page, sel), pageOverflow: (await overflow(page)).page })
  }
  save(`long-${test.info().project.name}`, rows)
  expect(rows.filter((r) => (r.outside as string[]).length || (r.pageOverflow as number) > 0)).toEqual([])
})

/* ───────────── 5. 자료 없음 · 요청 실패 ───────────── */

/** 같은 상품 안에서 주소만 바뀌면 계산기 열림 상태가 남으므로 닫혀 있을 때만 연다 */
async function openCalc(page: Page) {
  const toggle = page.locator('button[aria-expanded]', { hasText: '보험료 계산하기' })
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
}

test('자료 없음·요청 실패·불러오는 중', async ({ page }) => {
  test.setTimeout(180_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const rows: Record<string, unknown>[] = []
  const state = async (label: string, route: string, check: () => Promise<Record<string, unknown>>) => {
    await fresh(page, route)
    rows.push({ label, route, ...(await check()), overflow: (await overflow(page)).page })
  }
  for (const dep of ['', 'department=loan&', 'department=pension&']) {
    await state(`상품 목록 결과 없음 ${dep || '보험'}`, `/Good/Products?${dep}mock=empty`, async () => ({
      role: await page.locator('main [role="status"]').first().getAttribute('role'),
      text: await page.locator('main [data-state="empty"]').innerText(),
      countHidden: (await page.getByText(/개 상품$/).count()) === 0,
      cards: await page.locator('main article').count(),
    }))
  }
  await state('상품 목록 요청 실패', '/Good/Products?mock=error', async () => {
    const alert = page.locator('main [role="alert"]')
    const text = await alert.innerText()
    const color = await alert.evaluate((el) => getComputedStyle(el).color)
    await alert.getByRole('button', { name: '다시 시도' }).press('Enter')
    await expect(page.locator('main article').first()).toBeVisible()
    return { text, color, retryCards: await page.locator('main article').count() }
  })
  await state('상품 목록 불러오는 중', '/Good/Products?mock=loading', async () => ({
    busy: await page.locator('main [aria-busy="true"]').count(),
    reservedHeight: Math.round((await page.locator('main [data-state="loading"]').boundingBox())!.height),
  }))
  await state('상세 상품 없음', '/Good/Products/Detail?id=none', async () => ({
    title: await page.locator('main h1').innerText(),
    back: await page.getByRole('link', { name: '상품 목록으로 가기' }).count(),
  }))
  await state('상세 상품 없음(?mock=empty)', `${CANCER}&mock=empty`, async () => ({ title: await page.locator('main h1').innerText() }))
  await state('상세 탭 자료 없음', NO_TABS, async () => ({ tablist: await page.getByRole('tablist').count(), panel: await page.getByRole('tabpanel').count() }))
  await state('상세 판매 종료', ENDED, async () => ({
    sale: await page.getByText('판매 종료', { exact: true }).count(),
    calculator: await page.getByRole('button', { name: '보험료 계산하기' }).count(),
  }))
  await state('보험료 계산 실패', `${CANCER}&mock=error`, async () => {
    await openCalc(page)
    await page.getByRole('textbox', { name: '생년월일' }).fill('19800101')
    await page.getByRole('radio', { name: '남자' }).check()
    await page.locator('form button[type="submit"]').click()
    return {
      alert: await page.getByRole('alert').innerText(),
      valueKept: await page.getByRole('textbox', { name: '생년월일' }).inputValue(),
      genderKept: await page.getByRole('radio', { name: '남자' }).isChecked(),
    }
  })
  await state('보험료 검증 오류', CANCER, async () => {
    await openCalc(page)
    await page.getByRole('textbox', { name: '생년월일' }).fill('20991301')
    await page.locator('form button[type="submit"]').click()
    const birth = page.getByRole('textbox', { name: '생년월일' })
    return { invalid: await birth.getAttribute('aria-invalid'), help: await page.locator('#' + (await birth.getAttribute('aria-describedby'))!.replace(/:/g, '\\:')).innerText(), valueKept: await birth.inputValue() }
  })
  await state('홈 소식 없음', '/Mn?mock=empty', async () => ({ notices: await page.getByRole('heading', { name: '소식', exact: true }).count() }))
  await state('로그인 필요 화면(로그인 전)', '/indvins/myCtrLst', async () => {
    const msg = page.getByText('로그인 후 이용해 주세요.')
    await expect(msg).toBeVisible()
    return { text: await msg.innerText(), role: await msg.getAttribute('role') }
  })
  await state('없는 주소', '/does-not-exist', async () => ({ title: await page.locator('main h1').innerText() }))
  save(`states-${test.info().project.name}`, rows)
  expect(rows.filter((r) => (r.overflow as number) > 0)).toEqual([])
  const row = (label: string) => rows.find((r) => r.label === label)!
  expect(rows.filter((r) => String(r.label).startsWith('상품 목록 결과 없음')).every((r) => r.role === 'status' && r.cards === 0 && r.countHidden)).toBe(true)
  expect(row('상품 목록 요청 실패')).toMatchObject({ color: 'rgb(180, 35, 24)', retryCards: 6 })
  expect(row('상품 목록 불러오는 중')).toMatchObject({ busy: 1, reservedHeight: 480 })
  expect(row('상세 상품 없음')).toMatchObject({ title: '상품을 찾을 수 없어요', back: 1 })
  expect(row('상세 탭 자료 없음')).toMatchObject({ tablist: 0, panel: 0 })
  expect(row('상세 판매 종료')).toMatchObject({ sale: 1, calculator: 0 })
  expect(row('보험료 계산 실패')).toMatchObject({ valueKept: '19800101', genderKept: true })
  expect(row('보험료 검증 오류')).toMatchObject({ invalid: 'true', valueKept: '20991301' })
  expect(row('홈 소식 없음')).toMatchObject({ notices: 0 })
})

test('전체메뉴 링크로 옮기면 새 화면에서 첫 Tab이 본문 바로가기', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/Mn')
  await page.getByRole('button', { name: '전체메뉴 열기' }).focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: '전체메뉴' })
  await expect(dialog).toBeVisible()
  if (info.project.name === 'mobile') {
    // 모바일은 분류 펼침을 Enter로 연다
    await dialog.getByRole('button', { name: '고객지원', exact: true }).focus()
    await page.keyboard.press('Enter')
  }
  const link = dialog.getByRole('link', { name: '콜센터', exact: true }).first()
  await link.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#\/cscntr\/csGdNtc$/)
  await expect(dialog).toBeHidden()
  await page.waitForTimeout(500) // 늦게 도는 ☰ 초점 복원이 없어야 한다
  await expect(page.getByRole('button', { name: '전체메뉴 열기' })).not.toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: '본문 바로가기' })).toBeFocused()
})
