import { Link } from 'react-router-dom'
import type { Crumb } from '../../routes/screens'
import styles from './Breadcrumb.module.css'

/** 현재 위치 (DS c-Breadcrumb · PageBreadcrumb.vue) */
export default function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav className={styles.crumb} aria-label="현재 위치">
      <ol>
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={`${item.label}-${i}`}>
              {i > 0 && <span aria-hidden="true">›</span>}
              {last ? (
                <span aria-current="page">{item.label}</span>
              ) : item.to ? (
                <Link to={item.to}>{item.label}</Link>
              ) : (
                <span>{item.label}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
