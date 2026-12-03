/* 1~4단계 자리 화면·로그인 안내 문구 (화면 컴포넌트에 직접 쓰지 않고 여기 모은다) */
export const COPY = {
  placeholder: {
    note: '이 화면은 아직 만들지 않았어요. 화면 구성 단계에서 디자인 시스템 기준으로 채웁니다.',
    address: '주소',
    staticPage: '정적 페이지',
    disclosureTab: '공시실 탭',
  },
  notFound: {
    note: '주소에 맞는 화면이 없어요. 주소를 다시 확인해 주세요.',
    home: '홈으로 가기',
  },
  // IA "로그인 필요 화면": 로그인 전에는 "로그인 후 이용해 주세요." 안내와 로그인 버튼
  loginRequired: {
    message: '로그인 후 이용해 주세요.',
    button: '로그인',
  },
  demoLogin: {
    note: '데모 로그인입니다. 로그인 화면은 화면 구성 단계에서 디자인 시스템 기준으로 만듭니다. 로그인 상태는 이 브라우저 탭에만 남아요.',
    button: '데모 로그인',
    loggedIn: '이미 로그인했어요.',
  },
}

/* 상품 목록 화면 문구 (DS page-products · c-ListStates) */
export const PRODUCTS_COPY = {
  departmentsLabel: '상품 분야',
  categoriesLabel: '보험 종류',
  count: (n: number) => `${n}개 상품`,
  more: '더보기',
  moreCount: (shown: number, total: number) => `${shown}/${total}`,
  loading: '상품 목록을 불러오는 중입니다.',
  empty: '이 분류에 해당하는 상품이 없어요.',
  emptyAction: '추천상품 보기',
  error: '상품 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
  retry: '다시 시도',
  notesLabel: '상품 유의사항',
  pagerLabel: '상품 카드 넘기기',
  pagerItem: (n: number, name: string) => `${n}번째 상품 보기: ${name}`,
}

/* 보험상품 상세 화면 문구 (DS page-insurance) */
export const DETAIL_COPY = {
  back: '보험상품 목록',
  summaryLabel: '핵심 조건',
  tagsLabel: '상품 특징',
  documentsBasis: (docs: { name: string; date?: string }[]) =>
    `${docs.map((d) => (d.date ? `${d.name} ${d.date} 기준` : d.name)).join(', ')}, PDF로 보기`,
  pdf: 'PDF',
  newWindow: '(새 창)',
  consult: '상담 신청',
  tabsLabel: '상품 상세 안내',
  checksTitle: '가입 전 꼭 확인하세요',
  faqTitle: '자주 묻는 질문',
  relatedTitle: '관련 질문',
  notesLabel: '상품 유의사항',
  saleEnded: '판매 종료',
  salePeriod: (period: string) => `판매기간 ${period}`,
  notFoundTitle: '상품을 찾을 수 없어요',
  notFoundBody: '주소가 바뀌었거나 판매가 끝나 정보가 없는 상품입니다. 상품 목록에서 다시 골라 주세요.',
  notFoundAction: '상품 목록으로 가기',
  premium: {
    title: '내 보험료 알아보기',
    body: '조건을 입력하고 상품별 보험료 예시를 확인해 보세요.',
    open: '보험료 계산하기',
    close: '보험료 계산 닫기',
    birthLabel: '생년월일',
    birthPlaceholder: '예: 19900101',
    birthHelp: '숫자 8자리로 입력해 주세요.',
    birthInvalid: '숫자 8자리로 입력해 주세요. 예: 19900101',
    birthDate: '있는 날짜로 입력해 주세요.',
    ageRange: (min: number, max: number) => `가입나이(만${min}세~${max}세)에 해당하지 않아요.`,
    genderLegend: '성별',
    genders: ['남자', '여자'] as const,
    genderRequired: '성별을 골라 주세요.',
    submit: '보험료 계산하기',
    busy: '계산 중…',
    resultLabel: '월 보험료 예시',
    result: (won: string) => `월 ${won}원`,
    basis: (age: number, gender: string, basis: string) => `만 ${age}세 ${gender}, ${basis}`,
    mockNote: '임시 데이터로 계산한 예시입니다. 실제 보험료는 상품설명서와 가입 설계에서 확인해 주세요.',
    error: '보험료를 계산하지 못했어요. 입력한 값은 그대로 두었으니 다시 시도해 주세요.',
    signup: '이 조건으로 가입하기',
  },
}

/* 홈 화면 고정 문구 */
export const HOME_COPY = {
  picksTabsLabel: '상품 분야',
}
