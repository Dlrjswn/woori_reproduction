import { expect, test, type Page } from '@playwright/test'

// 단계마다 늘려 가는 스크린샷 목록. 결과: screenshots/<pc|mobile>/<name>.png
// 비교 대상: reference/captures/<같은 이름>.<pc|mobile>.*
// 문서 캡처는 "동작 줄이기 설정의 정지 화면"이고 모바일은 390×1000 창에서 전체 길이로 기록했다(DS page-*).
// 그래서 동작 줄이기로 찍고, 모바일은 390×844 외에 390×1000 화면(<name>.h1000.png)도 함께 남긴다.
type Shot = {
  name: string
  hash: string
  only?: 'pc' | 'mobile'
  fullPage?: boolean
  /** 모바일에서 390×1000 화면도 찍기 (캡처와 같은 창 높이) */
  tall?: boolean
  prepare?: (page: Page) => Promise<void>
}

const CANCER = '#/Good/Products/Detail?id=product%3A%2FGood%2FPrdHeltInj%3AP80121AB5'

const screens: Shot[] = [
  { name: 'page-home', hash: '#/Mn', fullPage: true, tall: true },
  { name: 'page-products', hash: '#/Good/Products', fullPage: true, tall: true },
  { name: 'page-insurance', hash: CANCER, fullPage: true, tall: true },
  { name: 'state-products-empty', hash: '#/Good/Products?category=건강/상해&mock=empty' },
  { name: 'state-products-error', hash: '#/Good/Products?mock=error' },
  { name: 'state-insurance-notfound', hash: '#/Good/Products/Detail?id=none' },
  { name: 'placeholder-login-required', hash: '#/MyTyli', fullPage: true },
  {
    name: 'menu-products-open',
    hash: '#/Good/Products',
    only: 'pc',
    // 캡처와 같은 상태: 상품 메뉴에 키보드로 들어가 대출가이드·제도안내 묶음을 펼친 상태
    prepare: async (page) => {
      await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '상품', exact: true }).focus()
      await page.keyboard.press('ArrowDown')
      await page.getByRole('button', { name: '대출가이드' }).click()
      await page.getByRole('button', { name: '제도안내' }).click()
      await page.mouse.move(1439, 999)
    },
  },
  {
    name: 'menu-all',
    hash: '#/Mn',
    prepare: async (page) => {
      await page.getByRole('button', { name: '전체메뉴 열기' }).click()
      await expect(page.getByRole('dialog', { name: '전체메뉴' })).toBeVisible()
      await page.mouse.move(0, 0)
    },
  },
]

/** 지연 로딩 그림까지 모두 받은 뒤 찍는다 */
async function settle(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    for (const img of document.querySelectorAll('img')) img.loading = 'eager'
    await Promise.all(
      [...document.images].map((img) =>
        img.complete
          ? null
          : new Promise((r) => {
              img.addEventListener('load', r, { once: true })
              img.addEventListener('error', r, { once: true })
            }),
      ),
    )
  })
}

for (const shot of screens) {
  test(`screenshot ${shot.name}`, async ({ page }, testInfo) => {
    test.skip(Boolean(shot.only) && shot.only !== testInfo.project.name)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`/${shot.hash}`)
    await expect(page.locator('main h1')).toBeVisible()
    await shot.prepare?.(page)
    await settle(page)
    await page.mouse.move(0, 0)
    await page.screenshot({ path: `screenshots/${testInfo.project.name}/${shot.name}.png`, fullPage: shot.fullPage ?? false })
    if (shot.tall && testInfo.project.name === 'mobile') {
      await page.setViewportSize({ width: 390, height: 1000 })
      await settle(page)
      await page.screenshot({ path: `screenshots/mobile/${shot.name}.h1000.png`, fullPage: true })
    }
  })
}
