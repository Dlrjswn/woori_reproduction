/*
 * 주소 → 화면 정보(이름, 분류, 현재 위치, 로그인 필요 여부).
 * 메뉴 링크는 routes/menu.ts, 메뉴 밖 화면은 IA "메뉴 밖 주요 화면"·"푸터"에서 옮겼다.
 */
import { findMenuTrail, menuCategory, MENU_LINKS, pathOf, type CategoryId } from './menu'

export const HOME_PATH = '/Mn'
export const LOGIN_PATH = '/Lgn'

type ScreenDef = { title: string; category?: CategoryId }

/** IA "메뉴 밖 주요 화면" (메뉴 링크와 주소가 같은 화면은 메뉴 쪽 이름을 쓴다) */
const SCREENS: Record<string, ScreenDef> = {
  '/': { title: '홈' },
  '/Mn': { title: '홈' },
  '/Lgn': { title: '로그인' },
  '/Good/Products': { title: '상품 목록', category: 'products' },
  '/Good/Products/Detail': { title: '보험상품 상세', category: 'products' },
  '/Good/Finder': { title: '내게 맞는 보험 찾기', category: 'products' },
  '/cscntr': { title: '고객지원', category: 'support' },
  '/fcl': { title: '소비자보호', category: 'consumer' },
  '/Company/CoMn': { title: '회사소개', category: 'company' },
  '/Company/Disclosure': { title: '공시실', category: 'disclosure' },
  '/admin/content': { title: '콘텐츠 관리' },
}

/** IA "푸터" 약관·방침 문서 (#/Policy/…) */
export const POLICY_DOCS: Record<string, string> = {
  privacy: '고객정보 취급방침',
  rights: '고객권리안내문',
  cctv: '영상정보처리기기 운영관리',
  'credit-use': '개인신용정보 이용·제공 현황',
  group: '그룹사 고객정보 제공 현황',
  terms: '홈페이지 이용약관',
  'efin-service': '전자금융거래서비스이용약관',
  'efin-basic': '전자금융거래기본약관',
  'credit-system': '신용정보활용체제',
}

/** IA "로그인 필요 화면" 7개 */
export const LOGIN_REQUIRED_PATHS: ReadonlySet<string> = new Set(MENU_LINKS.filter((l) => l.login).map((l) => l.to))

export type Crumb = { label: string; to?: string }

export type ScreenInfo = {
  title: string
  category?: CategoryId
  crumbs: Crumb[]
  loginRequired: boolean
  /** 공시실 탭으로 연결된 링크로 들어온 경우 그 탭 이름 */
  disclosureTab?: string
  known: boolean
}

export function resolveScreen(pathname: string, search: string): ScreenInfo {
  const params = new URLSearchParams(search)
  const trail = findMenuTrail(pathname, search)
  const exact = trail && decodeURIComponent(trail.link.to) === decodeURIComponent(pathname + search)
  const def = SCREENS[pathname]
  const loginRequired = LOGIN_REQUIRED_PATHS.has(pathname)

  // 공시실: 탭 링크로 들어오면 공시실의 해당 탭
  if (pathname === '/Company/Disclosure') {
    const tabLink = MENU_LINKS.find((l) => l.disclosureTab && new URLSearchParams(l.to.split('?')[1]).get('tab') === params.get('tab'))
    const crumbs: Crumb[] = [home(), { label: '회사소개', to: '/Company/CoMn' }, { label: '공시실', to: tabLink ? '/Company/Disclosure' : undefined }]
    if (tabLink) crumbs.push({ label: tabLink.label })
    return { title: '공시실', category: 'disclosure', crumbs, loginRequired: false, disclosureTab: tabLink?.label, known: true }
  }

  if (pathname.startsWith('/Policy/')) {
    const doc = POLICY_DOCS[pathname.slice('/Policy/'.length)]
    return { title: doc ?? '약관·방침', crumbs: [home(), { label: doc ?? '약관·방침' }], loginRequired: false, known: Boolean(doc) }
  }

  if (pathname === '/signup' || pathname.startsWith('/signup/')) {
    return { title: '온라인 가입', category: 'products', crumbs: [home(), cat('products'), { label: '온라인 가입' }], loginRequired: false, known: true }
  }

  // 메뉴 링크와 검색어까지 같거나, 메뉴 밖 화면 정의가 없을 때는 메뉴 위치를 따른다
  if (trail && (exact || !def)) {
    const crumbs: Crumb[] = [home(), cat(trail.category.id)]
    if (trail.section && trail.section.title !== trail.category.label && trail.section.title !== trail.link.label) {
      crumbs.push({ label: trail.section.title, to: trail.section.to })
    }
    if (trail.group && trail.group.label !== trail.link.label) crumbs.push({ label: trail.group.label })
    crumbs.push({ label: trail.link.label })
    return { title: trail.link.label, category: trail.category.id, crumbs, loginRequired, known: true }
  }

  if (def) {
    const crumbs: Crumb[] = [home()]
    if (def.category && menuCategory(def.category).label !== def.title) crumbs.push(cat(def.category))
    if (pathname !== '/' && pathname !== HOME_PATH) crumbs.push({ label: def.title })
    return { title: def.title, category: def.category, crumbs, loginRequired, known: true }
  }

  return { title: '찾을 수 없는 화면', crumbs: [home(), { label: '찾을 수 없는 화면' }], loginRequired: false, known: false }
}

/** 현재 화면이 속한 분류 (주 메뉴·보조 링크 표시, 전체메뉴 처음 선택에 사용) */
export function categoryOf(pathname: string, search: string): CategoryId | undefined {
  return resolveScreen(pathname, search).category
}

function home(): Crumb {
  return { label: '홈', to: HOME_PATH }
}

function cat(id: CategoryId): Crumb {
  const c = menuCategory(id)
  return { label: c.label, to: pathOf(c.to) === LOGIN_PATH ? undefined : c.to }
}
