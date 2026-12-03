import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // 상대 경로로 빌드: dist를 어느 폴더·하위 경로에 두어도 동작 (HashRouter라 가능)
  base: './',
  // 상위 폴더에 있는 다른 프로젝트의 postcss.config.*를 주워 오지 않도록 빈 설정으로 고정
  css: { postcss: {} },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
})
