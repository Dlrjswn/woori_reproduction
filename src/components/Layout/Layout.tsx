import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { categoryOf } from '../../routes/screens'
import AllMenu from '../AllMenu/AllMenu'
import BrandHeader from '../BrandHeader/BrandHeader'
import SiteFooter from '../SiteFooter/SiteFooter'
import styles from './Layout.module.css'

const MAIN_ID = 'main-content'

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuTrigger = useRef<HTMLButtonElement | null>(null)

  // 새 페이지로 이동하면 본문 맨 위로. 뒤로·앞으로(POP)는 브라우저가 보던 위치를 복원한다.
  // 같은 화면 안의 탭·분류 선택처럼 주소만 맞추는 이동(state.keepScroll)은 보던 위치를 유지한다.
  const keepScroll = Boolean((location.state as { keepScroll?: boolean } | null)?.keepScroll)
  useEffect(() => {
    if (navigationType !== 'POP' && !keepScroll) window.scrollTo(0, 0)
  }, [location.pathname, location.search, navigationType, keepScroll])

  // 다른 화면으로 옮기면 키보드 순회 시작점을 문서 맨 앞으로 되돌린다.
  // (그대로 두면 다음 Tab이 이전 화면의 위치에서 이어져 "본문 바로가기"를 건너뛴다. docs/qa.md)
  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (keepScroll) return
    const body = document.body
    body.setAttribute('tabindex', '-1')
    body.focus({ preventScroll: true })
    body.removeAttribute('tabindex')
    // keepScroll은 같은 화면 안의 이동이므로 의존성에서 뺀다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search])

  // 열림 상태를 즉시 읽기 위한 사본 (상태 갱신 함수 안에서 부수 효과를 내지 않는다)
  const menuOpenRef = useRef(false)

  const restoreFrame = useRef<number | undefined>(undefined)

  // 화면을 옮기면 전체메뉴를 닫는다 (메뉴 링크로 옮긴 것이므로 ☰ 초점 복원도 취소한다)
  useEffect(() => {
    window.cancelAnimationFrame(restoreFrame.current ?? 0)
    menuOpenRef.current = false
    setMenuOpen(false)
  }, [location.pathname, location.search])

  const openMenu = (trigger: HTMLButtonElement) => {
    menuTrigger.current = trigger
    menuOpenRef.current = true
    setMenuOpen(true)
  }

  const closeMenu = useCallback(() => {
    if (!menuOpenRef.current) return
    menuOpenRef.current = false
    setMenuOpen(false)
    // 대화상자를 닫으면 원래 초점(☰)을 복원한다. 그 사이 사용자가 다른 곳으로 옮겼으면 건드리지 않는다 (docs/qa.md)
    window.cancelAnimationFrame(restoreFrame.current ?? 0)
    restoreFrame.current = window.requestAnimationFrame(() => {
      const active = document.activeElement
      if (!active || active === document.body || active.closest('dialog')) menuTrigger.current?.focus({ preventScroll: true })
    })
  }, [])

  // 본문 바로가기: 해시 라우터 주소를 바꾸지 않고 본문으로 초점만 옮긴다
  const skipToMain = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    document.getElementById(MAIN_ID)?.focus()
  }

  return (
    <>
      <a className={styles.skip} href={`#${MAIN_ID}`} onClick={skipToMain}>
        본문 바로가기
      </a>
      <BrandHeader onOpenAllMenu={openMenu} allMenuOpen={menuOpen} />
      <main id={MAIN_ID} className={styles.main} tabIndex={-1}>
        {children}
      </main>
      <SiteFooter />
      <AllMenu open={menuOpen} initialCategory={categoryOf(location.pathname, location.search)} onClose={closeMenu} />
    </>
  )
}
