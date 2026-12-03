import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import styles from './InfoBox.module.css'

/** 안내 상자 wl-note (DS c-InfoBox): 원문의 유의 문구. surface 바탕, radius-control, 14px text-body, 테두리 없음 */
export function Note({ children }: { children: ReactNode }) {
  return <div className={styles.note}>{children}</div>
}

export type CheckItem = { name: string; summary: string; href?: string; external?: boolean }

/**
 * 가입 전 확인 wl-checks (DS c-InfoBox): surface-blue 바탕, radius-panel, 안쪽 32px. 항목 이름 칸 160px.
 * 연결할 곳이 있는 항목만 링크로 만든다(새 창이면 안내를 붙인다).
 */
export function Checks({ title, items, headingId }: { title: string; items: CheckItem[]; headingId: string }) {
  if (items.length === 0) return null
  return (
    <section className={styles.checks} aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      <ul>
        {items.map((item) => {
          const inner = (
            <>
              <strong>
                {item.name}
                {item.external && <span className="sr-only"> (PDF, 새 창)</span>}
              </strong>
              <span>{item.summary}</span>
            </>
          )
          return (
            <li key={item.name}>
              {!item.href ? (
                <div className={styles.row}>{inner}</div>
              ) : item.external ? (
                <a className={styles.row} href={item.href} target="_blank" rel="noreferrer">
                  {inner}
                </a>
              ) : (
                <Link className={styles.row} to={item.href}>
                  {inner}
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
