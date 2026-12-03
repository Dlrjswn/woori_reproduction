# assets-from-sot 목록

`sot/woori_life_design_system.html`에 base64로 들어 있던 파일을 꺼낸 것입니다. 꺼내는 방법은 `sot/REPRODUCTION_GUIDE.md`의 "내장된 그림·글꼴 꺼내기"와 같습니다(같은 정규식을 쓰고, 이름은 base64 문자열 MD5의 앞 10자리).
- 이 PC에는 Python이 없어서 같은 규칙을 PowerShell로 옮겨 실행했습니다.
- 가벼운 사본 `sot-lite/design_system.lite.html`에서는 각 자리가 `[asset:파일명]`으로 바뀌어 있습니다.

- 고유 파일 236개: 그림 143개(webp 128, jpeg 12, png 3) + 글꼴 woff2 93개. 문서 안에서 쓰인 횟수는 모두 354번입니다.
- 함께 만든 파일: `pretendard-subset.css`(조각 글꼴 92개의 unicode-range를 문서에 적힌 그대로 옮긴 것). 이 INDEX.md.
- **용도** 열: `구현` = 화면에 실제로 쓰는 파일 / `대조` = 실제 화면 캡처라서 비교에만 쓰고 화면에 붙이지 않는 파일(가이드 2장).
- 위치는 디자인 시스템의 섹션 id입니다(사본에서 `id="…"`로 찾으면 됩니다).

## 1. 로고 (4)

| 파일 | 크기(px) | 위치 | 무엇 | 용도 |
|---|---|---|---|---|
| `c4e9f63c91.png` | 433×107 | 문서 머리, `c-BrandHeader`, `logo`(흰 바탕·옅은 바탕 예시) | 우리라이프 공식 로고(심볼+글자, 컬러) | 구현 — 헤더. 너비 168 → 144 → 120 → 100px |
| `be521a2f8e.png` | 390×72 | `c-SiteFooter` (`.ds-quiet-group img`) | 우리금융그룹 로고, **글자가 흰색**인 어두운 바탕용. 푸터 바탕 `#333a46` 위에 놓임 | 구현 — 푸터 그룹 영역. PC 112px, 모바일 96px |
| `9617fce626.webp` | 3334×3334 | `logo` 섹션 "우리금융그룹" | 우리금융그룹 로고 **컬러판**(정사각형 캔버스, 위아래 여백이 큼) | 참고 — 밝은 바탕에 쓸 때만. 현재 화면에서는 쓰는 곳이 없음 |
| `c28d4ee5ea.png` | 600×586 | 홈 첫 화면 미리보기 iframe(`ds-home-desktop`, `ds-home-mobile`) 안 `.home-device-back` | 우리 심볼만 있는 그림(글자 없음). 홈 첫 화면의 입체 휴대폰 **뒷면**에 붙는 그림, `alt=""` | 구현 — 홈 첫 화면(c-HomeHero) 휴대폰 뒷면 |

## 2. 2.5D 오브젝트 (22) — 위치 `objects`

공통 규칙: 원본 640×640, 바탕 투명. `object-fit: contain`, 흰 카드(`surface`) 위에만 둡니다. 옆에 이름이 있으므로 `alt=""`입니다.
표시 크기는 고객지원·소비자보호 카드 72px(모바일 64px), 홈 업무 카드는 PC 72px·모바일 52px입니다.

### 업무 (홈 업무 카드, `c-ServiceTiles`) · 8종
| 파일 | 원래 이름 | 뜻 |
|---|---|---|
| `b4db54f82c.webp` | service-objects/claim | 보험금 청구 |
| `f3230e4f95.webp` | service-objects/claim-status | 청구 현황 |
| `07c8b4b124.webp` | service-objects/contract | 계약 조회 |
| `92f4580da7.webp` | service-objects/premium | 보험료 납입 |
| `e40271fceb.webp` | service-objects/loan | 보험계약대출 |
| `57564b0e29.webp` | service-objects/hidden-money | 미수령 보험금 |
| `10df17764b.webp` | service-objects/documents | 필요 서류 |
| `80d0a838a0.webp` | service-objects/products | 보험상품 |

### 고객지원 (고객지원 첫 화면·홈 하단) · 6종
| 파일 | 원래 이름 | 뜻 |
|---|---|---|
| `45ae5e7265.webp` | support-objects/callcenter | 콜센터 |
| `395af381b3.webp` | support-objects/online | 온라인창구 |
| `768cc74675.webp` | support-objects/faq | 자주 묻는 질문 |
| `8e05dbac5f.webp` | support-objects/documents | 구비서류 |
| `6b0559d89d.webp` | support-objects/branch | 지점 안내 |
| `5702105b68.webp` | support-objects/voice | 고객의 소리 |

### 소비자보호 (소비자보호 첫 화면) · 8종
| 파일 | 원래 이름 | 뜻 |
|---|---|---|
| `885773e561.webp` | consumer-objects/charter | 보호헌장 |
| `2762a24319.webp` | consumer-objects/consumer-rights | 소비자 권리 |
| `9d56f82182.webp` | consumer-objects/complaint-process | 민원 처리 |
| `2cf00d7f33.webp` | consumer-objects/product-process | 상품 개발 |
| `e241fdacb6.webp` | consumer-objects/internal-control | 내부통제 |
| `c946533d03.webp` | consumer-objects/incident-report | 금융사고 신고 |
| `1350a63a86.webp` | consumer-objects/phishing | 금융사기 예방 |
| `52179126be.webp` | consumer-objects/vulnerable | 금융취약계층 |

## 3. 상품·분류 그림 (65) — 위치 `objects` "상품 그림"

부드러운 입체 재질에 밝은 색입니다. 상품 카드 위쪽 그림 영역에 원본 비율 그대로 두고, 그림 안에 글자를 넣지 않습니다. 용도는 모두 `구현`입니다.
문서에서는 이름표가 그림 **뒤**에 붙어 있어 그 순서대로 짝지었습니다. 부품 섹션에서 같은 파일이 다시 쓰이는 곳과 대조해 이름과 뜻이 맞는 것도 확인했습니다.

| 파일 | 이름 | 다른 곳에서 쓰는 자리 |
|---|---|---|
| `d056366474.webp` | abl-annuity | |
| `0ad5ea081c.webp` | abl-bank-dollar-annuity | |
| `84784c007c.webp` | abl-bank-hybrid-annuity | |
| `f3d23620e0.webp` | abl-bank-safe | |
| `7e91e3697c.webp` | abl-cancer | |
| `c63144cb7b.webp` | abl-care | |
| `b6999cb278.webp` | abl-child | |
| `6605c9a527.webp` | abl-health-fixed | |
| `3dca1744bb.webp` | abl-health-renew | |
| `4cd782573f.webp` | abl-inherit | |
| `6e5578fb78.webp` | abl-life-double | |
| `99bc89c7cd.webp` | abl-life-dream | |
| `5c7e3ba436.webp` | abl-life-seven | |
| `7218ac381e.webp` | abl-life-triple | |
| `f67b8412ed.webp` | abl-online-accident | |
| `77c17845d5.webp` | abl-online-annuity | |
| `5bfeac7a7a.webp` | abl-online-cancer | |
| `e349ce2ac9.webp` | abl-online-five-cancer | |
| `7f68f20670.webp` | abl-online-health-package | |
| `fe83750a62.webp` | abl-online-health | |
| `ceafaf17fa.webp` | abl-online-savings-bonus | |
| `f010c75657.webp` | abl-online-savings-fixed | |
| `86202394a4.webp` | abl-online-term | |
| `5b8c987610.webp` | abl-online-tooth | |
| `9eb325b12f.webp` | abl-refund | |
| `3e74548569.webp` | abl-surgery | |
| `1773512919.webp` | abl-tooth | |
| `3ac26a58a7.webp` | abl-women | |
| `967d975684.webp` | annuity | `c-ProductCategories` 연금/저축 |
| `65311905e3.webp` | bancassurance | `c-ProductCategories` 방카슈랑스 |
| `cb18e0b47e.webp` | cancer | |
| `2a74c0e458.webp` | child | |
| `00acec0105.webp` | children | `c-ProductCategories` 어린이 |
| `4d740ca5b2.webp` | dongyang-tooth | |
| `71252bfc4a.webp` | dy-annuity | `c-ProductCard` 우리WON하는누구나행복연금보험 |
| `f60f24d6aa.webp` | dy-cancer | `c-ProductCard`·`c-CompactProductCard` 우리WON하는암보험 |
| `1529e3860a.webp` | dy-child-dream | |
| `756944fc6b.webp` | dy-child-grow | |
| `b22b13b7ec.webp` | dy-dementia | |
| `1ea77dde9c.webp` | dy-health-cover | |
| `646d352989.webp` | dy-health | |
| `6f94065f07.webp` | dy-life-affordable | `c-ProductCard` 우리WON하는알뜰플러스종신보험 |
| `6b9dc8c953.webp` | dy-life-five | |
| `910ac9a9c2.webp` | dy-life-seven | |
| `400e1fcb88.webp` | dy-life-simple | |
| `9f0604cd15.webp` | dy-life-universal | |
| `0578036c67.webp` | dy-online-accident | |
| `62278032b8.webp` | dy-online-cancer | |
| `57cd4aaf79.webp` | dy-online-flu | |
| `e689bd0394.webp` | dy-online-health-check | |
| `af3799e697.webp` | dy-online-saving | |
| `4039ebfa34.webp` | dy-online-traffic | |
| `da80595a7f.webp` | dy-treatment | |
| `99283a687a.webp` | family | |
| `6059f22974.webp` | flu | |
| `3241e38e70.webp` | health-accident | `c-ProductCategories` 건강/상해 |
| `b7fc8110b7.webp` | life-protection | `c-ProductCategories` 종신/정기 |
| `2e15306a94.webp` | loan-apartment | |
| `a7926f6a3d.webp` | loan-jeonse | |
| `607b6cef17.webp` | loan-policy | |
| `a5a9fbd39f.webp` | loan-rental-housing | |
| `4a08d254f4.webp` | online | `c-ProductCategories` 온라인 |
| `849d853107.webp` | recovery | |
| `0964aa0194.webp` | retirement | |
| `297dd35a7e.webp` | tailored | |

## 4. 사진 (1)

| 파일 | 위치 | 무엇 | 용도 |
|---|---|---|---|
| `edb325c289.webp` | `c-CompanyHero` | 동양생명과 ABL생명 로고가 보이는 두 사옥의 합성 이미지. 문서의 alt도 이 문장 그대로임 | 구현 — 회사소개 첫 화면 |

## 5. 실제 화면 캡처 (51) — 용도 모두 `대조`

화면에 붙이지 않고, Playwright 스크린샷과 나란히 비교할 때만 씁니다. 크기는 너비×전체 높이입니다.

| 위치 | 화면 | PC (1440) | 모바일 (390) |
|---|---|---|---|
| `page-home` | 홈 | `94c954e8d8.webp` 1440×3153 | `db2f29463f.webp` 390×3480 |
| `page-products` | 상품 목록 | `c4ef901191.webp` 1440×2235 | `9c63fbe03e.webp` 390×2023 |
| `page-finder` | 내게 맞는 보험 찾기 — 처음 | `9c4d0c7577.webp` 1440×1000 | `7819c7d1bc.webp` 390×1161 |
| `page-finder` | 내게 맞는 보험 찾기 — 결과 | `721a85d7cc.webp` 1440×2300 | `d55c51253a.webp` 390×3200 |
| `page-insurance` | 보험상품 상세 | `b5cc4c855d.webp` 1440×3814 | `c49fe0bb1b.webp` 390×4784 |
| `page-loan` | 보험계약대출 | `63220fca52.webp` 1440×2676 | `9718003aa7.webp` 390×3588 |
| `page-landings` | 고객지원 첫 화면 | `5bd84573b9.webp` 1440×1749 | `e447d6544c.webp` 390×2827 |
| `page-landings` | 소비자보호 첫 화면 | `a4fd8bac62.webp` 1440×1713 | `b3b18408ef.webp` 390×2492 |
| `page-documents` | 고객센터 안내 | `678c1e5a27.webp` 1440×1187 | `4f400ec575.webp` 390×2238 |
| `page-lists` | 자주 묻는 질문 목록 | `0face71479.webp` 1440×1755 | `d692c35d68.webp` 390×2396 |
| `page-lists` | 질문 목록(전체 길이) | `099da7a62d.webp` 1440×10278 | `e3084c0938.webp` 390×11027 |
| `page-lists` | 공시 목록 | `4f0834aaa0.webp` 1440×1678 | `9d29118a1b.webp` 390×2943 |
| `page-my` | MY | `cfdfe206c0.jpeg` 1440×1000 | `2b72c91310.jpeg` 390×1279 |
| `page-login` | 로그인 | `d66afc47f0.jpeg` 1440×1122 | `ee800e5a60.jpeg` 390×1142 |
| `page-signup` | 온라인 가입 불가 상태 | `496f2490dc.jpeg` 1440×1000 | `31f891b609.jpeg` 390×1000 |
| `page-signup` | 가입 준비 | `43e0e43d66.webp` 1440×1388 | `0fd4c7d20d.jpeg` 390×1685 |
| `page-signup` | 가입 동의 | `529a1781a1.webp` 1440×1198 | `c748987fe0.jpeg` 390×1575 |
| `page-signup` | 본인 인증 | `5de651324b.jpeg` 1440×1000 | `9e2906fd37.jpeg` 390×1252 |
| `page-company` | 회사소개 | `300edc74a8.webp` 1440×1902 | `a7465b2c52.webp` 390×3497 |
| `page-company` | 연혁 | `9f0083206f.webp` 1440×1900 | `bfdc234fde.webp` 390×2434 |
| `page-company` | 브랜드 소개 | `013b2b1fce.webp` 1440×3437 | `15bde937f2.webp` 390×3510 |
| `page-company` | 통합 안내 | `260ce96543.webp` 1440×3399 | `02e051e157.webp` 390×4975 |
| `page-admin` | 콘텐츠 관리 로그인 | `cfb8e982a9.jpeg` 1440×1000 | `81e2798d51.jpeg` 390×1000 |
| `page-policy` | 약관·방침 문서 | `0cc60dbdfc.webp` 1440×1838 | `e31b555b9f.webp` 390×2361 |
| `c-BrandHeader` | 전체메뉴 | `4cc2a88adf.webp` 1440×1000 | `0ac48ede77.webp` 390×844 |
| `c-BrandHeader` | 펼친 상품 메뉴 | `becc9d0db9.webp` 1440×1000 | — |

## 6. 글꼴 (93) — Pretendard Variable (SIL OFL 1.1)

| 파일 | 위치 | 무엇 | 용도 |
|---|---|---|---|
| `6b0ed2fe72.woff2` (약 2MB) | 문서 `<head>`의 `@font-face` | Pretendard Variable 전체 파일, weight 45–920 | 구현 — 간단히 쓸 때 |
| 조각 92개 (`5a68902b65.woff2` … `52659d7a69.woff2`, 각 8–43KB) | 홈 미리보기 iframe 2곳(`ds-home-desktop`, `ds-home-mobile`)의 `@font-face [0]~[91]` | 같은 글꼴을 unicode-range로 나눈 조각. 두 iframe에 같은 내용이 들어 있어 각각 2번씩 나옴 | 구현 — `pretendard-subset.css`로 불러 필요한 글자만 받기(권장) |

## 7. 꺼내지 않은 것

- `data:image/svg+xml,…`(base64가 아님) 3곳: 새 창 링크에 붙는 24×24 선 아이콘(`M14 4h6v6M20 4 10 14M10 5H5v14h14v-5`)입니다. 사본에 그대로 남아 있습니다.

## 8. 정리하면서 발견한 점 (docs/gaps.md에 적을 후보)

- **우리금융그룹 로고 파일이 두 가지**입니다. `logo` 섹션에는 컬러판(`9617fce626`)이 있고, 실제 푸터 부품은 흰 글자판(`be521a2f8e`)을 씁니다. 바탕색이 달라서 생긴 변형으로 보이므로, 푸터에는 부품에 쓰인 흰 글자판을 쓰면 됩니다.
- **분류 수가 다릅니다.** 디자인 시스템의 상품 분류 선택(`c-ProductCategories`)에는 **방카슈랑스**를 포함해 6개가 있지만, IA의 보험상품 메뉴에는 5개(건강/상해, 종신/정기, 연금/저축, 어린이, 온라인=인터넷보험)뿐입니다.
