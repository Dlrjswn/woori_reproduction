/*
 * 홈 화면 문구·데이터 (임시 데이터는 src/mocks/ 에만, CLAUDE.md).
 * 문구는 DS c-HomeHero 미리보기(ds-home-desktop·ds-home-mobile)와 page-home 실제 캡처에 보이는 값 그대로다.
 * 주소는 IA 메뉴 구조를 따른다.
 */

export const HOME_HERO = {
  merge: { lead: '통합 전에 가입하셨나요?', link: '통합 안내 보기', to: '/Company/Merger' },
  titleLines: ['말씀해주세요.', '보험은 AI가 할게요.'],
  ctas: {
    recommend: { label: '보험상품 추천' },
    claim: { label: '보험금 청구 안내', to: '/indvins/acctClapdClmNtc' },
  },
  skip: '예시 건너뛰고 바로 물어보기',
}

/** 휴대폰 인트로 (약 6.7초, 실손 청구 예시) */
export const HOME_INTRO = {
  flightReceipt: '영수증 확인',
  flightDone: '청구서 작성',
  appName: '우리생명 AI',
  appStatus: '상담 중',
  lead: ['말만 하세요.', '청구는 제가 할게요.'],
  user: '실손 청구할래요',
  ai: '영수증만 찍어 주세요.',
  receiptTitle: '진료비 영수증',
  receiptTotal: '합계',
  receiptAmount: '38,500',
  readHead: '영수증을 읽었어요',
  read: [
    { label: '병원', value: '우리내과의원' },
    { label: '진료일', value: '10월 1일' },
    { label: '진료비', value: '38,500원' },
  ],
  cardTitle: '보험금 청구서',
  cardChecking: '서류 확인 중',
  cardDone: '작성 완료, 3영업일 안에 지급 예정',
  ask: '무엇이든 물어보세요',
  time: '9:41',
}

/** 인트로가 끝난 상담 화면 */
export const HOME_AI = {
  title: '우리생명 AI에게 물어보세요',
  inputLabel: '우리생명 상담에 질문하기',
  placeholderWide: '궁금한 내용을 입력해 보세요',
  placeholderNarrow: '무엇이든 물어보세요',
  micLabel: '말로 입력하기',
  micListening: '듣고 있어요. 말씀이 끝나면 마이크 버튼을 다시 눌러 주세요.',
  sendLabel: '질문 보내기',
  capsLabel: 'AI가 도와드리는 일',
  /** PC: 할 수 있는 일 타일 3개 */
  caps: [
    { icon: 'claim', title: '보험금 청구', question: '병원에 다녀왔는데, 어떤 서류가 필요한가요?' },
    { icon: 'coverage', title: '보장 내용 확인', question: '내가 가입한 보험,\n어떤 보장이 있나요?' },
    { icon: 'premium', title: '보험료 납입', question: '이번 달 내야 할 보험료는 얼마인가요?' },
  ] as const,
  questionsLabel: '예시 질문',
  /** 768px 이하: 예시 질문 3개씩, "다른 질문 보기"로 다음 묶음 */
  questions: [
    '내가 가입한 보험, 어떤 보장이 있나요?',
    '이번 달 내야 할 보험료는 얼마인가요?',
    '병원에 다녀왔는데, 어떤 서류가 필요한가요?',
    '보험금 청구 진행 상황을 알고 싶어요.',
    '보험계약대출은 얼마까지 받을 수 있나요?',
    '자동이체 계좌를 바꾸고 싶어요.',
    '실손보험 청구에 필요한 서류는 무엇인가요?',
    '해약환급금은 어떻게 확인하나요?',
    '주소와 연락처를 바꾸고 싶어요.',
  ],
  /** "보험상품 추천"을 누르면 입력창에 넣는 질문 */
  recommendQuestion: '나에게 맞는 보험상품을 추천해 주세요.',
  otherQuestions: '다른 질문 보기',
  otherQuestionsStatus: (n: number) => `다른 예시 질문 ${n}개를 보여 드려요.`,
  /** 상담 창(c-AssistantDialog)은 다음 단계에서 연결한다 */
  pendingStatus: '상담 창은 준비 중이에요. 입력한 질문은 그대로 남아 있어요.',
}

/** 업무 타일 6개: IA My 메뉴 (그림 이름은 objects 목록의 파일 이름) */
export const HOME_TASKS = {
  heading: '자주 찾는 업무',
  items: [
    { label: '보험금 청구', to: '/indvins/acctClapdClmNtc', image: 'claim' },
    { label: '청구 진행 조회', to: '/indvins/acctClapdClmPcndSlc', image: 'claim-status' },
    { label: '내 계약 조회', to: '/indvins/myCtrLst', image: 'contract' },
    { label: '보험료 납입', to: '/indvins/premDpsCtr', image: 'premium' },
    { label: '계약대출', to: '/inscntr/insCtLonCtrGen', image: 'loan' },
    { label: '미수령 보험금', to: '/indvins/srdrRfDfmtCtrSlc', image: 'hidden-money' },
  ],
}

/** 로그인 뒤 업무 알림(타일 아래 한 줄). 임시 계약 데이터 */
export const HOME_TASK_NOTES: Record<string, string> = {
  '/indvins/acctClapdClmPcndSlc': '심사 중 1건',
  '/indvins/premDpsCtr': '12월 25일 납입',
  '/indvins/srdrRfDfmtCtrSlc': '찾을 돈 1건',
}

export const HOME_PICKS = {
  tabsLabel: '상품 분야',
  /** 분야마다 앞의 4개 */
  count: 4,
}

/** 질문 안내: IA 고객지원 메뉴 */
export const HOME_SUPPORT = {
  heading: '궁금증을 해결해 드릴게요',
  items: [
    { label: '온라인창구 안내', to: '/cscntr/csCallCetr', image: 'online' },
    { label: '콜센터 안내', to: '/cscntr/csGdNtc', image: 'callcenter' },
    { label: '서류 안내', to: '/cscntr/csDocLst', image: 'documents' },
    { label: '지점 찾기', to: '/cscntr/csBrOfcInq', image: 'branch' },
    { label: '자주 묻는 질문', to: '/cscntr/csFaqLst', image: 'faq' },
    { label: '고객의 소리', to: '/cscntr/csQna', image: 'voice' },
  ],
}

export const HOME_COMPANY = {
  titleLines: ['동양생명과 ABL생명이', '우리생명으로 하나가 됐습니다'],
  body: '두 회사가 쌓아 온 신뢰와 경험을 이어, 더 든든한 보장으로 곁을 지키겠습니다.',
  link: { label: '회사소개 보기', to: '/Company/CoMn' },
  image: 'photos/company-hero.webp',
}

/** 통합 안내 FAQ 7개 (IA "사이트 통계": MergerStory.vue) */
export const HOME_MERGER = {
  heading: '통합 후에도 계약은 그대로예요',
  allLabel: '통합 안내 전체 보기',
  allTo: '/Company/Merger',
  prevLabel: '이전 질문',
  nextLabel: '다음 질문',
  items: [
    { category: '계약', question: '기존 보험계약은 어떻게 되나요?', answer: '가입하신 계약은 우리생명이 그대로 이어받습니다. 보장 내용, 보험기간, 보험료는 바뀌지 않습니다.' },
    { category: '보험금 청구', question: '보험금은 어디서 청구하나요?', answer: '보험금 청구 메뉴에서 청구할 계약을 선택해 청구하세요.' },
    { category: '고객센터', question: '기존 고객센터는 계속 이용할 수 있나요?', answer: '우리생명 콜센터 1577-1004에서 두 회사 계약을 모두 상담합니다. 바뀌는 일정은 미리 알려 드립니다.' },
    { category: '계약', question: '통합 뒤에 보험을 다시 가입해야 하나요?', answer: '아니요. 기존 계약은 우리생명이 이어받습니다. 따로 신청하실 것은 없습니다.' },
    { category: '납입', question: '보험료 자동이체는 그대로 되나요?', answer: '등록하신 자동이체 계좌와 날짜는 그대로 유지됩니다.' },
    { category: '대출', question: '보험계약대출은 계속 받을 수 있나요?', answer: '기존 대출은 조건 그대로 유지되며, 새 대출도 우리생명에서 신청할 수 있습니다.' },
    { category: '증명서', question: '증명서는 어디서 발급하나요?', answer: '보험가입증명서 등은 우리생명 홈페이지와 지점에서 발급받을 수 있습니다.' },
  ],
}

/** 소식: 공지가 있을 때만 (DS page-home). 임시 공지 */
export const HOME_NOTICES = {
  heading: '소식',
  allLabel: '공지사항 전체 보기',
  allTo: '/cscntr/csCmKn',
  items: [
    { title: '동양생명·ABL생명 통합에 따른 홈페이지 주소 변경 안내', date: '2026-11-02', to: '/cscntr/csCmKn' },
    { title: '보험금 청구 서류 간소화 시행 안내', date: '2026-10-15', to: '/cscntr/csCmKn' },
    { title: '추석 연휴 콜센터 운영 시간 안내', date: '2026-09-20', to: '/cscntr/csCmKn' },
  ],
}
