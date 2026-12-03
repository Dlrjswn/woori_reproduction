# 우리라이프 홈페이지 React 재현

## 목표
sot/ 폴더의 세 문서만 기준으로 우리라이프 홈페이지를 React로 다시 만든다.
**레이아웃·UI·동작을 문서와 똑같이 맞추는 것이 최우선**이다.

## 기준 문서
- sot/woori_life_design_system.html: 색·글꼴·간격, 화면 14종, 부품, 동작, 접근성 (모양의 기준)
- sot/woori_life_ia.html: 메뉴 77개 링크, 주소, 로그인 필요 화면, 푸터 (구조의 기준)
- sot/REPRODUCTION_GUIDE.md: 만드는 순서와 검수 방법
- 디자인 시스템 원본은 23MB라 직접 읽지 말고 sot-lite/design_system.lite.html(base64 제거본)을 읽는다.
  섹션은 id로 찾는다 (page-home, page-products, c-BrandHeader, c-ProductCard 등).

## 기술 스택
- React 18 + Vite + TypeScript
- 라우팅: react-router의 HashRouter (주소는 IA 문서의 #/... 주소를 대소문자까지 그대로)
- 스타일: CSS Modules + 전역 CSS 변수. 변수 이름은 디자인 시스템 이름 그대로(blue, text-strong, surface, control-height 등)
- Tailwind나 UI 라이브러리(MUI 등) 쓰지 않음. 문서에 없는 색·간격·그림자·애니메이션을 새로 만들지 않음
- 글꼴: Pretendard (assets/에서 꺼낸 파일 사용)

## 데이터 규칙 (재현 가이드 1장 예외)
- 상품·FAQ·공지·계약 데이터는 **임시 데이터를 넣어도 된다.** 재현 가이드의 "빈 상태로 두기" 규칙보다 이 규칙이 우선이다.
- 임시 데이터는 모두 src/mocks/ 에만 두고, 화면 컴포넌트에 문구를 하드코딩하지 않는다.
- 개수는 문서 기준에 맞춘다(상품 48, FAQ 156 등). 단, 빈 상태·오류 상태 화면도 따로 확인할 수 있게 만든다.
- 데모 로그인은 sessionStorage로 처리한다 (IA "로그인 필요 화면" 7개).

## 작업 방식
- 단계별로 진행하고, 단계가 끝날 때마다 Playwright로 PC 1440×1000, 모바일 390×844 스크린샷을 찍어
  디자인 시스템 안의 실제 화면 캡처와 비교한 뒤 차이를 보고한다.
- 문서끼리 어긋나거나 문서에 값이 없으면 임의로 정하지 말고 docs/gaps.md에 적고 가장 가까운 문서 값을 쓴다.
- 화면 문구는 한국어, 장식용 영어·이모지 없음, word-break: keep-all.