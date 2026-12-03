import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import styles from './ProductTabs.module.css'

/**
 * 상품 상세 탭 (DS c-ProductTabs)
 * 상태: 미선택(text-body·투명 3px 밑줄, tabindex=-1) / 선택(blue 글자·blue 3px 밑줄, tabindex=0) /
 *       키보드 초점(좌우 방향키·Home·End로 초점과 선택 이동) / 자료 없음(탭을 만들지 않음 — 쓰는 쪽에서 내용 있는 탭만 넘긴다)
 * 탭이 하나뿐이면 탭 줄을 그리지 않고 제목으로 설명한다.
 */
export type TabItem = { id: string; label: string }

type Props = {
  tabs: TabItem[]
  selected: string
  onSelect: (id: string) => void
  idPrefix: string
  label: string
  children: ReactNode
  /** 700px 이하 같은 너비·16px (보험 상세) */
  className?: string
}

export default function ProductTabs({ tabs, selected, onSelect, idPrefix, label, children, className }: Props) {
  const refs = useRef(new Map<string, HTMLButtonElement>())
  if (tabs.length === 0) return null

  const tabId = (id: string) => `${idPrefix}-tab-${id}`
  const panelId = `${idPrefix}-panel`

  if (tabs.length === 1) {
    return (
      <section className={className} aria-labelledby={tabId(tabs[0].id)}>
        <h2 id={tabId(tabs[0].id)} className={styles.single}>
          {tabs[0].label}
        </h2>
        <div className={styles.panel}>{children}</div>
      </section>
    )
  }

  const move = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = -1
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = tabs.length - 1
    if (next < 0) return
    e.preventDefault()
    onSelect(tabs[next].id)
    refs.current.get(tabs[next].id)?.focus()
  }

  return (
    <div className={className}>
      <div className={styles.tabs} role="tablist" aria-label={label}>
        {tabs.map((t, i) => {
          const isSelected = t.id === selected
          return (
            <button
              key={t.id}
              ref={(el) => {
                if (el) refs.current.set(t.id, el)
                else refs.current.delete(t.id)
              }}
              type="button"
              role="tab"
              id={tabId(t.id)}
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelect(t.id)}
              onKeyDown={(e) => move(e, i)}
            >
              {t.label}
            </button>
          )
        })}
      </div>
      <div id={panelId} className={styles.panel} role="tabpanel" aria-labelledby={tabId(selected)} tabIndex={0}>
        {children}
      </div>
    </div>
  )
}
