/* IA "푸터" 표 그대로 (sot/woori_life_ia.html) */

export type FooterLink = { label: string; to: string }

/** 위쪽 펼침 줄: 개인정보·약관정책(+ 누르면 펼침), 온라인 보험·인재개발원(› 링크) */
export const FOOTER_EXPANDERS: Array<{ label: string; links: FooterLink[] }> = [
  {
    label: '개인정보',
    links: [
      { label: '고객정보 취급방침', to: '/Policy/privacy' },
      { label: '고객권리안내문', to: '/Policy/rights' },
      { label: '영상정보처리기기 운영관리', to: '/Policy/cctv' },
      { label: '개인신용정보 이용·제공 현황', to: '/Policy/credit-use' },
      { label: '그룹사 고객정보 제공 현황', to: '/Policy/group' },
    ],
  },
  {
    label: '약관정책',
    links: [
      { label: '홈페이지 이용약관', to: '/Policy/terms' },
      { label: '전자금융거래서비스이용약관', to: '/Policy/efin-service' },
      { label: '전자금융거래기본약관', to: '/Policy/efin-basic' },
    ],
  },
]

export const FOOTER_SHORTCUTS: FooterLink[] = [
  { label: '온라인 보험', to: '/Good/Products?category=인터넷보험' },
  { label: '인재개발원', to: '/Company/Institution/CoHrNtc' },
]

/** 연락처 (tel: 링크). 운영 시간 표기는 DS c-SiteFooter 예시의 09:00–18:00 형식 */
export const FOOTER_CONTACTS: Array<{ label: string; number: string; tel: string; hours?: string; main?: boolean }> = [
  { label: '콜센터', number: '1577-1004', tel: '1577-1004', hours: '평일 09:00–18:00', main: true },
  { label: '퇴직연금', number: '1899-4707', tel: '1899-4707', hours: '평일 09:00–17:00' },
  { label: '해외문의', number: '82-2-2047-2000', tel: '+82-2-2047-2000' },
]

/** 정책 링크: 개인정보처리방침(굵게) · 신용정보활용체제 · 공시실 · 민원처리 안내 · 지점안내 */
export const FOOTER_POLICY_LINKS: Array<FooterLink & { emphasis?: boolean }> = [
  { label: '개인정보처리방침', to: '/Policy/privacy', emphasis: true },
  { label: '신용정보활용체제', to: '/Policy/credit-system' },
  { label: '공시실', to: '/Company/Disclosure' },
  { label: '민원처리 안내', to: '/cscntr/csCvapDlng' },
  { label: '지점안내', to: '/cscntr/csBrOfcInq' },
]

export const GROUP_SITE = { label: '우리금융그룹 사이트로 이동', href: 'https://www.woorifg.com' }
