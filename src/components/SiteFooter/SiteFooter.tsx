import { Fragment, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { COMPANY_LEGAL } from '../../mocks/company'
import { FOOTER_CONTACTS, FOOTER_EXPANDERS, FOOTER_POLICY_LINKS, FOOTER_SHORTCUTS, GROUP_SITE } from '../../routes/footer'
import { asset } from '../../lib/asset'
import { ChevronRight, External, PhoneBadge, Plus } from '../icons'
import styles from './SiteFooter.module.css'

/** 푸터 (DS c-SiteFooter, IA "푸터") */
export default function SiteFooter() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const baseId = useId()
  const open = openIndex === null ? undefined : FOOTER_EXPANDERS[openIndex]

  return (
    <footer className={styles.footer}>
      <div className={styles.bar}>
        <div className={`${styles.wrap} ${styles.cells}`}>
          {FOOTER_EXPANDERS.map((group, i) => (
            <Fragment key={group.label}>
              <button
                type="button"
                className={styles.cell}
                data-i={i}
                aria-expanded={openIndex === i}
                aria-controls={`${baseId}-panel-${i}`}
                onClick={() => setOpenIndex((cur) => (cur === i ? null : i))}
              >
                <span>{group.label}</span>
                <Plus size={16} />
              </button>
              {/* 펼친 목록은 누른 단추 바로 뒤(키보드 순서), 화면에서는 칸 줄 아래 한 줄 전체 (docs/qa.md) */}
              {openIndex === i && open && (
                <div id={`${baseId}-panel-${i}`} className={styles.panelRow}>
                  <ul className={styles.panel} aria-label={open.label}>
                    {open.links.map((l) => (
                      <li key={l.to}>
                        <Link to={l.to}>{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Fragment>
          ))}
          {FOOTER_SHORTCUTS.map((l, j) => (
            <Link key={l.label} to={l.to} className={styles.cell} data-i={FOOTER_EXPANDERS.length + j}>
              <span>{l.label}</span>
              <ChevronRight size={16} />
            </Link>
          ))}
        </div>
      </div>

      <div className={`${styles.wrap} ${styles.body}`}>
        <p className={styles.contacts}>
          {FOOTER_CONTACTS.map((c) => (
            <span key={c.label} className={c.main ? styles.contactMain : undefined}>
              <span>{c.label}</span>{' '}
              <a href={`tel:${c.tel}`}>
                {c.main && <PhoneBadge size={18} />}
                <span>{c.number}</span>
              </a>
              {c.hours && <small>({c.hours})</small>}
            </span>
          ))}
        </p>

        <div className={styles.mid}>
          <nav className={styles.policyLinks} aria-label="이용 정책">
            {FOOTER_POLICY_LINKS.map((l) => (
              <Link key={l.label} to={l.to} className={l.emphasis ? styles.privacy : undefined}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className={styles.group}>
            <img src={asset('logo/woorifg-white.png')} alt="우리금융그룹" width={112} height={21} />
            <a href={GROUP_SITE.href} target="_blank" rel="noopener noreferrer">
              <span>{GROUP_SITE.label}</span>
              <span className="sr-only"> (새 창)</span>
              <External size={14} />
            </a>
          </div>
        </div>

        <p className={styles.legal}>
          <span>{COMPANY_LEGAL.address}</span>
          <span>{COMPANY_LEGAL.businessNumber}</span>
          <span>{COMPANY_LEGAL.copyright}</span>
        </p>
      </div>
    </footer>
  )
}
