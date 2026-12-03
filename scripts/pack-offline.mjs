// 인터넷·Node가 없는 Windows PC에서 볼 수 있도록 묶음을 만든다.
// 결과: offline-package/ (site/ = 빌드 결과, 실행.bat + serve.ps1 = PowerShell 웹서버)
// 사용: npm run pack:offline  → offline-package 폴더를 통째로 옮겨 실행.bat 더블클릭
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const out = join(root, 'offline-package')
const offline = join(root, 'scripts', 'offline')

if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html 이 없습니다. 먼저 npm run build 를 실행하세요.')
  process.exit(1)
}

// 폴더 자체는 남기고 안만 비운다. 탐색기나 실행 중인 서버가 폴더를 잡고 있어도 실패하지 않도록.
mkdirSync(out, { recursive: true })
for (const name of readdirSync(out)) rmSync(join(out, name), { recursive: true, force: true })
cpSync(dist, join(out, 'site'), { recursive: true })
cpSync(join(offline, 'serve.ps1'), join(out, 'serve.ps1'))
cpSync(join(offline, '실행.bat'), join(out, '실행.bat'))
writeFileSync(
  join(out, '읽어주세요.txt'),
  '﻿' +
    [
      '우리라이프 재현 화면 (오프라인 실행용)',
      '',
      '1. 이 폴더를 통째로 원하는 위치에 복사합니다.',
      '2. 실행.bat 을 더블클릭합니다.',
      '3. 브라우저가 자동으로 열립니다. 안 열리면 창에 보이는 주소(http://localhost:8080/ 등)를 직접 엽니다.',
      '4. 끝낼 때는 검은 창을 닫습니다.',
      '',
      '- Node.js, 인터넷, 관리자 권한이 필요 없습니다. Windows 기본 PowerShell만 사용합니다.',
      '- site\\index.html 을 직접 더블클릭하면 화면이 하얗게 나옵니다. 반드시 실행.bat 으로 여세요.',
      '- 사내 보안 정책으로 PowerShell 실행이 막혀 있으면, Python이 있는 경우',
      '  site 폴더에서 python -m http.server 8080 을 실행하고 http://localhost:8080/ 을 엽니다.',
      '',
    ].join('\r\n'),
)
console.log(`완료: ${out}`)
