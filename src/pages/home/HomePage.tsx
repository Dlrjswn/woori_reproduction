import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useDemoSession } from '../../auth/demoSession'
import HomeHero from '../../components/HomeHero/HomeHero'
import { ArrowRight, ChevronLeft, ChevronRight } from '../../components/icons'
import { REDUCED_MOTION } from '../../hooks/useMediaQuery'
import { useMockMode } from '../../hooks/useMockMode'
import { asset, productImage } from '../../lib/asset'
import { HOME_COMPANY, HOME_MERGER, HOME_NOTICES, HOME_PICKS, HOME_SUPPORT, HOME_TASK_NOTES, HOME_TASKS } from '../../mocks/home'
import { categoryByKey, DEPARTMENTS, detailPath, listPath, productsOf, type DepartmentId, type Product } from '../../mocks/products'
import { HOME_COPY } from '../copy'
import s from './HomePage.module.css'

/**
 * 홈 (DS page-home, 주소 #/Mn)
 * 헤더 → 휴대폰 인트로·상담과 주요 행동 → 업무 타일 → 상품 → 질문 안내 → 회사소개 → 통합 안내 → 소식(공지가 있을 때만) → 푸터
 * 각 구역은 다른 구역의 위치를 전제로 여백을 겹쳐 쓰지 않는다(관리 화면에서 순서를 바꿀 수 있음).
 */
export default function HomePage() {
  const [params] = useSearchParams()
  return (
    <div className={s.page}>
      <HomeHero key={params.get('intro') ?? ''} replay={params.get('intro') === 'replay'} />
      <div className={s.below}>
        <Tasks />
        <Picks />
        <Support />
        <Company />
        <Merger />
        <Notices />
      </div>
    </div>
  )
}

/* 업무 타일: PC 6열·1000px 이하 3열. 그림 72px(600px 이하 52px), 이름은 IA My 메뉴 */
function Tasks() {
  const loggedIn = useDemoSession()
  const ref = useRef<HTMLUListElement>(null)
  const [pending, setPending] = useState(false)

  // PC에서 아직 보이지 않은 업무 타일은 스크롤로 20% 보일 때 한 번 떠오른다(동작 줄이기에서는 생략)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia(REDUCED_MOTION).matches || !window.matchMedia('(min-width: 1001px)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight) return
    setPending(true)
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.2) {
          setPending(false)
          io.disconnect()
        }
      },
      { threshold: [0, 0.2] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const notes = loggedIn ? HOME_TASK_NOTES : {}
  const hasNotes = Object.keys(notes).length > 0
  const headingId = useId()

  return (
    <section className={`${s.block} ${s.tasksBlock}`} aria-labelledby={headingId}>
      <h2 id={headingId} className="sr-only">
        {HOME_TASKS.heading}
      </h2>
      <ul ref={ref} className={[s.tasks, pending ? s.isPending : '', hasNotes ? s.hasNotes : ''].join(' ')}>
        {HOME_TASKS.items.map((t) => (
          <li key={t.to}>
            <Link to={t.to}>
              <img src={asset(`service-objects/${t.image}.webp`)} alt="" width={72} height={72} />
              {t.label}
              {notes[t.to] && <span className={s.taskNote}>{notes[t.to]}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* 상품: 화면 끝까지 회색 바탕 위 흰 카드. 분야 탭(보험상품·대출상품·퇴직연금) */
function Picks() {
  const [dep, setDep] = useState<DepartmentId>('insurance')
  const id = useId()
  const refs = useRef(new Map<DepartmentId, HTMLButtonElement>())
  const department = DEPARTMENTS.find((d) => d.id === dep) ?? DEPARTMENTS[0]
  const picks = productsOf(dep).slice(0, HOME_PICKS.count)

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = -1
    if (e.key === 'ArrowRight') next = (i + 1) % DEPARTMENTS.length
    else if (e.key === 'ArrowLeft') next = (i - 1 + DEPARTMENTS.length) % DEPARTMENTS.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = DEPARTMENTS.length - 1
    if (next < 0) return
    e.preventDefault()
    setDep(DEPARTMENTS[next].id)
    refs.current.get(DEPARTMENTS[next].id)?.focus()
  }

  return (
    <section className={`${s.block} ${s.picksBlock}`} aria-label={HOME_COPY.picksTabsLabel}>
      <div className={s.picksHead}>
        <div className={s.productTabs} role="tablist" aria-label={HOME_COPY.picksTabsLabel}>
          {DEPARTMENTS.map((d, i) => (
            <button
              key={d.id}
              ref={(el) => {
                if (el) refs.current.set(d.id, el)
                else refs.current.delete(d.id)
              }}
              type="button"
              role="tab"
              id={`${id}-${d.id}`}
              aria-selected={d.id === dep}
              aria-controls={`${id}-panel`}
              tabIndex={d.id === dep ? 0 : -1}
              onClick={() => setDep(d.id)}
              onKeyDown={(e) => onKey(e, i)}
            >
              {d.label}
            </button>
          ))}
        </div>
        <Link to={listPath(dep)}>
          {department.allLabel} <span aria-hidden="true">›</span>
        </Link>
      </div>
      <ul id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${dep}`} className={s.picks}>
        {picks.map((p) => (
          <li key={p.id}>
            <PickCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function PickCard({ product }: { product: Product }) {
  const isInsurance = product.kind === 'insurance'
  const color = isInsurance ? categoryByKey(product.category).artColor : undefined
  return (
    <Link to={isInsurance ? detailPath(product) : product.to}>
      <span className={s.pickArt} style={{ '--art-color': color ?? 'var(--surface)' } as CSSProperties}>
        <img src={productImage(product.image)} alt="" width={640} height={640} loading="lazy" />
      </span>
      <span className={s.pickMeta}>{isInsurance ? categoryByKey(product.category).label : product.meta}</span>
      <b>{product.name}</b>
    </Link>
  )
}

/* 질문 안내: 고객지원 바로가기 6개 (그림 36px) */
function Support() {
  const id = useId()
  return (
    <section className={`${s.block} ${s.qa}`} aria-labelledby={id}>
      <h2 id={id}>{HOME_SUPPORT.heading}</h2>
      <ul className={s.support}>
        {HOME_SUPPORT.items.map((item) => (
          <li key={item.to}>
            <Link to={item.to}>
              <img src={asset(`support-objects/${item.image}.webp`)} alt="" width={36} height={36} />
              {item.label}
              <span aria-hidden="true">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* 회사소개: 사진 위 어두운 덮개와 흰 글자 */
function Company() {
  const id = useId()
  return (
    <section className={s.company} aria-labelledby={id}>
      <img src={asset(HOME_COMPANY.image)} alt="" loading="lazy" />
      <div className={s.companyCopy}>
        <h2 id={id}>
          {HOME_COMPANY.titleLines.map((line, i) => (
            <span key={line}>
              {i > 0 && <br />}
              {line}
            </span>
          ))}
        </h2>
        <p>{HOME_COMPANY.body}</p>
        <Link to={HOME_COMPANY.link.to}>
          {HOME_COMPANY.link.label} <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  )
}

/* 통합 안내: 가로로 넘기는 질문 카드. PC는 이전·다음 버튼, 600px 이하는 진행 막대 */
function Merger() {
  const id = useId()
  const rowRef = useRef<HTMLUListElement>(null)
  const [pos, setPos] = useState({ start: true, end: false, vis: 0.3, at: 0 })

  const measure = () => {
    const el = rowRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setPos({
      start: el.scrollLeft <= 1,
      end: el.scrollLeft >= max - 1,
      vis: el.scrollWidth > 0 ? el.clientWidth / el.scrollWidth : 1,
      at: max > 0 ? el.scrollLeft / max : 0,
    })
  }
  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const page = (dir: 1 | -1) => {
    const el = rowRef.current
    const card = el?.querySelector('li')
    if (!el || !card) return
    const reduce = window.matchMedia(REDUCED_MOTION).matches
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 12), behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <section className={`${s.block} ${s.qa} ${s.mfaq}`} aria-labelledby={id}>
      <div className={s.mfaqHead}>
        <h2 id={id}>{HOME_MERGER.heading}</h2>
        <div className={s.mfaqTools}>
          <Link to={HOME_MERGER.allTo}>
            {HOME_MERGER.allLabel} <span aria-hidden="true">›</span>
          </Link>
          <button type="button" className={s.mfaqNav} aria-label={HOME_MERGER.prevLabel} disabled={pos.start} onClick={() => page(-1)}>
            <ChevronLeft size={20} />
          </button>
          <button type="button" className={s.mfaqNav} aria-label={HOME_MERGER.nextLabel} disabled={pos.end} onClick={() => page(1)}>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
      <ul ref={rowRef} className={s.mfaqRow} onScroll={measure}>
        {HOME_MERGER.items.map((item) => (
          <li key={item.question}>
            <Link to={HOME_MERGER.allTo}>
              <span className={s.mfaqCat}>{item.category}</span>
              <b>{item.question}</b>
              <span className={s.mfaqA}>{item.answer}</span>
              <span className={s.mfaqGo} aria-hidden="true">
                <ArrowRight size={18} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className={s.mfaqBar} aria-hidden="true" style={{ '--vis': pos.vis, '--pos': pos.at } as CSSProperties}>
        <i />
      </div>
    </section>
  )
}

/* 소식: 공지가 있을 때만. 제목과 날짜를 한 행으로, 긴 제목만 말줄임 */
function Notices() {
  const id = useId()
  // 공지가 없으면 구역 자체를 그리지 않는다 (?mock=empty 로 확인)
  const items = useMockMode() === 'empty' ? [] : HOME_NOTICES.items
  if (items.length === 0) return null
  return (
    <section className={`${s.block} ${s.notices}`} aria-labelledby={id}>
      <div className={s.blockHead}>
        <h2 id={id}>{HOME_NOTICES.heading}</h2>
        <Link to={HOME_NOTICES.allTo}>
          {HOME_NOTICES.allLabel} <span aria-hidden="true">›</span>
        </Link>
      </div>
      <ul>
        {items.map((n) => (
          <li key={n.title}>
            <Link to={n.to}>
              <span>{n.title}</span>
              <time dateTime={n.date}>{n.date.replaceAll('-', '.')}</time>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
