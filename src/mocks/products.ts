/*
 * 상품 임시 데이터 (CLAUDE.md "데이터 규칙": 임시 데이터는 src/mocks/ 에만 둔다).
 * - 개수: IA "사이트 통계" 상품 페이지 48 = 보험상품 48개. 대출상품 4개·퇴직연금 3개는 IA 메뉴 주소로 가는 카드.
 * - 상품명·설명·태그·그림은 DS c-ProductCard 예시와 실제 화면 캡처(page-products, page-home, page-insurance)에 보이는 값을 먼저 쓰고,
 *   나머지는 "상품 그림" 목록(objects) 파일 이름에 맞춰 지은 임시 값이다. 실제 상품 자료가 오면 이 파일만 바꾼다.
 * - 심의필 번호는 만들지 않는다(DS page-products).
 */

export type DepartmentId = 'insurance' | 'loan' | 'pension'
export type CategoryKey = 'recommended' | 'health' | 'life' | 'annuity' | 'child' | 'online' | 'bank'
export type InsuranceCategoryKey = Exclude<CategoryKey, 'recommended'>

export type Department = {
  id: DepartmentId
  label: string
  /** 주소 값: ?department=loan|pension (보험상품은 값 없음) */
  query?: string
  title: string
  description: string
  listTitle: string
  allLabel: string
}

export const DEPARTMENTS: Department[] = [
  {
    id: 'insurance',
    label: '보험상품',
    title: '보험상품 살펴보기',
    description: '찾으시는 보험 종류를 골라 보세요.',
    listTitle: '보험상품',
    allLabel: '보험상품 전체 보기',
  },
  {
    id: 'loan',
    label: '대출상품',
    query: 'loan',
    title: '대출상품 살펴보기',
    description: '필요한 대출 상품을 골라 보세요.',
    listTitle: '대출상품',
    allLabel: '대출상품 전체 보기',
  },
  {
    id: 'pension',
    label: '퇴직연금',
    query: 'pension',
    title: '퇴직연금 살펴보기',
    description: '회사와 개인에게 맞는 퇴직연금 제도를 골라 보세요.',
    listTitle: '퇴직연금',
    allLabel: '퇴직연금 전체 보기',
  },
]

export type InsuranceCategory = {
  key: CategoryKey
  /** 분류 버튼 이름 */
  label: string
  /** 주소 값: ?category=… (추천상품은 값 없음). "온라인"의 값은 인터넷보험(IA) */
  query?: string
  /** 분류 그림 (추천상품은 별 모양 아이콘) */
  image?: string
  /** 상품 그림 영역 바탕: 분류별 색에서 흰색으로 (DS page-products) */
  artColor?: string
  /** 목록 제목 (분류별 장식 설명은 넣지 않는다) */
  listTitle: string
}

export const INSURANCE_CATEGORIES: InsuranceCategory[] = [
  { key: 'recommended', label: '추천상품', listTitle: '우리생명 추천 상품' },
  { key: 'health', label: '건강/상해', query: '건강/상해', image: 'health-accident', artColor: '#eaf3fc', listTitle: '건강/상해 상품' },
  { key: 'life', label: '종신/정기', query: '종신/정기', image: 'life-protection', artColor: '#f9f0e5', listTitle: '종신/정기 상품' },
  { key: 'annuity', label: '연금/저축', query: '연금/저축', image: 'annuity', artColor: '#e9f4f3', listTitle: '연금/저축 상품' },
  { key: 'child', label: '어린이', query: '어린이', image: 'children', artColor: '#fcf0eb', listTitle: '어린이 상품' },
  { key: 'online', label: '온라인', query: '인터넷보험', image: 'online', artColor: '#e9f1fd', listTitle: '온라인 상품' },
  { key: 'bank', label: '방카슈랑스', query: '방카슈랑스', image: 'bancassurance', artColor: '#eef0fc', listTitle: '방카슈랑스 상품' },
]

export const INSURER = '우리생명'

/* ───────────────────────── 상세 자료 ───────────────────────── */

export type TableCell = { text: string; rowSpan?: number; colSpan?: number }

export type DetailBlock =
  | { type: 'question'; text: string }
  | { type: 'paragraph'; lines: string[] }
  | { type: 'table'; caption: string; head: string[]; rows: TableCell[][] }

export type DetailSection = { title: string; blocks: DetailBlock[]; source?: string }

export type DetailTabId = 'features' | 'coverage' | 'notes'
export const DETAIL_TAB_LABELS: Record<DetailTabId, string> = {
  features: '상품특징',
  coverage: '보장내용',
  notes: '알아두실 사항',
}

export type ProductDocument = { name: string; date?: string; href: string }

export type PremiumRule = {
  /** 가입나이 (만 나이) */
  minAge: number
  maxAge: number
  /** 기준 월 보험료(만 40세 남자) — 임시 계산용 */
  base: number
  /** 기준 조건 문구 */
  basis: string
}

export type ProductDetail = {
  /** 핵심 조건: 항목 이름·값을 원문 그대로 (값의 줄바꿈 유지) */
  summary: { label: string; value: string }[]
  /** 자료(문서 이름·기준일). 모두 PDF, 새 창 */
  documents: ProductDocument[]
  /** 상담 신청 주소 (있을 때만 표시) */
  consultTo?: string
  /** 보험료 계산 (자료가 있을 때만 표시) */
  premium?: PremiumRule
  /** 상세 탭: 내용이 있는 탭만 */
  tabs: { id: DetailTabId; sections: DetailSection[] }[]
  /** 가입 전 꼭 확인할 항목 */
  checks: { name: string; summary: string; href?: string; external?: boolean }[]
  faqs: { question: string; answer: string; source?: string }[]
  related: { question: string; to: string }[]
}

export type Sale = { status: 'on' } | { status: 'ended'; period: string }

export type InsuranceProduct = {
  kind: 'insurance'
  /** 상세 주소 값: #/Good/Products/Detail?id=… */
  id: string
  /** 상품 코드: 정적 주소 /products/<코드> */
  code: string
  name: string
  category: InsuranceCategoryKey
  description: string
  tags: string[]
  image: string
  /** 추천상품 순서 (1부터) */
  recommended?: number
  sale: Sale
  detail?: ProductDetail
}

export type LinkProduct = {
  kind: 'loan' | 'pension'
  id: string
  name: string
  /** 카드 위 작은 분류 이름 */
  meta: string
  description: string
  tags: string[]
  image: string
  /** IA 메뉴 주소 */
  to: string
}

export type Product = InsuranceProduct | LinkProduct

/* ───────────────────────── 문서 주소 ───────────────────────── */

// IA "주소 방식": 실제 도메인이 정해지기 전 임시값 https://www.woorilife.example
const DOC_BASE = 'https://www.woorilife.example/docs'
const docs = (code: string, date: string): ProductDocument[] => [
  { name: '상품요약서', date, href: `${DOC_BASE}/${code}/summary.pdf` },
  { name: '보험약관', href: `${DOC_BASE}/${code}/terms.pdf` },
  { name: '사업방법서', href: `${DOC_BASE}/${code}/method.pdf` },
]

const CONSULT_TO = '/cscntr/csGdNtc'
const DISCLOSURE_TO = '/Company/Disclosure'
const FAQ_LIST_TO = '/cscntr/csFaqLst'

/* ───────────────── 우리WON하는암보험: page-insurance 캡처 그대로 ───────────────── */

const CANCER_CODE = 'P80121AB5'

const cancerDetail: ProductDetail = {
  summary: [
    { label: '가입나이', value: '만15세~80세 (가입 조건에 따라 다름)' },
    { label: '보험기간', value: '30년만기, 90세만기, 종신' },
    { label: '납입기간', value: '해약환급금 미지급형: 10, 15, 20, 30년납\n표준형: 10, 15, 20, 30년납' },
    { label: '해약환급금', value: '미지급형' },
  ],
  documents: docs(CANCER_CODE, '2026.07.01'),
  consultTo: CONSULT_TO,
  premium: { minAge: 15, maxAge: 80, base: 32400, basis: '20년납, 90세만기, 해약환급금 미지급형 기준' },
  tabs: [
    {
      id: 'features',
      sections: [
        {
          title: '가. 상품의 특이사항',
          blocks: [
            { type: 'question', text: '무배당우리 WON 하는암보험의 특이사항은 무엇인가요?' },
            {
              type: 'paragraph',
              lines: [
                '무배당우리 WON 하는암보험은 주계약에서 사망을 보장하는 형태로서 다음과 같은 특징이 있습니다.',
                '-. 해약환급금 미지급형, 표준형 등 해약환급금의 유무 선택가능',
                '-. 선택특약 부가로 보장 강화',
                '-. “간편심사” 상품으로, 유병력자 등 일반심사보험에 가입하기 어려운 피보험자를 대상으로 합니다. 의사의 건강검진을 받거나 일반심사를 할 경우, 이 상품보다 저렴한 일반심사보험에 가입할 수 있습니다. (다만, 일반심사보험의 경우 건강상태나 가입나이에 따라 가입이 제한될 수 있으며 보장하는 담보에는 차이가 있을 수 있습니다)',
              ],
            },
            { type: 'question', text: '해약환급금 미지급형은 무엇인가요?' },
            {
              type: 'paragraph',
              lines: [
                '① 해약환급금 미지급형은 보험료 납입기간 중 계약이 해지될 경우 지급하는 해약환급금이 없으며, 보험료 납입기간이 완료된 이후 계약이 해지되는 경우에는 표준형 해약환급금의 50%에 해당하는 금액을 지급합니다.',
                '② 표준형의 해약환급금은 “보험료 및 해약환급금 산출방법서”에서 정한 방법에 따라 산출된 금액으로 해지율을 적용하지 않고 계산합니다.',
              ],
            },
            { type: 'question', text: '표준체 계약전환제도는 무엇입니까?' },
            {
              type: 'paragraph',
              lines: [
                '① 표준체계약전환제도는 계약일로부터 1 년이후 아래의 조건을 충족할 경우 일반심사형 상품으로 전환하는 제도입니다.',
                '(1) 전환신청 시 전환 전 계약의 보험료가 정상적으로 납입된 유효한 계약',
                '(2) 해당계약의 기초서류에서 정하는 ‘간편심사형’인 계약',
                '(3) 계약전환 신청 가능 기간에 표준체(일반심사형) 가입조건에 충족하는 계약',
              ],
            },
          ],
          source: '출처: 상품요약서 2쪽',
        },
        {
          title: '나. 보험가입 자격요건',
          blocks: [
            {
              type: 'table',
              caption: '해약환급금 형태별 보험기간·납입기간·가입나이',
              head: ['해약환급금 형태', '보험기간', '보험료 납입기간', '가입나이'],
              rows: [
                [{ text: '해약환급금 미지급형', rowSpan: 3 }, { text: '30년만기' }, { text: '10·15·20년납' }, { text: '만15세~70세' }],
                [{ text: '90세만기' }, { text: '10·15·20·30년납', rowSpan: 2 }, { text: '만15세~Min(70, 85-년납)세' }],
                [{ text: '종신' }, { text: '만15세~Min(80, 100-년납)세' }],
                [{ text: '표준형', rowSpan: 3 }, { text: '30년만기' }, { text: '10·15·20·30년납', rowSpan: 3 }, { text: '만15세~70세' }],
                [{ text: '90세만기' }, { text: '만15세~Min(70, 85-년납)세' }],
                [{ text: '종신' }, { text: '만15세~Min(80, 100-년납)세' }],
              ],
            },
          ],
          source: '출처: 상품요약서 2–3쪽',
        },
      ],
    },
    {
      id: 'coverage',
      sections: [
        {
          title: '가. 주계약 보장내용',
          blocks: [
            {
              type: 'table',
              caption: '주계약 급부명칭·지급사유·지급금액',
              head: ['급부명칭', '지급사유', '지급금액'],
              rows: [
                [{ text: '사망보험금' }, { text: '피보험자가 보험기간 중 사망하였을 경우' }, { text: '보험가입금액' }],
              ],
            },
          ],
          source: '출처: 상품요약서 4쪽',
        },
        {
          title: '나. 선택특약',
          blocks: [
            {
              type: 'paragraph',
              lines: [
                '수술, 통원, 특정치료 등 암치료담보는 선택특약에 가입하여 보장받을 수 있습니다.',
                '선택특약의 보장내용과 지급금액은 상품요약서와 약관에서 확인해 주세요.',
              ],
            },
          ],
          source: '출처: 상품요약서 5쪽',
        },
      ],
    },
  ],
  checks: [
    { name: '해약환급금 예시', summary: '상품요약서의 해약환급금 예시표에서 확인하세요.', href: `${DOC_BASE}/${CANCER_CODE}/summary.pdf`, external: true },
    { name: '예금자보호 안내', summary: '보호 한도와 범위는 이 페이지 아래 유의사항에 있습니다.' },
    { name: '공시이율과 보험가격지수', summary: '공시이율과 보험가격지수는 공시실 상품공시에서 확인하세요.', href: DISCLOSURE_TO },
  ],
  faqs: [
    {
      question: '다른 암보험과 비교하면 무엇이 좋은가요?',
      answer: '간편심사로 가입할 수 있고, 수술·통원·특정치료 등 암치료담보를 선택특약으로 골라 보장을 더할 수 있습니다.',
      source: '출처: 상품요약서 2쪽',
    },
    { question: '우리WON하는암보험은 몇 살까지 가입할 수 있나요?', answer: '만15세부터 최대 만80세까지 가입할 수 있으며, 보험기간과 납입기간에 따라 다릅니다.', source: '출처: 상품요약서 2–3쪽' },
    { question: '보험기간은 어떻게 되나요?', answer: '30년만기, 90세만기, 종신 중에서 고를 수 있습니다.', source: '출처: 상품요약서 2–3쪽' },
    { question: '보험료는 몇 년 동안 내나요?', answer: '10년납, 15년납, 20년납, 30년납 중에서 고를 수 있습니다. 30년만기는 10·15·20년납입니다.', source: '출처: 상품요약서 2–3쪽' },
    { question: '해약환급금은 어떤 유형인가요?', answer: '해약환급금 미지급형과 표준형이 있습니다.', source: '출처: 상품요약서 2쪽' },
    { question: '우리WON하는암보험의 주요 특징은 무엇인가요?', answer: '간편심사 상품이며, 해약환급금 유무를 고를 수 있고 선택특약으로 보장을 강화할 수 있습니다.', source: '출처: 상품요약서 2쪽' },
    {
      question: '해약환급금 미지급형은 무엇인가요?',
      answer: '보험료 납입기간 중 계약이 해지되면 해약환급금이 없고, 납입기간이 끝난 뒤 해지되면 표준형 해약환급금의 50%를 지급합니다.',
      source: '출처: 상품요약서 2쪽',
    },
    {
      question: '표준체 계약전환제도는 무엇인가요?',
      answer: '계약일로부터 1년 이후 조건을 충족하면 일반심사형 상품으로 전환할 수 있는 제도입니다.',
      source: '출처: 상품요약서 2쪽',
    },
  ],
  related: [
    { question: '해약환급금 미지급형과 일부지급형은 무엇이 다른가요?', to: FAQ_LIST_TO },
    { question: '간편심사보험과 일반심사보험은 무엇이 다른가요?', to: FAQ_LIST_TO },
  ],
}

/* ───────────────── 나머지 상품: 분류별 기본 조건으로 만든 임시 상세 ───────────────── */

type Terms = { age: string; period: string; payment: string; premium: PremiumRule }

const TERMS: Record<InsuranceCategoryKey, Terms> = {
  health: { age: '만15세~70세', period: '90세만기, 100세만기', payment: '10, 20, 30년납', premium: { minAge: 15, maxAge: 70, base: 41200, basis: '20년납, 100세만기 기준' } },
  life: { age: '만15세~65세', period: '종신', payment: '7, 10, 20년납', premium: { minAge: 15, maxAge: 65, base: 128500, basis: '10년납 기준' } },
  annuity: { age: '만19세~70세', period: '종신(연금개시 전까지 적립)', payment: '5, 7, 10년납', premium: { minAge: 19, maxAge: 70, base: 300000, basis: '10년납 기준' } },
  child: { age: '0세~15세', period: '30세만기, 100세만기', payment: '20, 30년납', premium: { minAge: 0, maxAge: 15, base: 38700, basis: '20년납, 30세만기 기준' } },
  online: { age: '만19세~60세', period: '10년만기, 20년만기', payment: '전기납', premium: { minAge: 19, maxAge: 60, base: 9800, basis: '20년만기 전기납 기준' } },
  bank: { age: '만19세~80세', period: '종신', payment: '일시납', premium: { minAge: 19, maxAge: 80, base: 0, basis: '' } },
}

type Seed = {
  code: string
  name: string
  category: InsuranceCategoryKey
  description: string
  tags: string[]
  image: string
  recommended?: number
  sale?: Sale
  /** full: 탭 2개 / one: 탭 1개 / none: 탭 없음(자료 없음) */
  detail?: 'full' | 'one' | 'none'
}

function genericDetail(s: Seed): ProductDetail {
  const t = TERMS[s.category]
  const tabs: ProductDetail['tabs'] = []
  if (s.detail !== 'none') {
    tabs.push({
      id: 'features',
      sections: [
        {
          title: '가. 상품의 특징',
          blocks: [
            { type: 'question', text: `${s.name}은 어떤 상품인가요?` },
            { type: 'paragraph', lines: [s.description] },
          ],
          source: '출처: 상품요약서 2쪽',
        },
      ],
    })
  }
  if (s.detail === 'full') {
    tabs.push({
      id: 'notes',
      sections: [
        {
          title: '가. 가입 전 알아두실 사항',
          blocks: [
            {
              type: 'paragraph',
              lines: ['보험계약을 체결하기 전에 상품설명서와 약관을 꼭 읽어 보시기 바랍니다.', '가입나이와 보험기간에 따라 가입이 제한될 수 있습니다.'],
            },
          ],
          source: '출처: 상품요약서 6쪽',
        },
      ],
    })
  }
  return {
    summary: [
      { label: '가입나이', value: t.age },
      { label: '보험기간', value: t.period },
      { label: '납입기간', value: t.payment },
    ],
    documents: docs(s.code, '2026.07.01'),
    consultTo: CONSULT_TO,
    premium: t.premium.base > 0 ? t.premium : undefined,
    tabs,
    checks: [
      { name: '예금자보호 안내', summary: '보호 한도와 범위는 이 페이지 아래 유의사항에 있습니다.' },
      { name: '공시이율과 보험가격지수', summary: '공시이율과 보험가격지수는 공시실 상품공시에서 확인하세요.', href: DISCLOSURE_TO },
    ],
    faqs: [
      { question: `${s.name}은 몇 살까지 가입할 수 있나요?`, answer: `${t.age}까지 가입할 수 있습니다.`, source: '출처: 상품요약서 2쪽' },
      { question: '보험료는 몇 년 동안 내나요?', answer: `${t.payment}입니다.`, source: '출처: 상품요약서 2쪽' },
    ],
    related: [],
  }
}

const SEEDS: Seed[] = [
  // 건강/상해 12
  {
    code: CANCER_CODE,
    name: '우리WON하는암보험',
    category: 'health',
    description: '이 상품은 수술,통원,특정치료 등 암치료담보를 특약가입을 통하여 보장받을수 있는 상품입니다.',
    tags: ['#간편심사', '#해약환급금 미지급형', '#DIY'],
    image: 'dy-cancer',
    recommended: 1,
  },
  {
    code: 'P80126HC1',
    name: '우리WON건강N더보장종합보험(해약환급금 미지급형)2601',
    category: 'health',
    description: '나에게 필요한 보장을 선택해서 설계할 수 있는 종합건강보험',
    tags: ['#암', '#뇌혈관 질환', '#심혈관 질환'],
    image: 'dy-health-cover',
    recommended: 5,
    detail: 'full',
  },
  { code: 'P80131DM2', name: '우리WON하는치매간병보험', category: 'health', description: '경도부터 중증까지 치매 단계별 진단과 간병 비용을 보장하는 상품입니다.', tags: ['#치매', '#간병', '#비갱신형'], image: 'dy-dementia' },
  { code: 'P80133HT4', name: '우리WON하는건강보험', category: 'health', description: '암·뇌·심장 3대 질환의 진단과 수술을 한 번에 보장하는 건강보험입니다.', tags: ['#3대질환', '#비갱신형'], image: 'dy-health', detail: 'one' },
  { code: 'P80135TR6', name: '우리WON하는치료비보험', category: 'health', description: '입원·통원·수술 치료비를 실제 치료 단계에 맞춰 보장하는 상품입니다.', tags: ['#치료비', '#입원', '#수술'], image: 'dy-treatment' },
  { code: 'P80137DT8', name: '우리WON하는치아보험', category: 'health', description: '충전·크라운·임플란트 등 치아 치료비를 보장하는 상품입니다.', tags: ['#치아', '#임플란트'], image: 'dongyang-tooth', detail: 'none' },
  { code: 'A21101CA1', name: '우리생명 암보험(갱신형)', category: 'health', description: '갱신형으로 처음 보험료 부담을 낮추고 암 진단비를 보장하는 상품입니다.', tags: ['#암', '#갱신형'], image: 'abl-cancer' },
  { code: 'A21103CR3', name: '우리생명 간병보험', category: 'health', description: '장기요양 등급 판정 시 간병 자금을 보장하는 상품입니다.', tags: ['#간병', '#장기요양'], image: 'abl-care' },
  { code: 'A21105HF5', name: '우리생명 건강보험(비갱신형)', category: 'health', description: '납입기간 동안 보험료가 오르지 않는 비갱신형 건강보험입니다.', tags: ['#비갱신형', '#건강'], image: 'abl-health-fixed' },
  { code: 'A21107HR7', name: '우리생명 건강보험(갱신형)', category: 'health', description: '갱신 주기마다 보장을 다시 설계할 수 있는 갱신형 건강보험입니다.', tags: ['#갱신형', '#건강'], image: 'abl-health-renew' },
  { code: 'A21109SG9', name: '우리생명 수술보험', category: 'health', description: '질병과 재해로 인한 수술을 종류별로 보장하는 상품입니다.', tags: ['#수술', '#질병', '#재해'], image: 'abl-surgery' },
  {
    code: 'A21111WM1',
    name: '우리생명 여성건강보험',
    category: 'health',
    description: '여성 특정 질환과 출산 관련 수술을 보장하는 상품입니다.',
    tags: ['#여성', '#특정질환'],
    image: 'abl-women',
    sale: { status: 'ended', period: '2019.04.01 ~ 2025.12.31' },
  },
  // 종신/정기 10
  {
    code: 'P80141LA1',
    name: '우리WON하는알뜰플러스종신보험',
    category: 'life',
    description: '이 상품은 해약환급금 일부지급형 종신보험으로 납입기간 중 계약을 해지하는 경우 표준형 기준으로 계산된 해약환급금의 50%를 지급 받습니다.',
    tags: ['#종신보험', '#해약환급금 일부지급형'],
    image: 'dy-life-affordable',
    recommended: 2,
    detail: 'full',
  },
  { code: 'P80143LF3', name: '우리WON하는5년납종신보험', category: 'life', description: '짧은 5년 동안 보험료를 내고 평생 사망을 보장받는 종신보험입니다.', tags: ['#종신보험', '#단기납'], image: 'dy-life-five' },
  { code: 'P80145LS5', name: '우리WON하는7년납종신보험', category: 'life', description: '7년납으로 납입을 마치고 사망보장과 해약환급금을 함께 준비하는 상품입니다.', tags: ['#종신보험', '#단기납'], image: 'dy-life-seven' },
  { code: 'P80147LP7', name: '우리WON하는간편종신보험', category: 'life', description: '간단한 질문으로 가입할 수 있는 간편심사 종신보험입니다.', tags: ['#간편심사', '#종신보험'], image: 'dy-life-simple' },
  { code: 'P80149LU9', name: '우리WON하는유니버설종신보험', category: 'life', description: '보험료 추가납입과 중도인출이 가능한 유니버설 종신보험입니다.', tags: ['#유니버설', '#종신보험'], image: 'dy-life-universal' },
  { code: 'A21121LD1', name: '우리생명 더블종신보험', category: 'life', description: '일정 나이 이후 사망보험금이 늘어나는 종신보험입니다.', tags: ['#종신보험', '#체증형'], image: 'abl-life-double' },
  { code: 'A21123LR3', name: '우리생명 드림종신보험', category: 'life', description: '사망보장과 함께 노후 자금 전환 기능을 갖춘 종신보험입니다.', tags: ['#종신보험', '#연금전환'], image: 'abl-life-dream' },
  { code: 'A21125LV5', name: '우리생명 세븐플러스종신보험', category: 'life', description: '7년납 이후 해약환급률을 높인 종신보험입니다.', tags: ['#종신보험', '#단기납'], image: 'abl-life-seven' },
  { code: 'A21127LT7', name: '우리생명 트리플종신보험', category: 'life', description: '사망·질병·장해 세 가지 위험을 함께 보장하는 종신보험입니다.', tags: ['#종신보험', '#장해'], image: 'abl-life-triple' },
  { code: 'A21129IH9', name: '우리생명 상속플랜종신보험', category: 'life', description: '상속 재원 마련을 위해 설계한 종신보험입니다.', tags: ['#상속', '#종신보험'], image: 'abl-inherit' },
  // 연금/저축 3
  {
    code: 'P80151AN1',
    name: '우리WON하는누구나행복연금보험',
    category: 'annuity',
    description: '이 상품은 무진단으로 가입이 가능한 금리연동형 상품으로 추가납입(기본보험료의 200%), 보험료납입 일시중지가 가능합니다. 세액 공제, 비과세 혜택은 관련 세법을 충족할 경우 받을 수 있습니다.',
    tags: ['#연금보험', '#무진단', '#금리연동형'],
    image: 'dy-annuity',
    recommended: 3,
  },
  { code: 'A21131AN1', name: '우리생명 연금보험', category: 'annuity', description: '공시이율로 적립해 노후에 평생 연금을 받는 상품입니다.', tags: ['#연금보험', '#공시이율'], image: 'abl-annuity' },
  { code: 'A21133RF3', name: '우리생명 만기환급저축보험', category: 'annuity', description: '만기에 적립금을 돌려받는 저축보험입니다.', tags: ['#저축보험', '#만기환급'], image: 'abl-refund' },
  // 어린이 4
  {
    code: 'P80161CD1',
    name: '우리WON하는꿈나무우리아이보험',
    category: 'child',
    description: '이 상품은 입원과 수술, 어린이 안전사고와 재해사고는 물론, 대표적인 성인질환인 암, 심혈관, 뇌혈관 질환까지 보장하는 어린이보험입니다.',
    tags: ['#어린이보험', '#100세만기', '#비갱신'],
    image: 'dy-child-dream',
    recommended: 4,
  },
  { code: 'P80163CG3', name: '우리WON하는성장우리아이보험', category: 'child', description: '성장 단계별 질병과 사고를 보장하는 어린이보험입니다.', tags: ['#어린이보험', '#성장'], image: 'dy-child-grow' },
  { code: 'A21141CH1', name: '우리생명 어린이보험', category: 'child', description: '자녀의 질병·상해 입원과 수술을 보장하는 상품입니다.', tags: ['#어린이보험', '#입원'], image: 'abl-child' },
  { code: 'A21143TF3', name: '우리생명 태아보험', category: 'child', description: '태아 때 가입해 출생 후 선천 이상과 질병을 보장하는 상품입니다.', tags: ['#태아', '#어린이보험'], image: 'child' },
  // 인터넷보험(온라인) 16
  {
    code: 'P80171OA1',
    name: '우리WON인터넷미니상해안심보험',
    category: 'online',
    description: '실속있는 비용으로 큰 위험까지 집중 보장!',
    tags: ['#교통사고부터 뺑소니까지', '#재해로 인한 입원과 수술 보장', '#비갱신'],
    image: 'dy-online-accident',
    recommended: 6,
  },
  { code: 'P80173OC3', name: '우리WON인터넷암보험', category: 'online', description: '온라인으로 바로 가입하는 실속형 암보험입니다.', tags: ['#암', '#온라인 가입'], image: 'dy-online-cancer' },
  { code: 'P80175OF5', name: '우리WON인터넷독감보험', category: 'online', description: '독감 진단과 치료를 1년 단위로 보장하는 상품입니다.', tags: ['#독감', '#1년만기'], image: 'dy-online-flu' },
  { code: 'P80177OH7', name: '우리WON인터넷건강검진보험', category: 'online', description: '건강검진 결과에 따라 보험료 할인을 받을 수 있는 상품입니다.', tags: ['#건강검진', '#보험료 할인'], image: 'dy-online-health-check' },
  { code: 'P80179OS9', name: '우리WON인터넷저축보험', category: 'online', description: '온라인 전용으로 사업비를 낮춘 저축보험입니다.', tags: ['#저축보험', '#온라인 가입'], image: 'dy-online-saving' },
  { code: 'P80181OT1', name: '우리WON인터넷교통상해보험', category: 'online', description: '자동차·대중교통 사고로 인한 상해를 보장하는 상품입니다.', tags: ['#교통사고', '#상해'], image: 'dy-online-traffic' },
  { code: 'A21151OA1', name: '우리생명 인터넷상해보험', category: 'online', description: '일상 속 재해로 인한 상해를 보장하는 온라인 전용 상품입니다.', tags: ['#상해', '#온라인 가입'], image: 'abl-online-accident' },
  { code: 'A21153ON3', name: '우리생명 인터넷연금저축보험', category: 'online', description: '세액공제 혜택을 받을 수 있는 온라인 연금저축보험입니다.', tags: ['#연금저축', '#세액공제'], image: 'abl-online-annuity' },
  { code: 'A21155OC5', name: '우리생명 인터넷암보험', category: 'online', description: '암 진단비를 실속 있게 준비하는 온라인 전용 암보험입니다.', tags: ['#암', '#온라인 가입'], image: 'abl-online-cancer' },
  { code: 'A21157OV7', name: '우리생명 인터넷5대암보험', category: 'online', description: '위·간·폐·대장·췌장 5대 암을 집중 보장하는 상품입니다.', tags: ['#5대암', '#온라인 가입'], image: 'abl-online-five-cancer' },
  { code: 'A21159OP9', name: '우리생명 인터넷건강패키지보험', category: 'online', description: '진단·수술·입원을 한 번에 묶은 온라인 건강 패키지입니다.', tags: ['#건강', '#패키지'], image: 'abl-online-health-package' },
  { code: 'A21161OH1', name: '우리생명 인터넷건강보험', category: 'online', description: '주요 질병 진단비를 보장하는 온라인 건강보험입니다.', tags: ['#건강', '#온라인 가입'], image: 'abl-online-health' },
  { code: 'A21163OB3', name: '우리생명 인터넷보너스저축보험', category: 'online', description: '유지 기간에 따라 보너스를 더해 주는 저축보험입니다.', tags: ['#저축보험', '#보너스'], image: 'abl-online-savings-bonus' },
  { code: 'A21165OX5', name: '우리생명 인터넷확정금리저축보험', category: 'online', description: '가입 때 정한 금리로 적립하는 확정금리 저축보험입니다.', tags: ['#저축보험', '#확정금리'], image: 'abl-online-savings-fixed' },
  { code: 'A21167OM7', name: '우리생명 인터넷정기보험', category: 'online', description: '필요한 기간만 낮은 보험료로 사망을 보장하는 정기보험입니다.', tags: ['#정기보험', '#온라인 가입'], image: 'abl-online-term' },
  { code: 'A21169OD9', name: '우리생명 인터넷치아보험', category: 'online', description: '치아 치료비를 온라인으로 간편하게 준비하는 상품입니다.', tags: ['#치아', '#온라인 가입'], image: 'abl-online-tooth' },
  // 방카슈랑스 3
  { code: 'B31101BD1', name: '우리생명 달러연금보험(방카슈랑스)', category: 'bank', description: '미국 달러로 납입하고 달러로 연금을 받는 연금보험입니다.', tags: ['#달러', '#연금보험'], image: 'abl-bank-dollar-annuity', detail: 'one' },
  { code: 'B31103BH3', name: '우리생명 하이브리드연금보험(방카슈랑스)', category: 'bank', description: '공시이율과 투자 실적을 함께 반영하는 연금보험입니다.', tags: ['#연금보험', '#하이브리드'], image: 'abl-bank-hybrid-annuity', detail: 'one' },
  { code: 'B31105BS5', name: '우리생명 안심저축보험(방카슈랑스)', category: 'bank', description: '은행 창구에서 가입하는 일시납 저축보험입니다.', tags: ['#저축보험', '#일시납'], image: 'abl-bank-safe', detail: 'one' },
]

/** 해시 화면 상세 주소의 id 값 (캡처 주소 형식: product:/Good/PrdHeltInj:P80121AB5) */
const SOURCE_PATH: Record<InsuranceCategoryKey, string> = {
  health: '/Good/PrdHeltInj',
  life: '/Good/PrdWhlLf',
  annuity: '/Good/PrdAnty',
  child: '/Good/PrdChld',
  online: '/Good/PrdInternet',
  bank: '/Good/PrdBanca',
}

export const INSURANCE_PRODUCTS: InsuranceProduct[] = SEEDS.map((s) => ({
  kind: 'insurance',
  id: `product:${SOURCE_PATH[s.category]}:${s.code}`,
  code: s.code,
  name: s.name,
  category: s.category,
  description: s.description,
  tags: s.tags.slice(0, 3),
  image: s.image,
  recommended: s.recommended,
  sale: s.sale ?? { status: 'on' },
  detail: s.code === CANCER_CODE ? cancerDetail : genericDetail(s),
}))

export const LOAN_PRODUCTS: LinkProduct[] = [
  { kind: 'loan', id: 'loan-policy', name: '보험계약대출', meta: '대출', description: '가입한 보험의 해약환급금 범위 안에서 받을 수 있는 대출입니다.', tags: ['#해약환급금 범위', '#중도상환수수료 없음'], image: 'loan-policy', to: '/Good/PrdInsLon' },
  { kind: 'loan', id: 'loan-apartment', name: '수호천사아파트론', meta: '대출', description: '아파트를 담보로 받는 주택담보대출입니다.', tags: ['#아파트 담보', '#주택담보대출'], image: 'loan-apartment', to: '/Good/PrdLonAptNtc' },
  { kind: 'loan', id: 'loan-jeonse', name: '일반전세보증금대출', meta: '대출', description: '전세보증금 마련을 위한 대출입니다.', tags: ['#전세보증금', '#보증서 담보'], image: 'loan-jeonse', to: '/Good/PrdLonLhGuAmtNtc' },
  { kind: 'loan', id: 'loan-rental-housing', name: '임대아파트전세보증금대출', meta: '대출', description: '공공임대아파트 전세보증금을 위한 대출입니다.', tags: ['#임대아파트', '#전세보증금'], image: 'loan-rental-housing', to: '/Good/PrdLonApt' },
]

export const PENSION_PRODUCTS: LinkProduct[] = [
  { kind: 'pension', id: 'pension-db', name: '확정급여형(DB)', meta: '퇴직연금', description: '근로자가 받을 퇴직급여가 미리 정해지는 제도입니다.', tags: ['#회사 운용', '#급여 확정'], image: 'retirement', to: '/Good/Pension/RtAntyOvrlNtc' },
  { kind: 'pension', id: 'pension-dc', name: '확정기여형(DC)', meta: '퇴직연금', description: '회사가 낸 부담금을 근로자가 직접 운용하는 제도입니다.', tags: ['#근로자 운용', '#부담금 확정'], image: 'retirement', to: '/Good/Pension/PrdRtAntyDC' },
  { kind: 'pension', id: 'pension-irp', name: '개인형퇴직연금(IRP)', meta: '퇴직연금', description: '퇴직금을 받아 두거나 스스로 적립해 노후를 준비하는 계좌입니다.', tags: ['#세액공제', '#개인 적립'], image: 'retirement', to: '/Good/Pension/PrdRtAntyIRP' },
]

/* ───────────────────────── 유의사항 ───────────────────────── */

/** 목록 아래 기준 문구 */
export const LIST_BASIS = '저장된 상품 목록 기준입니다. 판매 여부와 가입 조건은 상품자료에서 확인해 주세요.'

/** 분야별 유의사항. 심의필 번호는 만들지 않는다 */
export const NOTICES: Record<DepartmentId, { items: string[]; review: string }> = {
  insurance: {
    items: [
      '보험계약을 체결하기 전에 상품설명서와 약관을 꼭 읽어 보시기 바랍니다.',
      '이 보험계약은 예금자보호법에 따라 해약환급금(또는 만기 시 보험금이나 사고보험금)에 기타지급금을 합한 금액이 1인당 1억 원까지(우리생명의 다른 보호상품과 합산) 보호되며, 이를 넘는 금액은 보호하지 않습니다.',
      '기존 보험계약을 해지하고 새 보험계약을 체결하면 가입이 거절되거나 보험료가 오르거나 보장 내용이 달라질 수 있습니다.',
      '중도에 해지하면 해약환급금이 납입한 보험료보다 적거나 없을 수 있습니다.',
    ],
    review: '준법감시인 심의필 심의 후 기재',
  },
  loan: {
    items: [
      '대출 금리와 한도는 신용도와 담보에 따라 다르게 적용됩니다.',
      '대출을 받으면 신용점수가 하락할 수 있으며, 연체하면 연체이자가 붙고 금융거래가 제한될 수 있습니다.',
      '대출계약을 체결하기 전에 상품설명서와 약관을 꼭 읽어 보시기 바랍니다.',
    ],
    review: '준법감시인 심의필 심의 후 기재',
  },
  pension: {
    items: [
      '퇴직연금은 운용 결과에 따라 손실이 생길 수 있으며, 원리금보장형 상품도 상품별로 보장 조건이 다릅니다.',
      '실적배당형 상품은 예금자보호법에 따라 보호되지 않습니다.',
      '가입 전에 상품설명서와 약관을 꼭 읽어 보시기 바랍니다.',
    ],
    review: '준법감시인 심의필 심의 후 기재',
  },
}

/* ───────────────────────── 찾기 도우미 ───────────────────────── */

export function departmentOf(query: string | null): Department {
  return DEPARTMENTS.find((d) => d.query === (query ?? undefined)) ?? DEPARTMENTS[0]
}

export function categoryOfQuery(query: string | null): InsuranceCategory | undefined {
  if (!query) return INSURANCE_CATEGORIES[0]
  return INSURANCE_CATEGORIES.find((c) => c.query === query)
}

export function categoryByKey(key: CategoryKey): InsuranceCategory {
  return INSURANCE_CATEGORIES.find((c) => c.key === key) ?? INSURANCE_CATEGORIES[0]
}

export function productsOf(department: DepartmentId, category: CategoryKey = 'recommended'): Product[] {
  if (department === 'loan') return LOAN_PRODUCTS
  if (department === 'pension') return PENSION_PRODUCTS
  if (category === 'recommended') {
    return INSURANCE_PRODUCTS.filter((p) => p.recommended).sort((a, b) => (a.recommended ?? 0) - (b.recommended ?? 0))
  }
  return INSURANCE_PRODUCTS.filter((p) => p.category === category)
}

export function findInsuranceProduct(id: string | null): InsuranceProduct | undefined {
  if (!id) return undefined
  return INSURANCE_PRODUCTS.find((p) => p.id === id)
}

/** 상세 주소 */
export function detailPath(p: InsuranceProduct): string {
  return `/Good/Products/Detail?id=${encodeURIComponent(p.id)}`
}

/** 목록 주소 (분야·분류) */
export function listPath(department: DepartmentId, category?: CategoryKey): string {
  const d = DEPARTMENTS.find((x) => x.id === department)
  if (d?.query) return `/Good/Products?department=${d.query}`
  const c = category ? categoryByKey(category) : undefined
  return c?.query ? `/Good/Products?category=${c.query}` : '/Good/Products'
}
