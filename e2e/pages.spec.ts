import type { Page } from '@playwright/test'
import { expect, gotoNow, test } from './fixtures.ts'
import { INSURANCE_CATEGORIES, INSURANCE_PRODUCTS, productsOf } from '../src/mocks/products.ts'

/*
 * 5단계 화면의 "이 화면의 재현 확인" 항목과 부품 "상태별 기준"을 자동으로 확인한다.
 * (DS page-home · page-products · page-insurance, c-ProductCategories · c-ProductCard · c-ProductTabs · c-QuestionFold · c-Fields)
 */
const CANCER = '/#/Good/Products/Detail?id=product%3A%2FGood%2FPrdHeltInj%3AP80121AB5'
const box = async (page: Page, selector: string) => (await page.locator(selector).first().boundingBox())!

/* ───────────────────────── 홈 ───────────────────────── */

test.describe('홈 (page-home)', () => {
  test('인트로와 상담의 패널 높이가 같고, 전환 중 아래 업무가 밀리지 않는다', async ({ page }) => {
    await gotoNow(page, '/#/Mn')
    const skip = page.getByRole('button', { name: '예시 건너뛰고 바로 물어보기' })
    await expect(skip).toBeVisible()
    const panelBefore = await box(page, 'section[aria-labelledby="home-hero-title"] > div:first-child')
    const tasksBefore = await page.getByRole('link', { name: '보험금 청구', exact: true }).first().boundingBox()
    // GPU 없는 검사 환경에서는 입체 인트로 중 프레임이 느려 click의 안정 대기가 인트로보다 길다 → 키보드로 누른다
    await skip.focus()
    await page.keyboard.press('Enter')
    const input = page.getByRole('textbox', { name: '우리생명 상담에 질문하기' })
    await expect(input).toBeFocused()
    await page.waitForTimeout(1000)
    const panelAfter = await box(page, 'section[aria-labelledby="home-hero-title"] > div:first-child')
    const tasksAfter = await page.getByRole('link', { name: '보험금 청구', exact: true }).first().boundingBox()
    expect(panelAfter.height).toBe(panelBefore.height)
    expect(tasksAfter!.y).toBe(tasksBefore!.y)
  })

  test('PC 1440px는 두 열, 390px는 제목 → 패널 → 행동 순서', async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/Mn')
    const title = await box(page, '#home-hero-title')
    const panel = await box(page, 'section[aria-labelledby="home-hero-title"] > div:first-child')
    const cta = (await page.getByRole('button', { name: '보험상품 추천' }).boundingBox())!
    if (info.project.name === 'pc') {
      // 58:42 두 열 + 16px: 705.3px + 16px + 510.7px
      expect(Math.abs(panel.width - 705.3)).toBeLessThan(1)
      expect(panel.height).toBe(888)
      expect(title.x).toBeGreaterThan(panel.x + panel.width)
    } else {
      expect(title.y + title.height).toBeLessThanOrEqual(panel.y)
      expect(panel.y + panel.height).toBeLessThanOrEqual(cta.y)
      expect(panel.width).toBe(350)
    }
  })

  test('자동 종료: 약 6.7초 뒤 상담 화면으로 정착한다', async ({ page }) => {
    await gotoNow(page, '/#/Mn')
    await expect(page.getByRole('button', { name: '예시 건너뛰고 바로 물어보기' })).toBeVisible()
    await expect(page.getByRole('textbox', { name: '우리생명 상담에 질문하기' })).toBeVisible({ timeout: 10_000 })
    await expect(page.getByRole('button', { name: '예시 건너뛰고 바로 물어보기' })).toHaveCount(0)
  })

  test('같은 세션 재방문은 상담 화면을 바로, 다시 재생(?intro=replay)은 인트로부터', async ({ page }) => {
    await gotoNow(page, '/#/Mn')
    await page.getByRole('button', { name: '예시 건너뛰고 바로 물어보기' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('textbox', { name: '우리생명 상담에 질문하기' })).toBeFocused()
    await page.reload()
    await expect(page.getByRole('textbox', { name: '우리생명 상담에 질문하기' })).toBeVisible()
    await expect(page.getByRole('button', { name: '예시 건너뛰고 바로 물어보기' })).toHaveCount(0)
    await gotoNow(page, '/#/Mn?intro=replay')
    await expect(page.getByRole('button', { name: '예시 건너뛰고 바로 물어보기' })).toBeVisible()
  })

  test('동작 줄이기: 인트로 없이 최종 상태', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/Mn')
    await expect(page.getByRole('textbox', { name: '우리생명 상담에 질문하기' })).toBeVisible()
    await expect(page.getByRole('button', { name: '예시 건너뛰고 바로 물어보기' })).toHaveCount(0)
  })

  test('상담 입력: 빈 값·공백은 보낼 수 없고, 입력하면 보내기 버튼이 켜진다', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/Mn')
    const input = page.getByRole('textbox', { name: '우리생명 상담에 질문하기' })
    const send = page.getByRole('button', { name: '질문 보내기' })
    await expect(send).toBeDisabled()
    await input.fill('   ')
    await expect(send).toBeDisabled()
    await input.fill('실손 청구는 어떻게 하나요?')
    await expect(send).toBeEnabled()
  })

  test('업무 타일 6개는 IA My 메뉴 주소, PC 6열·모바일 3열', async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/Mn')
    const tiles = page.getByRole('region', { name: '자주 찾는 업무' }).getByRole('link')
    await expect(tiles).toHaveCount(6)
    const hrefs = await tiles.evaluateAll((els) => els.map((e) => e.getAttribute('href')))
    expect(hrefs).toEqual([
      '#/indvins/acctClapdClmNtc',
      '#/indvins/acctClapdClmPcndSlc',
      '#/indvins/myCtrLst',
      '#/indvins/premDpsCtr',
      '#/inscntr/insCtLonCtrGen',
      '#/indvins/srdrRfDfmtCtrSlc',
    ])
    const ys = await tiles.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)))
    expect(new Set(ys).size).toBe(info.project.name === 'pc' ? 1 : 2)
    const first = (await tiles.first().boundingBox())!
    expect(first.height).toBeGreaterThanOrEqual(info.project.name === 'pc' ? 164 : 120)
  })

  test('소식은 공지가 있을 때만 보인다', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/Mn')
    await expect(page.getByRole('heading', { name: '소식', exact: true })).toBeVisible()
    await page.goto('/#/Mn?mock=empty')
    await expect(page.getByRole('heading', { name: '소식', exact: true })).toHaveCount(0)
  })

  test('상품 영역 분야 탭은 방향키로 바뀌고 카드가 따라 바뀐다', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/Mn')
    const tabs = page.getByRole('tablist', { name: '상품 분야' })
    await tabs.getByRole('tab', { name: '보험상품' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(tabs.getByRole('tab', { name: '대출상품' })).toHaveAttribute('aria-selected', 'true')
    await expect(tabs.getByRole('tab', { name: '대출상품' })).toBeFocused()
    await expect(page.getByRole('tabpanel').getByRole('link').first()).toHaveAttribute('href', '#/Good/PrdInsLon')
  })
})

/* ───────────────────────── 상품 목록 ───────────────────────── */

test.describe('상품 목록 (page-products)', () => {
  test('보험상품 48개: 분류별 상품 수 합계와 각 분류의 카드·상품 수가 일치', async ({ page }) => {
    expect(INSURANCE_PRODUCTS).toHaveLength(48)
    const sum = INSURANCE_CATEGORIES.filter((c) => c.key !== 'recommended').reduce((n, c) => n + productsOf('insurance', c.key).length, 0)
    expect(sum).toBe(48)
    for (const c of INSURANCE_CATEGORIES) {
      const total = productsOf('insurance', c.key).length
      await page.goto(`/#/Good/Products${c.query ? `?category=${encodeURIComponent(c.query)}` : ''}`)
      const panel = page.getByRole('tabpanel')
      await expect(panel.getByText(`${total}개 상품`)).toBeVisible()
      await expect(panel.locator('article')).toHaveCount(Math.min(6, total))
      await expect(page.getByRole('tab', { name: c.label, exact: true })).toHaveAttribute('aria-selected', 'true')
    }
  })

  test('긴 상품명과 태그가 카드 밖으로 새지 않는다', async ({ page }) => {
    for (const q of ['건강/상해', '인터넷보험']) {
      await page.goto(`/#/Good/Products?category=${encodeURIComponent(q)}`)
      const overflow = await page.locator('article').evaluateAll((cards) =>
        cards.flatMap((card) =>
          [...card.querySelectorAll('h3, li, p')].filter((el) => {
            const r = el.getBoundingClientRect()
            const c = card.getBoundingClientRect()
            return r.right > c.right + 0.5 || r.left < c.left - 0.5
          }).map((el) => el.textContent),
        ),
      )
      expect(overflow).toEqual([])
    }
  })

  test('분류 변경은 표시 범위를 초기화하고, 더보기 뒤 새 카드로 초점이 간다', async ({ page }) => {
    await page.goto('/#/Good/Products?category=인터넷보험')
    const cards = page.getByRole('tabpanel').locator('article')
    await expect(cards).toHaveCount(6)
    await page.getByRole('button', { name: /더보기/ }).click()
    await expect(cards).toHaveCount(12)
    await expect(cards.nth(6).getByRole('link')).toBeFocused()
    await page.getByRole('tab', { name: '건강/상해' }).click()
    await expect(cards).toHaveCount(6)
    await page.getByRole('tab', { name: '온라인' }).click()
    await expect(cards).toHaveCount(6)
  })

  test('분류: 좌우 방향키·Home·End로 선택과 초점이 함께 움직이고 주소가 바뀐다', async ({ page }) => {
    await page.goto('/#/Good/Products')
    const first = page.getByRole('tab', { name: '추천상품' })
    await first.focus()
    await page.keyboard.press('ArrowRight')
    const health = page.getByRole('tab', { name: '건강/상해' })
    await expect(health).toBeFocused()
    await expect(health).toHaveAttribute('aria-selected', 'true')
    await expect(page).toHaveURL(/category=%EA%B1%B4%EA%B0%95\/%EC%83%81%ED%95%B4|category=건강\/상해/)
    await page.keyboard.press('End')
    await expect(page.getByRole('tab', { name: '방카슈랑스' })).toBeFocused()
    await page.keyboard.press('Home')
    await expect(first).toBeFocused()
    // 미선택 탭은 tabindex=-1 (탭 이동은 현재 선택 항목에서 시작)
    await expect(health).toHaveAttribute('tabindex', '-1')
  })

  test('분야: 알약 탭으로 대출상품·퇴직연금 목록과 유의사항이 바뀐다', async ({ page }) => {
    await page.goto('/#/Good/Products')
    await page.getByRole('tab', { name: '대출상품' }).click()
    await expect(page).toHaveURL(/department=loan/)
    await expect(page.getByRole('heading', { name: '대출상품 살펴보기' })).toBeVisible()
    await expect(page.getByText('4개 상품')).toBeVisible()
    await expect(page.getByRole('tab', { name: '추천상품' })).toHaveCount(0)
    await expect(page.getByText('대출 금리와 한도는')).toBeVisible()
    await page.getByRole('tab', { name: '퇴직연금' }).click()
    await expect(page.getByText('3개 상품')).toBeVisible()
  })

  test('결과 없음·요청 실패·불러오는 중을 구분해 보여 준다', async ({ page }) => {
    await page.goto('/#/Good/Products?category=건강/상해&mock=empty')
    await expect(page.getByRole('status').filter({ hasText: '해당하는 상품이 없어요' })).toBeVisible()
    await page.goto('/#/Good/Products?mock=error')
    const alert = page.getByRole('alert').filter({ hasText: '불러오지 못했어요' })
    await expect(alert).toBeVisible()
    await alert.getByRole('button', { name: '다시 시도' }).click()
    await expect(page.getByRole('tabpanel').locator('article')).toHaveCount(6)
    await page.goto('/#/Good/Products?mock=loading')
    await expect(page.getByRole('status').filter({ hasText: '불러오는 중' })).toHaveAttribute('aria-busy', 'true')
  })

  test('카드 hover: 카드 −4px·그림 −6px, 키보드 초점은 카드 전체 3px 외곽선', async ({ page }, info) => {
    test.skip(info.project.name !== 'pc', 'hover는 PC에서 확인')
    await page.goto('/#/Good/Products')
    const card = page.locator('article').first()
    await card.scrollIntoViewIfNeeded()
    const before = (await card.boundingBox())!
    await card.hover()
    await page.waitForTimeout(300)
    const after = (await card.boundingBox())!
    expect(Math.round(before.y - after.y)).toBe(4)
    await card.getByRole('link').focus()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    const outline = await card.evaluate((el) => getComputedStyle(el).outlineWidth + ' ' + getComputedStyle(el).outlineStyle)
    expect(outline).toBe('3px solid')
  })

  test('390px: 첫 카드 330px·간격 12px·다음 카드 24px이 보인다', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', '모바일 전용')
    await page.goto('/#/Good/Products')
    const cards = page.locator('article')
    const a = (await cards.nth(0).boundingBox())!
    const b = (await cards.nth(1).boundingBox())!
    expect(Math.round(a.x)).toBe(24)
    expect(Math.round(a.width)).toBe(330)
    expect(Math.round(b.x - (a.x + a.width))).toBe(12)
    expect(Math.round(390 - b.x)).toBe(24)

    // 넘김 표시: 누르면 그 카드로 가고 현재 표시가 따라간다
    const pager = page.getByRole('group', { name: '상품 카드 넘기기' })
    await expect(pager.getByRole('button')).toHaveCount(6)
    await pager.getByRole('button').nth(2).click()
    await expect(pager.getByRole('button').nth(2)).toHaveAttribute('aria-current', 'true')
  })
})

/* ───────────────────────── 보험상품 상세 ───────────────────────── */

test.describe('보험상품 상세 (page-insurance)', () => {
  test('핵심 조건 → 태그 → 기준일 → 자료 → 탭 순서가 유지된다', async ({ page }) => {
    await page.goto(CANCER)
    const order = await page.evaluate(() => {
      const pick = (sel: string) => document.querySelector(sel)
      const els = [
        pick('main dl'),
        pick('main ul[aria-label="상품 특징"]'),
        [...document.querySelectorAll('main p')].find((p) => p.textContent?.includes('PDF로 보기')),
        [...document.querySelectorAll('main a')].find((a) => a.textContent?.includes('상품요약서 PDF')),
        pick('main [role="tablist"]'),
      ]
      return els.map((el) => (el ? el.getBoundingClientRect().top + window.scrollY : -1))
    })
    expect(order.every((y) => y >= 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    await expect(page.locator('main dl dt')).toHaveText(['가입나이', '보험기간', '납입기간', '해약환급금'])
  })

  test('탭: 방향키로 초점·선택·패널 내용이 함께 바뀐다', async ({ page }) => {
    await page.goto(CANCER)
    const features = page.getByRole('tab', { name: '상품특징' })
    const coverage = page.getByRole('tab', { name: '보장내용' })
    await expect(page.getByRole('tab')).toHaveCount(2) // 내용 없는 "알아두실 사항"은 만들지 않음
    await features.focus()
    await page.keyboard.press('ArrowRight')
    await expect(coverage).toBeFocused()
    await expect(coverage).toHaveAttribute('aria-selected', 'true')
    await expect(features).toHaveAttribute('tabindex', '-1')
    const panel = page.getByRole('tabpanel')
    await expect(panel).toHaveAttribute('aria-labelledby', (await coverage.getAttribute('id'))!)
    await expect(panel.getByRole('heading', { name: '가. 주계약 보장내용' })).toBeVisible()
    await page.keyboard.press('Home')
    await expect(features).toBeFocused()
    await expect(panel.getByRole('heading', { name: '가. 상품의 특이사항' })).toBeVisible()
  })

  test('자료 없음: 탭이 없으면 탭 줄을 만들지 않고, 하나면 제목으로 보여 준다', async ({ page }) => {
    const none = INSURANCE_PRODUCTS.find((p) => p.code === 'P80137DT8')!
    await page.goto(`/#/Good/Products/Detail?id=${encodeURIComponent(none.id)}`)
    await expect(page.getByRole('heading', { level: 1, name: none.name })).toBeVisible()
    await expect(page.getByRole('tablist')).toHaveCount(0)
    const one = INSURANCE_PRODUCTS.find((p) => p.code === 'P80133HT4')!
    await page.goto(`/#/Good/Products/Detail?id=${encodeURIComponent(one.id)}`)
    await expect(page.getByRole('tablist')).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 2, name: '상품특징' })).toBeVisible()
  })

  test('출처와 PDF 새 창 안내가 있다', async ({ page }) => {
    await page.goto(CANCER)
    const pdf = page.getByRole('link', { name: '상품요약서 PDF (새 창)' })
    await expect(pdf).toHaveAttribute('target', '_blank')
    await expect(page.getByText('출처: 상품요약서 2쪽', { exact: true }).first()).toBeVisible()
    await expect(page.getByText(/상품요약서 2026\.07\.01 기준/)).toBeVisible()
  })

  test('질문 펼침: Enter로 열고 닫으며, 열리면 출처가 보인다', async ({ page }) => {
    await page.goto(CANCER)
    const q = page.locator('summary', { hasText: '보험기간은 어떻게 되나요?' })
    await q.focus()
    await page.keyboard.press('Enter')
    const fold = page.locator('details', { has: page.locator('summary', { hasText: '보험기간은 어떻게 되나요?' }) })
    await expect(fold).toHaveAttribute('open', '')
    await expect(fold.getByText('30년만기, 90세만기, 종신 중에서')).toBeVisible()
    await expect(fold.getByText('출처: 상품요약서 2–3쪽')).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(fold).not.toHaveAttribute('open', '')
    await expect(q).toBeFocused()
  })

  test('상품을 찾지 못하면 목록으로 돌아가는 행동이 있다', async ({ page }) => {
    await page.goto('/#/Good/Products/Detail?id=product%3A%2FGood%2FNone%3AX')
    await expect(page.getByRole('heading', { name: '상품을 찾을 수 없어요' })).toBeVisible()
    await page.getByRole('link', { name: '상품 목록으로 가기' }).click()
    await expect(page).toHaveURL(/#\/Good\/Products$/)
  })

  test('판매 종료 상품은 판매 상태와 기간을 보여 주고 보험료 계산을 열지 않는다', async ({ page }) => {
    const ended = INSURANCE_PRODUCTS.find((p) => p.sale.status === 'ended')!
    await page.goto(`/#/Good/Products/Detail?id=${encodeURIComponent(ended.id)}`)
    await expect(page.getByText('판매 종료', { exact: true })).toBeVisible()
    await expect(page.getByText(/판매기간 2019\.04\.01/)).toBeVisible()
    await expect(page.getByRole('button', { name: '보험료 계산하기' })).toHaveCount(0)
  })

  test('보험료 계산: 검증 오류(값 유지·aria-invalid) → 계산 중(중복 막음) → 결과', async ({ page }) => {
    await page.goto(CANCER)
    await page.getByRole('button', { name: '보험료 계산하기' }).first().click()
    const birth = page.getByRole('textbox', { name: '생년월일' })
    await birth.fill('1990')
    const submit = page.locator('form button[type="submit"]')
    await submit.click()
    await expect(birth).toHaveAttribute('aria-invalid', 'true')
    await expect(birth).toHaveValue('1990')
    await expect(birth).toBeFocused()
    await expect(page.getByText('숫자 8자리로 입력해 주세요. 예: 19900101')).toHaveCSS('color', 'rgb(180, 35, 24)')
    await birth.fill('19860315')
    await submit.click()
    await expect(page.getByText('성별을 골라 주세요.')).toBeVisible()
    await page.getByRole('radio', { name: '여자' }).check()
    // 계산 중(0.7초)은 느린 검사 환경에서 놓칠 수 있어 상태 변화를 기록해 확인한다
    await submit.evaluate((el) => {
      const seen: string[] = []
      ;(window as unknown as { __busy: string[] }).__busy = seen
      new MutationObserver(() => seen.push(`${el.getAttribute('aria-busy')}|${el.textContent}`)).observe(el, { attributes: true, childList: true, characterData: true, subtree: true })
    })
    await submit.click()
    await expect(page.getByText(/^월 [\d,]+원$/)).toBeVisible()
    const seen = await page.evaluate(() => (window as unknown as { __busy: string[] }).__busy)
    expect(seen.some((s) => s.startsWith('true|계산 중…'))).toBe(true)
    await expect(page.getByRole('radio', { name: '여자' })).toBeChecked()
  })

  test('보험료 계산 실패: 실패 안내를 알리고 입력값은 남긴다', async ({ page }) => {
    await page.goto(`${CANCER}&mock=error`)
    await page.getByRole('button', { name: '보험료 계산하기' }).first().click()
    await page.getByRole('textbox', { name: '생년월일' }).fill('19860315')
    await page.getByRole('radio', { name: '남자' }).check()
    await page.locator('form button[type="submit"]').click()
    await expect(page.getByRole('alert')).toContainText('보험료를 계산하지 못했어요')
    await expect(page.getByRole('textbox', { name: '생년월일' })).toHaveValue('19860315')
  })

  test('700px 이하: 그림을 감추고 탭은 같은 너비', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', '모바일 전용')
    await page.goto(CANCER)
    await expect(page.locator('main header img')).toBeHidden()
    const [a, b] = await page.getByRole('tab').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)))
    expect(a).toBe(b)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  })
})
