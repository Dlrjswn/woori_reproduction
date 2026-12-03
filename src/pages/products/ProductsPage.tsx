import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb'
import btn from '../../components/Button/Button.module.css'
import ListState from '../../components/ListStates/ListState'
import ProductCard from '../../components/ProductCard/ProductCard'
import ProductCategories from '../../components/ProductCategories/ProductCategories'
import { useMockMode } from '../../hooks/useMockMode'
import { productImage } from '../../lib/asset'
import {
  categoryByKey,
  categoryOfQuery,
  DEPARTMENTS,
  departmentOf,
  INSURANCE_CATEGORIES,
  LIST_BASIS,
  listPath,
  NOTICES,
  productsOf,
  type CategoryKey,
  type DepartmentId,
  type Product,
} from '../../mocks/products'
import { HOME_PATH } from '../../routes/screens'
import { PRODUCTS_COPY as COPY } from '../copy'
import styles from './ProductsPage.module.css'

const PAGE_SIZE = 6

/**
 * 상품 목록 (DS page-products, 주소 #/Good/Products ?category= ?department=loan|pension)
 * 현재 위치 → 가운데 제목·설명 → 보험·대출·퇴직연금 선택 → 그림 분류 → 목록 제목·상품 수 → 카드 → 더보기 → 유의사항
 */
export default function ProductsPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const mock = useMockMode()
  const baseId = useId()

  const department = departmentOf(params.get('department'))
  // 알 수 없는 분류 값은 기본 분류(추천상품)로 보여 준다
  const category = department.id === 'insurance' ? (categoryOfQuery(params.get('category')) ?? INSURANCE_CATEGORIES[0]) : undefined
  const all = productsOf(department.id, category?.key)
  const products = mock === 'empty' || mock === 'error' || mock === 'loading' ? [] : all

  // 분야나 분류를 바꾸면 처음 6개부터
  const listKey = `${department.id}:${category?.key ?? ''}`
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [shownKey, setShownKey] = useState(listKey)
  if (shownKey !== listKey) {
    setShownKey(listKey)
    setVisible(PAGE_SIZE)
  }
  const shown = products.slice(0, visible)
  const focusFrom = useRef<number | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  // 더보기 뒤 새로 나온 첫 카드로 초점을 옮긴다
  useEffect(() => {
    if (focusFrom.current === null) return
    const link = listRef.current?.querySelectorAll<HTMLAnchorElement>('li a')[focusFrom.current]
    focusFrom.current = null
    link?.focus()
  }, [visible])

  const go = (dep: DepartmentId, cat?: CategoryKey) => navigate(listPath(dep, cat), { replace: true, state: { keepScroll: true } })

  const crumbs = [
    { label: '홈', to: HOME_PATH },
    { label: '상품', to: '/Good/Products' },
    ...(department.id === 'insurance'
      ? [{ label: department.label, to: '/Good/Products' }, { label: category?.label ?? '' }]
      : [{ label: department.label }]),
  ]

  const panelId = `${baseId}-panel`
  const categoryTabId = (key: CategoryKey) => `${baseId}-cat-${key}`
  const listTitle = category ? category.listTitle : department.listTitle

  return (
    <div className={styles.page}>
      <Breadcrumb items={crumbs} />

      <header className={styles.head}>
        <h1>{department.title}</h1>
        <p>{department.description}</p>
      </header>

      <DepartmentTabs selected={department.id} onSelect={(d) => go(d)} />

      {category && (
        <div className={styles.categories} onPointerOver={preloadFromEvent} onFocus={preloadFromEvent}>
          <ProductCategories
            categories={INSURANCE_CATEGORIES}
            selected={category.key}
            onSelect={(key) => go('insurance', key)}
            idPrefix={`${baseId}-cat`}
            panelId={panelId}
            label={COPY.categoriesLabel}
          />
        </div>
      )}

      <section
        id={panelId}
        className={styles.list}
        {...(category ? { role: 'tabpanel', 'aria-labelledby': categoryTabId(category.key) } : { 'aria-labelledby': `${baseId}-title` })}
      >
        <div className={styles.listHead}>
          <h2 id={`${baseId}-title`}>{listTitle}</h2>
          {!mock && <span>{COPY.count(products.length)}</span>}
        </div>

        {mock === 'loading' ? (
          <ListState state="loading" message={COPY.loading} reserve={480} />
        ) : mock === 'error' ? (
          <ListState
            state="error"
            message={COPY.error}
            action={
              <button type="button" className={btn.button} onClick={() => navigate(listPath(department.id, category?.key), { replace: true, state: { keepScroll: true } })}>
                {COPY.retry}
              </button>
            }
          />
        ) : products.length === 0 ? (
          <ListState
            state="empty"
            message={COPY.empty}
            action={
              category && category.key !== 'recommended' ? (
                <button type="button" className={btn.button} onClick={() => go('insurance', 'recommended')}>
                  {COPY.emptyAction}
                </button>
              ) : undefined
            }
          />
        ) : (
          <CardList
            products={shown}
            artColor={(p) => (p.kind === 'insurance' ? categoryByKey(p.category).artColor : undefined)}
            listRef={listRef}
          />
        )}

        {!mock && products.length > visible && (
          <div className={styles.moreWrap}>
            <button
              type="button"
              className={`${btn.button} ${styles.more}`}
              onClick={() => {
                focusFrom.current = visible
                setVisible((v) => v + PAGE_SIZE)
              }}
            >
              {COPY.more}
              <span className={styles.moreCount}>{COPY.moreCount(Math.min(visible, products.length), products.length)}</span>
            </button>
          </div>
        )}
      </section>

      <section className={styles.notes} aria-label={COPY.notesLabel}>
        <p>{LIST_BASIS}</p>
        <ul>
          {NOTICES[department.id].items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>{NOTICES[department.id].review}</p>
      </section>
    </div>
  )
}

/** 분야 선택: 알약 모양 탭. 고른 탭은 text-strong 바탕·흰 글자(이 탭에만 쓰는 강조색 예외) */
function DepartmentTabs({ selected, onSelect }: { selected: DepartmentId; onSelect: (d: DepartmentId) => void }) {
  const refs = useRef(new Map<DepartmentId, HTMLButtonElement>())
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = -1
    if (e.key === 'ArrowRight') next = (index + 1) % DEPARTMENTS.length
    else if (e.key === 'ArrowLeft') next = (index - 1 + DEPARTMENTS.length) % DEPARTMENTS.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = DEPARTMENTS.length - 1
    if (next < 0) return
    e.preventDefault()
    const id = DEPARTMENTS[next].id
    onSelect(id)
    // 분야가 바뀌어도 같은 탭 줄이 남아 있으므로 바로 초점을 옮긴다(다음 방향키가 새 위치에서 시작하도록)
    refs.current.get(id)?.focus()
  }
  return (
    <div className={styles.departments} role="tablist" aria-label={COPY.departmentsLabel}>
      {DEPARTMENTS.map((d, i) => (
        <button
          key={d.id}
          ref={(el) => {
            if (el) refs.current.set(d.id, el)
            else refs.current.delete(d.id)
          }}
          type="button"
          role="tab"
          aria-selected={d.id === selected}
          tabIndex={d.id === selected ? 0 : -1}
          onClick={() => onSelect(d.id)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {d.label}
        </button>
      ))}
    </div>
  )
}

/** 카드 목록: 1100px 초과 3열, 601–1100px 2열, 600px 이하 가로 넘김(카드 폭 화면 − 60px, 간격 12px) + 넘김 표시 */
function CardList({
  products,
  artColor,
  listRef,
}: {
  products: Product[]
  artColor: (p: Product) => string | undefined
  listRef: RefObject<HTMLUListElement>
}) {
  const [current, setCurrent] = useState(0)

  // 목록이 바뀌면 넘김 위치도 처음으로
  const first = products[0]?.id
  useLayoutEffect(() => {
    setCurrent(0)
    if (listRef.current) listRef.current.scrollLeft = 0
  }, [first, listRef])

  const onScroll = () => {
    const ul = listRef.current
    if (!ul) return
    const items = [...ul.children] as HTMLElement[]
    const left = ul.scrollLeft
    let best = 0
    let bestDist = Infinity
    items.forEach((el, i) => {
      const d = Math.abs(el.offsetLeft - ul.offsetLeft - parseFloat(getComputedStyle(ul).paddingLeft) - left)
      if (d < bestDist) {
        bestDist = d
        best = i
      }
    })
    setCurrent(best)
  }

  return (
    <>
      <ul ref={listRef} className={styles.cards} onScroll={onScroll}>
        {products.map((p, i) => (
          <li
            key={p.id}
            onFocus={(e) => {
              // 키보드로 카드에 들어오면 그 카드가 보이도록 (모바일 가로 넘김)
              if (e.currentTarget.parentElement && e.currentTarget.parentElement.scrollWidth > e.currentTarget.parentElement.clientWidth) {
                e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'start' })
              }
            }}
          >
            <ProductCard product={p} artColor={artColor(p)} eager={i < 3} index={i} />
          </li>
        ))}
      </ul>
      {products.length > 1 && (
        <div className={styles.dots} role="group" aria-label={COPY.pagerLabel}>
          {products.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-label={COPY.pagerItem(i + 1, p.name)}
              aria-current={i === current || undefined}
              onClick={() => {
                const li = listRef.current?.children[i] as HTMLElement | undefined
                const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
                li?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest', inline: 'start' })
              }}
            >
              <span />
            </button>
          ))}
        </div>
      )}
    </>
  )
}

/** 분류에 손이 가면 그 분류의 첫 그림들을 미리 요청한다 (DS c-ProductCard "그림 로딩") */
const preloaded = new Set<string>()
function preloadFromEvent(e: { target: EventTarget | null }) {
  const tab = (e.target as HTMLElement | null)?.closest?.('[role="tab"]')
  const key = tab?.id.split('-cat-').pop() as CategoryKey | undefined
  if (!key || !INSURANCE_CATEGORIES.some((c) => c.key === key)) return
  for (const p of productsOf('insurance', key).slice(0, 3)) {
    if (preloaded.has(p.image)) continue
    preloaded.add(p.image)
    const img = new Image()
    img.src = productImage(p.image)
  }
}
