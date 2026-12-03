import styles from './HashTags.module.css'

/** 상품 특징 태그 (DS c-HashTags). 카드 안처럼 좁은 곳은 small(13px) */
export default function HashTags({ tags, small = false, className }: { tags: string[]; small?: boolean; className?: string }) {
  if (tags.length === 0) return null
  return (
    <ul className={[styles.tags, small ? styles.small : '', className ?? ''].join(' ').trim()} aria-label="상품 특징">
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  )
}
