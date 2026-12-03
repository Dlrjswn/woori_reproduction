import type { Page } from '@playwright/test'
import { expect, test } from './fixtures.ts'
import { MENU, MENU_LINKS, categoryLinks, menuCategory } from '../src/routes/menu.ts'

// 홈 인트로의 입체 애니메이션이 GPU 없는 검사 환경을 느리게 하므로 메뉴 동작 검사는 동작 줄이기로 한다
test.use({ reducedMotion: 'reduce' })

/** 5단계부터 실제 화면으로 바뀐 주소 (나머지는 자리 화면) */
const BUILT = new Set(['/Good/Products', '/Good/Products/Detail', '/Mn', '/'])

const go = async (page: Page, hash: string) => {
  await page.goto(`/#${hash}`)
  await expect(page.locator('main h1')).toBeVisible()
}

test.describe('IA 메뉴 구조', () => {
  test('메뉴 링크 77개 (My 7 · 상품 22 · 고객지원 8 · 소비자보호 15 · 회사소개 25)', () => {
    expect(MENU_LINKS).toHaveLength(77)
    const counts = Object.fromEntries(MENU.map((c) => [c.id, categoryLinks(c).length]))
    expect(counts).toEqual({ my: 7, products: 22, support: 8, consumer: 15, company: 25, disclosure: 0 })
    expect(MENU_LINKS.filter((l) => l.login).map((l) => l.to)).toEqual([
      '/MyTyli',
      '/indvins/myCtrLst',
      '/indvins/premDpsCtr',
      '/indvins/acctClapdClmNtc',
      '/indvins/acctClapdClmPcndSlc',
      '/indvins/srdrRfDfmtCtrSlc',
      '/inscntr/insCtLonCtrGen',
    ])
    expect(MENU_LINKS.filter((l) => l.disclosureTab)).toHaveLength(6)
    expect(MENU_LINKS.filter((l) => l.staticPath)).toHaveLength(13)
  })

  test('77개 링크가 모두 화면으로 연결된다', async ({ page }, info) => {
    test.skip(info.project.name !== 'pc', 'PC에서 한 번만 확인')
    test.setTimeout(300_000)
    for (const link of MENU_LINKS) {
      await go(page, link.to)
      const main = page.locator('main')
      await expect(main.getByText('주소에 맞는 화면이 없어요'), link.to).toHaveCount(0)
      if (link.login) {
        await expect(main.getByText('로그인 후 이용해 주세요.'), link.to).toBeVisible()
      } else if (BUILT.has(link.to.split('?')[0])) {
        await expect(main.getByTestId('placeholder'), link.to).toHaveCount(0)
      } else {
        await expect(main.getByTestId('current-route'), link.to).toHaveText(`#${decodeURIComponent(link.to)}`)
      }
    }
  })

  test('My 메뉴는 헤더·전체메뉴에 없고, My 화면 주소는 남아 있다', async ({ page }, info) => {
    await go(page, '/Mn')
    if (info.project.name === 'pc') {
      const nav = page.getByRole('navigation', { name: '주 메뉴' })
      await expect(nav.locator(':scope > ul > li > a')).toHaveText(['상품', '고객지원', '소비자보호'])
    }
    await page.getByRole('button', { name: '전체메뉴 열기' }).click()
    const dialog = page.getByRole('dialog', { name: '전체메뉴' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('My', { exact: true })).toHaveCount(0)
    await expect(dialog.getByText('내 계약 조회', { exact: true })).toHaveCount(0)
    await page.keyboard.press('Escape')
    await go(page, '/indvins/myCtrLst')
    await expect(page.locator('main').getByText('로그인 후 이용해 주세요.')).toBeVisible()
  })

  test('주소는 대소문자까지 구분한다', async ({ page }) => {
    await go(page, '/good/products')
    await expect(page.locator('main').getByText('주소에 맞는 화면이 없어요')).toBeVisible()
    await go(page, '/Good/Products')
    await expect(page.locator('main h1')).toHaveText('보험상품 살펴보기')
  })

  test('공시실 탭으로 연결 링크는 공시실의 해당 탭으로 간다', async ({ page }) => {
    await go(page, '/Company/Disclosure?tab=pension-rate')
    await expect(page.locator('main h1')).toHaveText('공시실')
    await expect(page.getByRole('navigation', { name: '현재 위치' })).toContainText('원리금보장형')
  })
})

test.describe('로그인 필요 화면', () => {
  test('로그인 전 안내 → 데모 로그인 → 원래 화면', async ({ page }) => {
    await go(page, '/indvins/myCtrLst')
    await expect(page.getByText('로그인 후 이용해 주세요.')).toBeVisible()
    await page.locator('main').getByRole('link', { name: '로그인' }).click()
    await expect(page).toHaveURL(/#\/Lgn\?next=%2Findvins%2FmyCtrLst$/)
    await page.getByRole('button', { name: '데모 로그인' }).click()
    await expect(page).toHaveURL(/#\/indvins\/myCtrLst$/)
    await expect(page.getByTestId('current-route')).toHaveText('#/indvins/myCtrLst')
    // 로그인 상태는 sessionStorage에만
    expect(await page.evaluate(() => sessionStorage.getItem('woorilife.demoSession'))).toBe('1')
  })
})

test.describe('헤더 (1024px 이상)', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'pc', 'PC 헤더 동작'))

  test('마우스를 올리면 펼치고, 패널로 옮겨도 유지하고, 벗어나면 닫는다', async ({ page }) => {
    await go(page, '/Mn')
    const trigger = page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '상품', exact: true })
    await trigger.hover()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const panel = page.locator(`[id="${await trigger.getAttribute('aria-controls')}"]`)
    await expect(panel).toBeVisible()
    await panel.getByRole('link', { name: '보험계약대출' }).hover()
    await expect(panel).toBeVisible()
    await page.mouse.move(700, 900)
    await expect(panel).toBeHidden()
  })

  test('Enter로 패널을 열어 첫 링크로, ↑는 마지막 링크로, Esc는 실행 항목으로', async ({ page }) => {
    await go(page, '/Mn')
    const nav = page.getByRole('navigation', { name: '주 메뉴' })
    const trigger = nav.getByRole('link', { name: '상품', exact: true })
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#\/Mn$/) // 키보드로는 화면을 옮기지 않는다
    await expect(page.locator(':focus')).toHaveText('보험상품')
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await page.keyboard.press('ArrowUp')
    await expect(page.locator(':focus')).toContainText('내게 맞는 보험 찾기')
  })

  test('Tab 초점이 주 메뉴에 오면 펼치고, 묶음(▸)은 펼침 버튼이다', async ({ page }) => {
    await go(page, '/Mn')
    await page.getByRole('link', { name: '우리생명', exact: true }).focus()
    await page.keyboard.press('Tab') // 상품 (My는 메뉴에서 뺐다)
    const products = page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '상품', exact: true })
    await expect(products).toBeFocused()
    await expect(products).toHaveAttribute('aria-expanded', 'true')
    const group = page.getByRole('button', { name: '대출가이드', exact: true })
    await expect(group).toHaveAttribute('aria-expanded', 'false')
    await group.click()
    await expect(group).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '금리인하요구권' })).toBeVisible()
  })

  test('마우스로 누르면 링크 주소로 이동한다', async ({ page }) => {
    await go(page, '/Mn')
    await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '고객지원', exact: true }).click()
    await expect(page).toHaveURL(/#\/cscntr$/)
    await expect(page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '고객지원', exact: true }).first()).toHaveAttribute('aria-current', 'true')
  })
})

test.describe('1023/1024px 전환', () => {
  for (const [width, navVisible, headerHeight] of [
    [1024, true, 80],
    [1023, false, 72],
  ] as const) {
    test(`${width}px: 가로 메뉴 ${navVisible ? '보임' : '숨김'}, 헤더 ${headerHeight}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await go(page, '/Mn')
      const nav = page.getByRole('navigation', { name: '주 메뉴' })
      if (navVisible) await expect(nav).toBeVisible()
      else await expect(nav).toBeHidden()
      await expect(page.getByRole('link', { name: '회사소개', exact: true }).first()).toBeVisible({ visible: navVisible })
      await expect(page.getByRole('button', { name: 'AI 상담원' })).toBeVisible()
      await expect(page.getByRole('button', { name: '전체메뉴 열기' })).toBeVisible()
      const box = await page.locator('header').first().boundingBox()
      expect(Math.round(box!.height)).toBe(headerHeight)
    })
  }
})

test.describe('전체메뉴', () => {
  test('열고 Esc로 닫으면 ☰로 초점이 돌아온다, 배경 스크롤 잠금', async ({ page }) => {
    await go(page, '/Mn')
    const open = page.getByRole('button', { name: '전체메뉴 열기' })
    await open.click()
    const dialog = page.getByRole('dialog', { name: '전체메뉴' })
    await expect(dialog).toBeVisible()
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(open).toBeFocused()
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).overflow), { timeout: 2000 }).not.toBe('hidden')
  })

  test('PC: 왼쪽 분류를 누르면 오른쪽이 그 분류로 스크롤하고 선택이 따라 바뀐다', async ({ page }, info) => {
    test.skip(info.project.name !== 'pc')
    await go(page, '/Mn')
    await page.getByRole('button', { name: '전체메뉴 열기' }).click()
    const nav = page.getByRole('navigation', { name: '전체메뉴 분류' })
    await expect(nav.getByRole('button', { name: '상품', exact: true })).toHaveAttribute('aria-current', 'true') // 홈에서는 첫 분류
    await nav.getByRole('button', { name: '소비자보호', exact: true }).click()
    const heading = page.getByRole('heading', { name: '소비자보호', level: 3, exact: true })
    await expect(heading).toBeInViewport()
    await expect(nav.getByRole('button', { name: '소비자보호', exact: true })).toHaveAttribute('aria-current', 'true')
    // 스크롤하면 왼쪽 선택이 따라 바뀐다
    await page.getByRole('heading', { name: '상품', level: 3, exact: true }).scrollIntoViewIfNeeded()
    await page.locator('section', { has: page.getByRole('heading', { name: '상품', level: 3, exact: true }) }).first().evaluate((el: HTMLElement) => {
      el.parentElement!.scrollTop = el.offsetTop
    })
    await expect(nav.getByRole('button', { name: '상품', exact: true })).toHaveAttribute('aria-current', 'true')
  })

  test('PC: 지금 화면의 분류를 먼저 고른다', async ({ page }, info) => {
    test.skip(info.project.name !== 'pc')
    await go(page, '/cscntr/csFaqLst')
    await page.getByRole('button', { name: '전체메뉴 열기' }).click()
    await expect(page.getByRole('navigation', { name: '전체메뉴 분류' }).getByRole('button', { name: '고객지원', exact: true })).toHaveAttribute('aria-current', 'true')
  })

  test('모바일: 분류별 펼침 항목', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile')
    await go(page, '/Mn')
    await page.getByRole('button', { name: '전체메뉴 열기' }).click()
    const toggle = page.getByRole('button', { name: '상품', exact: true })
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('link', { name: '건강/상해보험' })).toBeVisible()
    await page.getByRole('link', { name: '건강/상해보험' }).click()
    await expect(page).toHaveURL(/category=/)
    await expect(page.getByRole('dialog', { name: '전체메뉴' })).toBeHidden()
  })
})

test('푸터: 개인정보 펼침과 그룹 사이트 새 창 링크', async ({ page }) => {
  await go(page, '/Mn')
  const cell = page.getByRole('button', { name: '개인정보' })
  await cell.click()
  await expect(cell).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('link', { name: '그룹사 고객정보 제공 현황' })).toBeVisible()
  const group = page.getByRole('link', { name: /우리금융그룹 사이트로 이동/ })
  await expect(group).toHaveAttribute('target', '_blank')
  await expect(group).toHaveAttribute('href', 'https://www.woorifg.com')
  expect(menuCategory('company').label).toBe('회사소개')
})
