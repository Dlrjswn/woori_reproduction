import { defineConfig } from '@playwright/test'

// 검수 기준(재현 가이드 4장): Chrome, 100% 확대, PC 1440×1000 / 모바일 390×844.
// 시스템에 설치된 Chrome을 쓴다(channel: 'chrome') — 브라우저를 따로 내려받지 않는다.
export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  fullyParallel: true,
  // CPU 4개·GPU 없는 검사 환경: 동시에 그리는 창을 2개로 묶고, 소프트웨어 그리기가 느린 만큼 시간을 넉넉히 둔다
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173/',
    channel: 'chrome',
    deviceScaleFactor: 1,
    locale: 'ko-KR',
  },
  projects: [
    { name: 'pc', use: { viewport: { width: 1440, height: 1000 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173/',
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
