import { test as base, type Page } from '@playwright/test'

/*
 * 동작 검사용 page. 이 검사 환경의 Chrome은 GPU 없이 그리기 때문에
 *  1) 헤더 배경 흐림(backdrop-filter) 합성으로 화면이 초당 2장 안팎으로 그려지고,
 *  2) 홈처럼 큰 그림이 많은 화면은 처음 그리는 데 3초쯤 걸린다.
 * 그동안 Playwright의 "안정" 판정(애니메이션 프레임 기준)이 10초 넘게 걸려 검사가 시간 초과된다.
 * 그래서 흐림을 끄고, 화면을 연 뒤 프레임이 다시 매끄러워질 때까지 기다린다.
 * 모양 비교용 스크린샷(screens.spec)은 이 page를 쓰지 않고 그대로 찍는다.
 */
async function waitForSmoothFrames(page: Page) {
  // 최대 10초까지만 기다린다(프레임이 멈춰 있어도 끝나도록 한 번에 1초 넘게 기다리지 않는다)
  await page.evaluate(async () => {
    const t0 = performance.now()
    while (performance.now() - t0 < 10_000) {
      const gap = await new Promise<number>((r) => {
        const s = performance.now()
        const timer = setTimeout(() => r(Infinity), 1000)
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            clearTimeout(timer)
            r(performance.now() - s)
          }),
        )
      })
      if (gap < 60) return
    }
  })
}

const rawGoto = new WeakMap<Page, Page['goto']>()

/** 프레임을 기다리지 않고 바로 연다 (홈 인트로가 재생되는 동안을 검사할 때) */
export function gotoNow(page: Page, url: string) {
  return (rawGoto.get(page) ?? page.goto.bind(page))(url)
}

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      const add = () => {
        const style = document.createElement('style')
        style.textContent = '*, *::before, *::after { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }'
        document.head.append(style)
      }
      if (document.head) add()
      else document.addEventListener('DOMContentLoaded', add, { once: true })
    })
    const goto = page.goto.bind(page)
    rawGoto.set(page, goto)
    const reload = page.reload.bind(page)
    page.goto = async (...args: Parameters<Page['goto']>) => {
      const res = await goto(...args)
      await waitForSmoothFrames(page)
      return res
    }
    page.reload = async (...args: Parameters<Page['reload']>) => {
      const res = await reload(...args)
      await waitForSmoothFrames(page)
      return res
    }
    await use(page)
  },
})

export { expect } from '@playwright/test'
