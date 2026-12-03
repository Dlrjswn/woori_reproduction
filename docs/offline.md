# 오프라인(내부망) 실행

인터넷과 Node.js가 없는 Windows PC에서 재현 화면을 보는 방법.

## 묶음 만들기 (Node가 있는 PC에서)

```
npm ci
npm run pack:offline
```

`offline-package/` 폴더가 생긴다. 내부망으로 옮기기 쉽도록 **이 폴더도 git에 커밋**한다
(`.gitattributes`로 줄바꿈 변환 없이 저장). 화면 코드를 고치면 다시 만들어 함께 커밋해야 최신 상태가 유지된다.

```
offline-package/
├─ 실행.bat          더블클릭하면 서버를 띄우고 브라우저를 연다
├─ serve.ps1         PowerShell 5.1 웹서버 (localhost 전용, 설치·관리자 권한 불필요)
├─ site/             빌드 결과
└─ 읽어주세요.txt
```

- 빌드는 `base: './'`(상대 경로)라 어느 폴더·하위 경로에 두어도 된다. 화면 주소는 HashRouter(`#/...`)라 서버 설정이 필요 없다.
- 8080이 사용 중이면 8081~8099 중 빈 포트를 쓴다.
- 원본: `scripts/offline/serve.ps1`, `scripts/offline/실행.bat`, `scripts/pack-offline.mjs`.
  `serve.ps1`은 PowerShell 5.1이 한글을 읽을 수 있도록 **UTF-8(BOM)** 으로 저장한다. `실행.bat`은 영문만 쓴다.

## 실행

1. `offline-package` 폴더를 통째로 복사한다.
2. **탐색기에서** `실행.bat`을 더블클릭한다. (VS Code 파일 목록에서 더블클릭하면 편집기로 열릴 뿐 실행되지 않는다.)
3. 브라우저가 `http://localhost:8080/`으로 열린다. 끝낼 때는 검은 창을 닫는다.

`site/index.html`을 직접 더블클릭하면(`file://`) 스크립트가 막혀 하얀 화면이 나온다.

## 내부망 PC 사전 점검

`Win + R` → `powershell`. 창이 안 열리면 PowerShell이 막힌 것이므로 7번으로.

| # | 확인 | 명령 | 통과 기준 |
|---|---|---|---|
| 1 | 언어 모드 | `$ExecutionContext.SessionState.LanguageMode` | `FullLanguage` (`ConstrainedLanguage`면 serve.ps1 동작 불가) |
| 2 | 실행 정책 | `Get-ExecutionPolicy -List` | `MachinePolicy`·`UserPolicy`가 `Undefined` (값이 있으면 그룹 정책이 Bypass보다 우선) |
| 3 | 서버 열기 | `$l = New-Object System.Net.Sockets.TcpListener([Net.IPAddress]::Loopback, 8080); $l.Start(); 'OK'; $l.Stop()` | `OK` ("사용 중" 오류는 괜찮음, 다음 포트 사용) |
| 4 | 브라우저 | `(Get-Item "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe").VersionInfo.ProductVersion` (Chrome은 `C:\Program Files\Google\Chrome\Application\chrome.exe`) | Edge·Chrome **111 이상** (Vite 기본 빌드 대상). IE 불가 |
| 5 | 스크립트 실행 | `powershell -NoProfile -ExecutionPolicy Bypass -Command "'스크립트 실행 OK'"` | 문구가 그대로 출력 |
| 6 | 실제 실행 | 탐색기에서 `실행.bat` 더블클릭 | 보안 프로그램 차단 없이 화면이 열림 |
| 7 | 대안 | `python --version` | 버전이 나오면 `site` 폴더에서 `python -m http.server 8080` |

PowerShell·`.bat`·Python이 모두 막혀 있으면 IIS 같은 사내 웹서버에 `site/` 안의 파일을 올린다.

## 알려진 사항

- 브라우저 콘솔의 `favicon.ico` 404는 프로젝트에 파비콘이 없어서 생기며 화면과 무관하다.
- 빌드 결과에 보이는 외부 주소(`w3.org`, `reactjs.org`, `reactrouter.com`)는 SVG 이름공간·오류 문구일 뿐 요청을 보내지 않는다. `woorifg.com`은 푸터 링크(누를 때만 이동).
- 상위 폴더에 다른 프로젝트의 `postcss.config.*`가 있으면 Vite가 주워 와 빌드가 깨지므로 `vite.config.ts`에서 `css.postcss: {}`로 막아 두었다.
