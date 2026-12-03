import { useRef, type KeyboardEvent } from 'react'
import { productImage } from '../../lib/asset'
import type { CategoryKey, InsuranceCategory } from '../../mocks/products'
import styles from './ProductCategories.module.css'

/**
 * 상품 분류 선택 (DS c-ProductCategories)
 * tablist·tab 구조. 좌우 방향키·Home·End로 선택과 초점을 함께 옮기고 연결된 상품 목록(tabpanel)을 갱신한다.
 * 상태: 미선택(흰 바탕·#e3e8ee 1px) / 선택(파랑 2px·파랑 굵은 글자·옅은 파랑 그림자, 안쪽 여백 1px 줄임) /
 *       hover(위로 3px·shadow-2) / 키보드 초점(파랑 3px 외곽선·3px 간격)
 */
type Props = {
  categories: InsuranceCategory[]
  selected: CategoryKey
  onSelect: (key: CategoryKey) => void
  /** 탭 id 앞부분: `${idPrefix}-${key}` */
  idPrefix: string
  panelId: string
  label: string
}

export default function ProductCategories({ categories, selected, onSelect, idPrefix, panelId, label }: Props) {
  const refs = useRef(new Map<CategoryKey, HTMLButtonElement>())

  const move = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = -1
    if (e.key === 'ArrowRight') next = (index + 1) % categories.length
    else if (e.key === 'ArrowLeft') next = (index - 1 + categories.length) % categories.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = categories.length - 1
    if (next < 0) return
    e.preventDefault()
    const key = categories[next].key
    onSelect(key)
    refs.current.get(key)?.focus()
  }

  return (
    <div className={styles.categories} role="tablist" aria-label={label}>
      {categories.map((c, i) => {
        const isSelected = c.key === selected
        return (
          <button
            key={c.key}
            ref={(el) => {
              if (el) refs.current.set(c.key, el)
              else refs.current.delete(c.key)
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-${c.key}`}
            aria-selected={isSelected}
            aria-controls={panelId}
            tabIndex={isSelected ? 0 : -1}
            className={styles.category}
            onClick={() => onSelect(c.key)}
            onKeyDown={(e) => move(e, i)}
          >
            <span className={styles.art}>
              {c.image ? (
                <img src={productImage(c.image)} alt="" width={640} height={640} />
              ) : (
                <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                  <path d="m12 2.8 2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17.1 6.4 20l1.1-6.2L2.9 9.4l6.3-.9z" />
                </svg>
              )}
            </span>
            {c.label}
          </button>
        )
      })}
    </div>
  )
}
