import styles from './ProductSummary.module.css'

/**
 * 상품 요약표 (DS c-ProductSummary): dl, 맨 위 text-brand 2px 선, 줄마다 line 1px.
 * 이름 label(15px 600) 120px 칸, 값 15px text-body-strong(줄바꿈 유지). 700px 이하 위아래로 쌓기.
 */
export default function ProductSummary({ rows, note, label }: { rows: { label: string; value: string }[]; note?: string; label?: string }) {
  if (rows.length === 0) return null
  return (
    <div className={styles.wrap}>
      <dl className={styles.summary} aria-label={label}>
        {rows.map((r) => (
          <div key={r.label}>
            <dt>{r.label}</dt>
            <dd>{r.value}</dd>
          </div>
        ))}
      </dl>
      {note && <p className={styles.note}>{note}</p>}
    </div>
  )
}
