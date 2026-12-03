import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { NAV_MENU as MENU, type CategoryId, type MenuCategory } from '../../routes/menu'
import { ChevronDown, ChevronRight, Close } from '../icons'
import MenuColumns from '../MenuColumns/MenuColumns'
import styles from './AllMenu.module.css'

/**
 * ☰ 전체메뉴 (DS c-BrandHeader · HomeMenu.vue)
 * - dialog로 열고 배경 스크롤을 잠근다. 닫기 버튼·Esc·배경 클릭으로 닫고 원래 초점을 복원한다(복원은 Layout).
 * - 1024px 이상: 가운데 카드. 왼쪽 바로가기 목록(폭 152px) + 오른쪽 모든 분류를 이어 보여 주는 스크롤 영역.
 *   왼쪽을 누르면 오른쪽이 그 분류로 스크롤하고, 스크롤하면 왼쪽 선택이 따라 바뀐다. 처음에는 지금 화면의 분류(메뉴에 없는 분류면 첫 분류).
 * - 1023px 이하: 전체 화면, 분류별 펼침 항목.
 */
type Props = {
  open: boolean
  initialCategory?: CategoryId
  onClose: () => void
}

/** 지금 화면의 분류가 메뉴에 있으면 그 분류, 없으면(홈·My 화면 등) 첫 분류 */
const startCategory = (id?: CategoryId): CategoryId => (id && MENU.some((c) => c.id === id) ? id : MENU[0].id)

export default function AllMenu({ open, initialCategory, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const sectionRefs = useRef(new Map<CategoryId, HTMLElement>())
  const spyPaused = useRef(false)
  const pauseTimer = useRef<number | undefined>(undefined)
  const [active, setActive] = useState<CategoryId>(() => startCategory(initialCategory))
  const [expanded, setExpanded] = useState<ReadonlySet<CategoryId>>(() => new Set())
  const titleId = useId()
  const baseId = useId()

  // 열기·닫기와 배경 스크롤 잠금은 열림 상태(open)를 기준으로 한다.
  // (아래 스크롤 위치 계산보다 먼저 열려 있어야 하므로 레이아웃 단계에서)
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return
    if (!dialog.open) dialog.showModal()
    document.body.classList.add('is-scroll-locked')
    return () => {
      document.body.classList.remove('is-scroll-locked')
      if (dialog.open) dialog.close()
    }
  }, [open])

  // Esc(cancel)·close로 브라우저가 닫은 경우 상태를 맞춘다.
  // Esc 뒤 close 이벤트가 오지 않는 경우가 있어 cancel 직후에도 실제로 닫혔는지 확인한다.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    let timer: number | undefined
    const syncClosed = () => {
      if (!dialog.open) onClose()
    }
    const handleCancel = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(syncClosed, 0)
    }
    dialog.addEventListener('close', syncClosed)
    dialog.addEventListener('cancel', handleCancel)
    return () => {
      window.clearTimeout(timer)
      dialog.removeEventListener('close', syncClosed)
      dialog.removeEventListener('cancel', handleCancel)
    }
  }, [onClose])

  // 처음 고른 분류로 바로 스크롤(PC)
  useLayoutEffect(() => {
    if (!open) return
    const first = startCategory(initialCategory)
    setActive(first)
    setExpanded(new Set())
    const section = sectionRefs.current.get(first)
    if (scrollRef.current && section) scrollRef.current.scrollTop = section.offsetTop
  }, [open, initialCategory])

  const scrollToCategory = (id: CategoryId) => {
    const section = sectionRefs.current.get(id)
    const scroller = scrollRef.current
    if (!section || !scroller) return
    setActive(id)
    spyPaused.current = true
    window.clearTimeout(pauseTimer.current)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // 고른 분류로 스크롤하는 동안에는 왼쪽 선택을 흔들지 않는다. 스크롤이 끝나면 다시 따라간다.
    const resume = () => {
      window.clearTimeout(pauseTimer.current)
      scroller.removeEventListener('scrollend', resume)
      spyPaused.current = false
      // 멈춰 있는 동안 생긴 스크롤도 반영
      scroller.dispatchEvent(new Event('scroll'))
    }
    scroller.addEventListener('scrollend', resume)
    pauseTimer.current = window.setTimeout(resume, 1000)
    scroller.scrollTo({ top: section.offsetTop, behavior: reduce ? 'auto' : 'smooth' })
  }

  // 스크롤하면 왼쪽 선택이 따라 바뀐다
  const handleScroll = useCallback(() => {
    if (spyPaused.current) return
    const scroller = scrollRef.current
    if (!scroller) return
    const top = scroller.scrollTop + 8
    let current: CategoryId = MENU[0].id
    for (const category of MENU) {
      const el = sectionRefs.current.get(category.id)
      if (el && el.offsetTop <= top) current = category.id
    }
    setActive(current)
  }, [])

  useEffect(() => () => window.clearTimeout(pauseTimer.current), [])

  // 배경(카드 바깥) 클릭으로 닫기
  const handleDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target !== e.currentTarget) return
    const r = e.currentTarget.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose()
  }

  const toggleMobile = (id: CategoryId) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })


  return (
    <dialog ref={dialogRef} className={styles.menu} aria-labelledby={titleId} onClick={handleDialogClick}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <h2 id={titleId} className={styles.heading}>
            전체메뉴
          </h2>
          <button type="button" className={styles.close} aria-label="메뉴 닫기" onClick={onClose}>
            <Close size={24} />
          </button>
        </div>

        {/* 1024px 이상 */}
        <div className={styles.desktop}>
          <nav className={styles.nav} aria-label="전체메뉴 분류">
            <ul>
              {MENU.map((c) => (
                <li key={c.id}>
                  <button type="button" aria-current={active === c.id ? 'true' : undefined} onClick={() => scrollToCategory(c.id)}>
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div ref={scrollRef} className={styles.scroll} onScroll={handleScroll}>
            {MENU.map((c) => (
              <section
                key={c.id}
                className={styles.section}
                aria-labelledby={`${baseId}-${c.id}`}
                ref={(el) => {
                  if (el) sectionRefs.current.set(c.id, el)
                  else sectionRefs.current.delete(c.id)
                }}
              >
                <h3 id={`${baseId}-${c.id}`}>
                  <Link to={c.to} onClick={onClose}>
                    {c.label}
                    <ChevronRight size={20} />
                  </Link>
                </h3>
                <CategoryBody category={c} variant="overview" onNavigate={onClose} />
              </section>
            ))}
            <div className={styles.fade} aria-hidden="true" />
          </div>
        </div>

        {/* 1023px 이하 */}
        <div className={styles.mobileList}>
          {MENU.map((c) => {
            const isOpen = expanded.has(c.id)
            const contentId = `${baseId}-m-${c.id}`
            return (
              <section key={c.id} className={styles.mobileSection}>
                <h3>
                  <button type="button" className={styles.mobileToggle} aria-expanded={isOpen} aria-controls={contentId} onClick={() => toggleMobile(c.id)}>
                    {c.label}
                    <ChevronDown size={20} className={styles.mobileChevron} />
                  </button>
                </h3>
                <div id={contentId} className={styles.mobileContent} hidden={!isOpen}>
                  {c.columns.length === 0 ? (
                    <Link to={c.to} className={styles.mobileHome} onClick={onClose}>
                      {c.label}
                      <ChevronRight size={16} />
                    </Link>
                  ) : (
                    <CategoryBody category={c} variant="sheet" onNavigate={onClose} />
                  )}
                </div>
              </section>
            )
          })}
        </div>
      </div>
    </dialog>
  )
}

function CategoryBody({
  category,
  variant,
  onNavigate,
}: {
  category: MenuCategory
  variant: 'overview' | 'sheet'
  onNavigate: () => void
}) {
  if (category.columns.length === 0) return null
  return <MenuColumns category={category} variant={variant} onNavigate={onNavigate} />
}
