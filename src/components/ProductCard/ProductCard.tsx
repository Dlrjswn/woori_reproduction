import { useId, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { productImage } from '../../lib/asset'
import { categoryByKey, detailPath, INSURER, type Product } from '../../mocks/products'
import HashTags from '../HashTags/HashTags'
import styles from './ProductCard.module.css'

/**
 * 상품 카드 (DS c-ProductCard · ProductCards.vue)
 * 상품 그림 → 분류·보험사 → 공식 상품명 → 설명 → 특징 태그(최대 3개) → 상세 링크. 카드 전체가 하나의 상세 이동 영역.
 * 상태: 기본 / hover(카드 −4px·그림 −6px·shadow-2, 화살표 +4px) / 키보드 초점(카드 전체 3px 외곽선) /
 *       그림 로딩(1.55:1 영역 유지) / 동작 줄이기(위치 이동 없음)
 */
type Props = {
  product: Product
  /** 그림 영역 바탕(분류별 색). 없으면 surface */
  artColor?: string
  /** 분류의 첫 그림들은 미리 요청한다 */
  eager?: boolean
  /** 모바일 넘김 위치 표시용 */
  index?: number
}

export default function ProductCard({ product, artColor, eager = false, index }: Props) {
  const titleId = useId()
  const isInsurance = product.kind === 'insurance'
  const meta = isInsurance ? categoryByKey(product.category).label : product.meta
  const to = isInsurance ? detailPath(product) : product.to
  const ended = isInsurance && product.sale.status === 'ended' ? product.sale : undefined

  return (
    <article
      className={styles.card}
      style={{ '--art-color': artColor ?? 'var(--surface)' } as CSSProperties}
      aria-labelledby={titleId}
      data-index={index}
    >
      <div className={styles.art}>
        <img
          src={productImage(product.image)}
          alt=""
          width={640}
          height={640}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          {...(eager ? { fetchpriority: 'high' } : {})}
        />
      </div>
      <div className={styles.body}>
        <p className={styles.meta}>
          <span>{meta}</span>
          <span>{INSURER}</span>
        </p>
        {ended && (
          <p className={styles.sale}>
            <strong>판매 종료</strong>
            <span>판매기간 {ended.period}</span>
          </p>
        )}
        <h3 id={titleId} className={styles.title}>
          {product.name}
        </h3>
        <p className={styles.description}>{product.description}</p>
        <HashTags tags={product.tags.slice(0, 3)} small className={styles.tags} />
      </div>
      <Link className={styles.more} to={to}>
        자세히 보기<span className="sr-only">: {product.name}</span>
        <span className={styles.arrow} aria-hidden="true">
          →
        </span>
      </Link>
    </article>
  )
}
