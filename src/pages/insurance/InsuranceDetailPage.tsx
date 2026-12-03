import { Fragment, useId, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb'
import btn from '../../components/Button/Button.module.css'
import HashTags from '../../components/HashTags/HashTags'
import { Checks } from '../../components/InfoBox/InfoBox'
import ProductSummary from '../../components/ProductSummary/ProductSummary'
import ProductTabs from '../../components/ProductTabs/ProductTabs'
import QuestionFold from '../../components/QuestionFold/QuestionFold'
import { useMockMode } from '../../hooks/useMockMode'
import { productImage } from '../../lib/asset'
import {
  categoryByKey,
  DETAIL_TAB_LABELS,
  findInsuranceProduct,
  listPath,
  NOTICES,
  type DetailBlock,
  type DetailSection,
  type InsuranceProduct,
} from '../../mocks/products'
import { HOME_PATH } from '../../routes/screens'
import { DETAIL_COPY as COPY } from '../copy'
import styles from './InsuranceDetailPage.module.css'
import PremiumCalculator from './PremiumCalculator'

/**
 * 보험상품 상세 (DS page-insurance, 주소 #/Good/Products/Detail?id=…)
 * 현재 위치·목록으로 → 상품명·설명·그림 → 핵심 조건 → 특징 태그·기준일 → 자료·주요 행동 → 상세 탭 → 가입 전 확인 → 질문·출처
 * 내용이 없는 자료·탭·행동은 만들지 않고, 상품을 찾지 못하면 목록으로 돌아가는 안내를 보여 준다.
 */
export default function InsuranceDetailPage() {
  const [params] = useSearchParams()
  const mock = useMockMode()
  const product = mock === 'empty' ? undefined : findInsuranceProduct(params.get('id'))
  if (!product?.detail) return <NotFound />
  return <Detail key={product.id} product={product} failCalc={mock === 'error'} />
}

function Detail({ product, failCalc }: { product: InsuranceProduct; failCalc: boolean }) {
  const detail = product.detail!
  const id = useId()
  const category = categoryByKey(product.category)
  const tabs = detail.tabs.filter((t) => t.sections.length > 0).map((t) => ({ id: t.id, label: DETAIL_TAB_LABELS[t.id] }))
  const [selected, setSelected] = useState<string>(tabs[0]?.id ?? '')
  const current = detail.tabs.find((t) => t.id === selected)
  const listTo = listPath('insurance', product.category)

  return (
    <div className={styles.page}>
      <Breadcrumb
        items={[
          { label: '홈', to: HOME_PATH },
          { label: '상품', to: '/Good/Products' },
          { label: category.label, to: listTo },
          { label: product.name },
        ]}
      />
      <Link to={listTo} className={styles.back}>
        <span aria-hidden="true">←</span> {COPY.back}
      </Link>

      <header className={styles.head}>
        <div>
          <h1>{product.name}</h1>
          {product.sale.status === 'ended' && (
            <p className={styles.sale}>
              <strong>{COPY.saleEnded}</strong>
              <span>{COPY.salePeriod(product.sale.period)}</span>
            </p>
          )}
          <p className={styles.description}>{product.description}</p>
        </div>
        <img className={styles.art} src={productImage(product.image)} alt="" width={112} height={112} />
      </header>

      <ProductSummary rows={detail.summary} label={COPY.summaryLabel} />

      <HashTags tags={product.tags} className={styles.tags} />

      {(detail.documents.length > 0 || detail.consultTo) && (
        <div className={styles.resources}>
          {detail.documents.length > 0 && <p className={styles.basis}>{COPY.documentsBasis(detail.documents)}</p>}
          <div className={styles.actions}>
            {detail.documents.length > 0 && (
              <ul className={styles.docs}>
                {detail.documents.map((d) => (
                  <li key={d.name}>
                    <a className={btn.button} href={d.href} target="_blank" rel="noreferrer">
                      {d.name} {COPY.pdf}
                      <span className="sr-only"> {COPY.newWindow}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {detail.consultTo && (
              <Link className={`${btn.button} ${btn.primary} ${styles.consult}`} to={detail.consultTo}>
                {COPY.consult}
              </Link>
            )}
          </div>
        </div>
      )}

      {detail.premium && product.sale.status === 'on' && (
        <div className={styles.premium}>
          <PremiumCalculator product={product} rule={detail.premium} failMode={failCalc} />
        </div>
      )}

      {current && (
        <ProductTabs tabs={tabs} selected={selected} onSelect={setSelected} idPrefix={`${id}-detail`} label={COPY.tabsLabel} className={styles.tabs}>
          {current.sections.map((s, i) => (
            <TabSection key={s.title} section={s} first={i === 0} />
          ))}
        </ProductTabs>
      )}

      <div className={styles.checks}>
        <Checks title={COPY.checksTitle} items={detail.checks} headingId={`${id}-checks`} />
      </div>

      {detail.faqs.length > 0 && (
        <section className={styles.faq} aria-labelledby={`${id}-faq`}>
          <h2 id={`${id}-faq`}>{COPY.faqTitle}</h2>
          <div>
            {detail.faqs.map((f) => (
              <QuestionFold key={f.question} question={f.question} source={f.source}>
                <p>{f.answer}</p>
              </QuestionFold>
            ))}
          </div>
        </section>
      )}

      {detail.related.length > 0 && (
        <section className={styles.related} aria-labelledby={`${id}-related`}>
          <h2 id={`${id}-related`}>{COPY.relatedTitle}</h2>
          <ul>
            {detail.related.map((r) => (
              <li key={r.question}>
                <Link to={r.to}>{r.question}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={styles.notes} aria-label={COPY.notesLabel}>
        <ul>
          {NOTICES.insurance.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>{NOTICES.insurance.review}</p>
      </section>
    </div>
  )
}

function TabSection({ section, first }: { section: DetailSection; first: boolean }) {
  return (
    <section className={styles.section} data-first={first || undefined}>
      <h3>{section.title}</h3>
      {section.blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
      {section.source && <p className={styles.source}>{section.source}</p>}
    </section>
  )
}

function Block({ block }: { block: DetailBlock }) {
  if (block.type === 'question') return <h4 className={styles.question}>{block.text}</h4>
  if (block.type === 'paragraph') {
    return (
      <p className={styles.paragraph}>
        {block.lines.map((line, i) => (
          <Fragment key={i}>
            {i > 0 && <br />}
            {line}
          </Fragment>
        ))}
      </p>
    )
  }
  // 본문 표: 열 제목과 본문을 구분하고, 좁은 화면에서는 표 영역만 가로로 넘긴다
  return (
    <div className={styles.tableWrap} role="region" aria-label={block.caption} tabIndex={0}>
      <table className={styles.table}>
        <caption className="sr-only">{block.caption}</caption>
        <thead>
          <tr>
            {block.head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c} rowSpan={cell.rowSpan} colSpan={cell.colSpan}>
                  {cell.text}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function NotFound() {
  return (
    <div className={styles.page}>
      <Breadcrumb items={[{ label: '홈', to: HOME_PATH }, { label: '상품', to: '/Good/Products' }, { label: COPY.notFoundTitle }]} />
      <div className={styles.notFound} role="status">
        <h1>{COPY.notFoundTitle}</h1>
        <p>{COPY.notFoundBody}</p>
        <Link className={`${btn.button} ${btn.primary}`} to="/Good/Products">
          {COPY.notFoundAction}
        </Link>
      </div>
    </div>
  )
}
