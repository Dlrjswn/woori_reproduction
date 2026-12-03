import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { demoLogout, useDemoSession } from '../../auth/demoSession'
import { NAV_MENU, type CategoryId, type MenuCategory } from '../../routes/menu'
import { categoryOf, HOME_PATH, LOGIN_PATH } from '../../routes/screens'
import { asset } from '../../lib/asset'
import { ChatBubble, MenuLines } from '../icons'
import MenuColumns from '../MenuColumns/MenuColumns'
import styles from './BrandHeader.module.css'

/**
 * 헤더 (DS c-BrandHeader · BrandHeader.vue, IA "머리줄 구성")
 * 주 메뉴 3개(상품·고객지원·소비자보호)는 가운데(My는 사용자 요청으로 뺌, docs/gaps.md), 오른쪽에 회사소개·공시실 보조 링크, 로그인, AI 상담원, ☰ 전체메뉴.
 */
type Props = {
  onOpenAllMenu: (trigger: HTMLButtonElement) => void
  allMenuOpen: boolean
}

const FOCUSABLE = 'a[href], button:not([disabled])'
const CLOSE_DELAY_MS = 120 // 포인터가 메뉴 이름에서 패널로 옮겨 가는 동안 유지

export default function BrandHeader({ onOpenAllMenu, allMenuOpen }: Props) {
  const location = useLocation()
  const loggedIn = useDemoSession()
  const current = categoryOf(location.pathname, location.search)
  const [openId, setOpenId] = useState<CategoryId | null>(null)
  const closeTimer = useRef<number | undefined>(undefined)
  const baseId = useId()

  // 화면을 옮기면 펼친 메뉴를 닫는다
  useEffect(() => {
    setOpenId(null)
  }, [location.pathname, location.search])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const cancelClose = () => window.clearTimeout(closeTimer.current)
  const scheduleClose = () => {
    cancelClose()
    closeTimer.current = window.setTimeout(() => setOpenId(null), CLOSE_DELAY_MS)
  }

  const loginHref = `${LOGIN_PATH}?next=${encodeURIComponent(location.pathname + location.search)}`
  const mainNav = NAV_MENU.filter((c) => c.mainNav)

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to={HOME_PATH} className={styles.logo}>
          <img src={asset('logo/woorisaengmyeong.png')} alt="우리생명" width={131} height={42} />
        </Link>

        <nav className={styles.nav} aria-label="주 메뉴">
          <ul className={styles.navList}>
            {mainNav.map((category) => (
              <NavItem
                key={category.id}
                category={category}
                panelId={`${baseId}-${category.id}`}
                href={loggedIn && category.toWhenLoggedIn ? category.toWhenLoggedIn : category.to}
                current={current === category.id}
                open={openId === category.id && !allMenuOpen}
                onOpen={() => {
                  cancelClose()
                  setOpenId(category.id)
                }}
                onClose={() => setOpenId((id) => (id === category.id ? null : id))}
                onPointerLeave={scheduleClose}
                onPointerEnter={cancelClose}
              />
            ))}
          </ul>
        </nav>

        <div className={styles.tools}>
          <Link to="/Company/CoMn" className={styles.utilLink} aria-current={current === 'company' ? 'true' : undefined}>
            회사소개
          </Link>
          <Link to="/Company/Disclosure" className={styles.utilLink} aria-current={current === 'disclosure' ? 'true' : undefined}>
            공시실
          </Link>
          {loggedIn ? (
            <button type="button" className={styles.accountLink} onClick={demoLogout}>
              로그아웃
            </button>
          ) : (
            <Link to={loginHref} className={styles.accountLink}>
              로그인
            </Link>
          )}
          {/* 상담 대화상자(c-AssistantDialog)는 부품 단계에서 연결한다 */}
          <button type="button" className={styles.assistant}>
            <ChatBubble size={18} />
            AI 상담원
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="전체메뉴 열기"
            aria-haspopup="dialog"
            aria-expanded={allMenuOpen}
            onClick={(e) => onOpenAllMenu(e.currentTarget)}
          >
            <MenuLines size={24} />
          </button>
        </div>
      </div>
    </header>
  )
}

type NavItemProps = {
  category: MenuCategory
  panelId: string
  href: string
  current: boolean
  open: boolean
  onOpen: () => void
  onClose: () => void
  onPointerEnter: () => void
  onPointerLeave: () => void
}

function NavItem({ category, panelId, href, current, open, onOpen, onClose, onPointerEnter, onPointerLeave }: NavItemProps) {
  const itemRef = useRef<HTMLLIElement>(null)
  const triggerRef = useRef<HTMLAnchorElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<'first' | 'last' | null>(null)
  const suppressFocusOpen = useRef(false)

  // 패널이 열린 뒤 첫·마지막 항목으로 초점 이동
  useEffect(() => {
    if (!open || !pendingFocus.current || !panelRef.current) return
    const items = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null)
    const target = pendingFocus.current === 'first' ? items[0] : items[items.length - 1]
    pendingFocus.current = null
    target?.focus()
  }, [open])

  const isHoverPointer = (e: PointerEvent) => e.pointerType === 'mouse' || e.pointerType === 'pen'

  const handleTriggerKeyDown = (e: KeyboardEvent<HTMLAnchorElement>) => {
    const wide = window.matchMedia('(min-width: 1024px)').matches
    if (!wide) return
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      // 키보드로는 화면을 옮기지 않고 패널을 열어 첫(↑는 마지막) 링크로 초점을 보낸다
      e.preventDefault()
      pendingFocus.current = e.key === 'ArrowUp' ? 'last' : 'first'
      if (open) {
        const items = [...(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter((el) => el.offsetParent !== null)
        const target = pendingFocus.current === 'first' ? items[0] : items[items.length - 1]
        pendingFocus.current = null
        target?.focus()
      } else {
        onOpen()
      }
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLLIElement>) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation()
      onClose()
      // 실행한 항목으로 초점을 돌려줄 때는 다시 펼치지 않는다
      suppressFocusOpen.current = true
      triggerRef.current?.focus()
      suppressFocusOpen.current = false
    }
  }

  const handleTriggerFocus = (e: FocusEvent<HTMLAnchorElement>) => {
    // 키보드 초점(Tab)이 주 메뉴에 오면 패널을 펼친다
    if (!suppressFocusOpen.current && e.currentTarget.matches(':focus-visible')) onOpen()
  }

  const handleBlur = (e: FocusEvent<HTMLLIElement>) => {
    if (!itemRef.current?.contains(e.relatedTarget as Node | null)) onClose()
  }

  return (
    <li
      ref={itemRef}
      className={styles.navItem}
      onPointerEnter={(e) => {
        if (!isHoverPointer(e)) return
        onPointerEnter()
        onOpen()
      }}
      onPointerLeave={(e) => {
        if (isHoverPointer(e)) onPointerLeave()
      }}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <Link
        ref={triggerRef}
        to={href}
        className={styles.navLink}
        aria-current={current ? 'true' : undefined}
        aria-expanded={open}
        aria-controls={panelId}
        onFocus={handleTriggerFocus}
        onKeyDown={handleTriggerKeyDown}
      >
        {category.label}
      </Link>
      <div id={panelId} ref={panelRef} className={styles.panel} hidden={!open}>
        <MenuColumns category={category} variant="panel" onNavigate={onClose} />
      </div>
    </li>
  )
}
