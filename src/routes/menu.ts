/*
 * IA "머리줄 구성"·"메뉴 구조" (sot/woori_life_ia.html) 그대로.
 * 주소는 대소문자까지 IA와 같게 쓴다. 77개 링크 = My 7 + 상품 22 + 고객지원 8 + 소비자보호 15 + 회사소개 25
 * (열 제목·바로가기 카드·바로가기 아래 링크 제외).
 * My 분류는 사용자 요청으로 헤더·전체메뉴에서 뺐다(hidden). 주소·로그인 필요 표시는 홈 업무 타일이 쓰므로 남긴다(docs/gaps.md).
 */

export type MenuLink = {
  kind: 'link'
  label: string
  /** 해시 뒤 주소. 예: '/Good/Products?category=어린이' */
  to: string
  /** IA "로그인" 표시: 데모 로그인이 필요한 화면 */
  login?: boolean
  /** IA "정적" 표시: 같은 내용의 정적 HTML 주소 */
  staticPath?: string
  /** IA "공시실 탭으로 연결" 표시 */
  disclosureTab?: boolean
}

/** IA ▸ 묶음: 처음에 접혀 있고 누르면 · 링크가 펼쳐진다(링크가 아니라 펼침 버튼). */
export type MenuGroup = {
  kind: 'group'
  label: string
  children: MenuLink[]
}

export type MenuItem = MenuLink | MenuGroup

/** 열 안의 한 묶음(열 제목 + 항목). 한 열에 여러 묶음이 쌓일 수 있다(회사소개). */
export type MenuSection = {
  title: string
  /** IA에 주소가 적힌 열 제목만 링크가 된다 */
  to?: string
  items: MenuItem[]
}

export type MenuColumn = MenuSection[]

export type CategoryId = 'my' | 'products' | 'support' | 'consumer' | 'company' | 'disclosure'

export type MenuCategory = {
  id: CategoryId
  label: string
  /** 주 메뉴·전체메뉴 분류 제목의 주소 */
  to: string
  /** 로그인 뒤 주 메뉴 주소(My) */
  toWhenLoggedIn?: string
  /** 머리줄 가운데 주 메뉴(펼침 패널 있음) 여부 */
  mainNav: boolean
  /** 헤더·전체메뉴에 보이지 않는 분류(주소는 그대로 쓴다) */
  hidden?: boolean
  columns: MenuColumn[]
  shortcut?: { title: string; description: string; to: string }
  /** 바로가기 카드 아래 링크(상품 패널만) */
  extraLink?: { label: string; to: string }
}

const link = (label: string, to: string, extra: Partial<MenuLink> = {}): MenuLink => ({ kind: 'link', label, to, ...extra })
const login = (label: string, to: string): MenuLink => link(label, to, { login: true })
const disclosure = (label: string, to: string): MenuLink => link(label, to, { disclosureTab: true })
const consumerStatic = (label: string, to: string): MenuLink =>
  link(label, to, { staticPath: `/consumer/${to.slice(to.lastIndexOf('/') + 1).toLowerCase()}` })
const group = (label: string, children: MenuLink[]): MenuGroup => ({ kind: 'group', label, children })

export const MENU: MenuCategory[] = [
  {
    id: 'my',
    label: 'My',
    to: '/Lgn?next=/MyTyli',
    toWhenLoggedIn: '/MyTyli',
    mainNav: false,
    hidden: true,
    columns: [
      [{ title: 'My', items: [login('My 홈', '/MyTyli')] }],
      [
        {
          title: '보험',
          items: [
            login('내 계약 조회', '/indvins/myCtrLst'),
            login('보험료 납입', '/indvins/premDpsCtr'),
            group('보험금 청구', [
              login('보험금 청구', '/indvins/acctClapdClmNtc'),
              login('청구 진행 조회', '/indvins/acctClapdClmPcndSlc'),
            ]),
            group('보험금 출금/조회', [login('미수령 보험금', '/indvins/srdrRfDfmtCtrSlc')]),
          ],
        },
      ],
      [{ title: '대출', items: [group('계약대출', [login('계약대출 신청', '/inscntr/insCtLonCtrGen')])] }],
    ],
    shortcut: { title: 'My 홈', description: '가입한 보험, 청구와 납입 현황을 한곳에서 확인하세요', to: '/Lgn?next=/MyTyli' },
  },
  {
    id: 'products',
    label: '상품',
    to: '/Good/Products',
    mainNav: true,
    columns: [
      [
        {
          title: '보험상품',
          to: '/Good/Products',
          items: [
            link('건강/상해보험', '/Good/Products?category=건강/상해'),
            link('종신보험/정기보험', '/Good/Products?category=종신/정기'),
            link('연금보험/저축보험', '/Good/Products?category=연금/저축'),
            link('어린이보험', '/Good/Products?category=어린이'),
            link('온라인보험', '/Good/Products?category=인터넷보험'),
          ],
        },
      ],
      [
        {
          title: '대출상품',
          to: '/Good/Products?department=loan',
          items: [
            link('보험계약대출', '/Good/PrdInsLon'),
            link('수호천사아파트론', '/Good/PrdLonAptNtc'),
            link('일반전세보증금대출', '/Good/PrdLonLhGuAmtNtc'),
            link('임대아파트전세보증금대출', '/Good/PrdLonApt'),
            group('대출가이드', [
              link('대출청약철회권', '/Good/LonCtrWdrwRghtNtc'),
              link('금리인하요구권', '/Good/IntrDownRqreRghtNtcIndv'),
              link('채무조정요청권', '/Good/DetRmdtReqRght'),
            ]),
          ],
        },
      ],
      [
        {
          title: '퇴직연금',
          to: '/Good/Products?department=pension',
          items: [
            group('제도안내', [
              link('확정급여형(DB)', '/Good/Pension/RtAntyOvrlNtc'),
              link('확정기여형(DC)', '/Good/Pension/PrdRtAntyDC'),
              link('개인형퇴직연금(IRP)', '/Good/Pension/PrdRtAntyIRP'),
            ]),
            group('운용상품', [
              disclosure('원리금보장형', '/Company/Disclosure?tab=pension-rate'),
              disclosure('실적배당형', '/Company/Disclosure?tab=pension-fund'),
              link('디폴트옵션', '/Good/Pension/RtAntyDfltOptnNtc'),
            ]),
            group('연금솔루션', [
              link('투자가이드', '/Good/Pension/IvstNtc'),
              link('투자성향별 포트폴리오', '/Good/Pension/IvstBasOptn'),
            ]),
            link('가입자교육', '/Good/Pension/RtAntyClmbEdun'),
            disclosure('공지사항', '/Company/Disclosure?tab=pension-notice'),
          ],
        },
      ],
    ],
    shortcut: { title: '상품 전체 보기', description: '보험, 대출, 퇴직연금을 한곳에서 살펴보세요', to: '/Good/Products' },
    extraLink: { label: '내게 맞는 보험 찾기', to: '/Good/Finder' },
  },
  {
    id: 'support',
    label: '고객지원',
    to: '/cscntr',
    mainNav: true,
    columns: [
      [
        {
          title: '고객지원',
          to: '/cscntr',
          items: [
            link('콜센터', '/cscntr/csGdNtc'),
            link('자주하는질문', '/cscntr/csFaqLst'),
            link('구비서류안내', '/cscntr/csDocLst'),
            link('위치안내', '/cscntr/csBrOfcInq'),
          ],
        },
      ],
      [{ title: '온라인창구', items: [link('이용안내', '/cscntr/csCallCetr'), link('보안프로그램', '/cscntr/csAttMtt')] }],
      [{ title: '공지/이벤트', items: [link('공지사항', '/cscntr/csCmKn'), link('이벤트', '/cscntr/csCmKnEvt')] }],
    ],
    shortcut: { title: '자주 묻는 질문', description: '궁금한 내용을 검색하거나 질문을 골라 보세요', to: '/cscntr/csFaqLst' },
  },
  {
    id: 'consumer',
    label: '소비자보호',
    to: '/fcl',
    mainNav: true,
    columns: [
      [
        {
          title: '소비자보호',
          to: '/fcl',
          items: [
            consumerStatic('보호헌장/조직', '/fcl/csFncCsmrSfgd'),
            consumerStatic('내부통제규정', '/fcl/csFncCsmrSfgdStd'),
            consumerStatic('소비자보호 우수사례', '/cscntr/csFncSupExmp'),
            consumerStatic('고객의소리', '/cscntr/csQna'),
            consumerStatic('CCM 소비자중심경영', '/cscntr/CsCcmInt'),
            consumerStatic('비대면 금융사고 책임분담', '/cscntr/CsNfFncAcidt'),
          ],
        },
      ],
      [
        {
          title: '소비자보호체계',
          items: [
            consumerStatic('민원처리 진행절차', '/cscntr/csCvapDlng'),
            consumerStatic('상품개발 진행절차', '/cscntr/csPdtDev'),
            consumerStatic('상품판매 내부준칙', '/cscntr/csPdtSalRule'),
          ],
        },
      ],
      [
        {
          title: '소비자보호공시',
          items: [
            disclosure('민원건수공시', '/Company/Disclosure?tab=complaints'),
            disclosure('소비자보호 실태평가', '/Company/Disclosure?tab=evaluation'),
          ],
        },
      ],
      [
        {
          title: '소비자보호정보',
          items: [
            consumerStatic('소비자권리 안내', '/cscntr/csFnViltCnCtrNtc'),
            consumerStatic('금융사고예방 안내', '/cscntr/csFncLivgNtc1'),
            consumerStatic('금융취약계층 안내', '/cscntr/csFncLivgNtc2'),
            consumerStatic('금융생활정보 안내', '/cscntr/csFncLivgNtc3'),
          ],
        },
      ],
    ],
    shortcut: { title: '민원처리 안내', description: '접수부터 처리 결과까지 절차를 확인하세요', to: '/cscntr/csCvapDlng' },
  },
  {
    id: 'company',
    label: '회사소개',
    to: '/Company/CoMn',
    mainNav: false, // 머리줄 오른쪽 보조 링크. 펼침 패널 없음, 메뉴는 ☰ 전체메뉴에서만 보여 준다.
    columns: [
      [
        {
          title: '회사정보',
          items: [
            link('CEO인사말', '/Company/Introduce/CoReprCeo'),
            link('통합 안내', '/Company/Merger'),
            link('연혁', '/Company/Introduce/CoHis'),
            link('비전', '/Company/Introduce/CoFv'),
            link('아이덴티티', '/Company/Introduce/CoBrnd'),
            link('캐릭터', '/Company/Introduce/CoCha'),
          ],
        },
        {
          title: 'ESG',
          items: [
            link('ESG', '/Company/ESG/CoSusmEsg'),
            link('ESG경영원칙/전략', '/Company/ESG/CoSusmEsgPly'),
            link('지속가능경영 보고서', '/Company/ESG/CoSusmRpt'),
            disclosure('사회공헌공시', '/Company/Disclosure?tab=social'),
            link('수호천사봉사단', '/Company/ESG/CoCtbSvc'),
          ],
        },
      ],
      [
        {
          title: '윤리경영',
          items: [
            link('윤리강령', '/Company/Ethics/CoCoe'),
            link('행동강령', '/Company/Ethics/CoCond'),
            link('부정비리제보', '/Company/Ethics/CoFradPrvd'),
            link('정보교류차단', '/Company/Ethics/CoInExBa'),
            link('공정거래자율준수 프로그램', '/Company/Ethics/CoFvPgm'),
            link('공정거래자율준수 운영현황', '/Company/Ethics/CoFvOpgrPcnd'),
          ],
        },
        {
          title: 'IR',
          items: [
            link('경영정보', '/Company/Ir/CoMgmtInf'),
            link('신용등급', '/Company/Ir/CoCrGrdeDmst'),
            link('공시실', '/Company/Disclosure'),
          ],
        },
      ],
      [
        {
          title: '인재채용',
          items: [
            link('인사제도', '/Company/Recruit/CoPaffSys'),
            link('직무소개', '/Company/Recruit/CoOfdyMgmt'),
            link('채용공고', '/Company/Recruit/CoAdpLst'),
          ],
        },
        {
          title: '인재개발원',
          items: [link('인재개발원 소개', '/Company/Institution/CoHrNtc'), link('시설안내', '/Company/Institution/CoHrFctEdun')],
        },
      ],
    ],
    shortcut: { title: '회사소개 홈', description: '우리생명의 비전과 경영 정보를 살펴보세요', to: '/Company/CoMn' },
  },
  {
    // 전체메뉴 왼쪽 바로가기 목록의 "공시실"(DS c-BrandHeader). IA에 하위 링크가 없어 분류 제목 링크만 둔다(docs/gaps.md).
    id: 'disclosure',
    label: '공시실',
    to: '/Company/Disclosure',
    mainNav: false,
    columns: [],
  },
]

/** 분류 안의 모든 링크(▸ 묶음 안 포함). */
export function categoryLinks(category: MenuCategory): MenuLink[] {
  return category.columns.flat().flatMap((section) =>
    section.items.flatMap((item) => (item.kind === 'group' ? item.children : [item])),
  )
}

/** 헤더·전체메뉴에 보이는 분류 */
export const NAV_MENU: MenuCategory[] = MENU.filter((c) => !c.hidden)

/** IA 77개 메뉴 링크 (메뉴에서 숨긴 My 포함: 주소 등록·로그인 필요 판단용) */
export const MENU_LINKS: MenuLink[] = MENU.flatMap(categoryLinks)

export const menuCategory = (id: CategoryId): MenuCategory => MENU.find((c) => c.id === id)!

/** 주소에서 경로 부분('/Good/Products?category=x' → '/Good/Products') */
export const pathOf = (to: string): string => to.split('?')[0]

export type MenuTrail = {
  category: MenuCategory
  section?: MenuSection
  group?: MenuGroup
  link: MenuLink
}

/** 주소(경로+검색어)에 해당하는 메뉴 위치. 검색어까지 같은 링크를 먼저, 없으면 경로만 같은 첫 링크. */
export function findMenuTrail(pathname: string, search = ''): MenuTrail | undefined {
  const full = pathname + search
  let byPath: MenuTrail | undefined
  for (const category of MENU) {
    for (const section of category.columns.flat()) {
      for (const item of section.items) {
        const entries: Array<[MenuLink, MenuGroup | undefined]> =
          item.kind === 'group' ? item.children.map((c) => [c, item]) : [[item, undefined]]
        for (const [l, g] of entries) {
          const trail = { category, section, group: g, link: l }
          if (decodeURIComponent(l.to) === decodeURIComponent(full)) return trail
          if (!byPath && pathOf(l.to) === pathname) byPath = trail
        }
      }
    }
  }
  return byPath
}
