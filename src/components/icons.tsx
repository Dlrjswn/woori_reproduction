/* 화면에서 쓰는 선 아이콘. 모두 장식이므로 aria-hidden. 별도 아이콘 세트는 쓰지 않는다(DS 원칙 › 그림과 아이콘). */
type IconProps = { size?: number; className?: string }

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
})

export const ChevronDown = ({ size = 16, className }: IconProps) => (
  <svg {...base(size)} strokeWidth={1.8} className={className}>
    <path d="m6 9 6 6 6-6" />
  </svg>
)

export const ChevronRight = ({ size = 16, className }: IconProps) => (
  <svg {...base(size)} strokeWidth={1.6} className={className}>
    <path d="m9 5 7 7-7 7" />
  </svg>
)

export const ChevronLeft = ({ size = 16, className }: IconProps) => (
  <svg {...base(size)} strokeWidth={1.6} className={className}>
    <path d="m15 5-7 7 7 7" />
  </svg>
)

/** 오른쪽 화살표 (홈 회사소개·통합 안내 카드) */
export const ArrowRight = ({ size = 18, className }: IconProps) => (
  <svg {...base(size)} strokeWidth={2} className={className}>
    <path d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
)

export const Plus =({ size = 16, className }: IconProps) => (
  <svg {...base(size)} strokeWidth={1.6} className={className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export const Close = ({ size = 24, className }: IconProps) => (
  <svg {...base(size)} strokeWidth={1.8} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const MenuLines = ({ size = 24, className }: IconProps) => (
  <svg {...base(size)} strokeWidth={1.6} className={className}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
)

/** AI 상담원 버튼의 말풍선 */
export const ChatBubble = ({ size = 18, className }: IconProps) => (
  <svg {...base(size)} strokeWidth={1.8} className={className}>
    <path d="M5 4h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-4 4v-4H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
    <path d="M8 9h8M8 12h5" />
  </svg>
)

/** 새 창 표시 (DS 문서의 외부 링크 아이콘과 같은 모양) */
export const External = ({ size = 14, className }: IconProps) => (
  <svg {...base(size)} strokeWidth={1.8} className={className}>
    <path d="M14 4h6v6M20 4 10 14M10 5H5v14h14v-5" />
  </svg>
)

/** 푸터 콜센터 번호 앞의 파란 원 전화 표시 (DS c-SiteFooter 예시 그대로) */
export const PhoneBadge = ({ size = 18 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="12" fill="#0067ac" />
    <path
      d="M9.2 6.5 8 7.3c-.6.4-.8 1.2-.5 1.9a14 14 0 0 0 7.3 7.3c.7.3 1.5.1 1.9-.5l.8-1.2-2.6-1.6-1 1a8.6 8.6 0 0 1-3.4-3.4l1-1Z"
      fill="#fff"
    />
  </svg>
)
