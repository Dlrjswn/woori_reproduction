import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { REDUCED_MOTION, useMediaQuery } from '../../hooks/useMediaQuery'
import { asset } from '../../lib/asset'
import { HOME_AI, HOME_HERO, HOME_INTRO } from '../../mocks/home'
import { phoneGeometry } from './phoneGeometry'
import s from './HomeHero.module.css'

/**
 * 홈 첫 화면 (DS c-HomeHero · HomePage.vue)
 * PC: 최대 1232px를 58:42 두 열 + 16px. 왼쪽 패널(모서리 32px, 높이 max(640px, 100dvh − 112px)) + 오른쪽 제목·행동.
 * 768px 이하: 제목 → 패널 → 행동 순서. 패널은 인트로부터 상담 화면까지 같은 높이를 유지한다.
 * 인트로(약 6.7초): 휴대폰 진입 → 청구 예시 → 정면 정착 → 확대·사라짐(0.9초) → 상담 입력 화면.
 * 건너뛰기, 같은 세션 재방문, 동작 줄이기에서는 인트로를 생략하거나 바로 최종 상태를 보여 준다.
 */
const INTRO_MS = 6700
const SEEN_KEY = 'woorilife.homeIntroSeen'
const SYMBOL = asset('logo/woori-symbol.png')

type Phase = 'wait' | 'intro' | 'settled'

function introSeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

export default function HomeHero({ replay = false }: { replay?: boolean }) {
  const reduced = useMediaQuery(REDUCED_MOTION)
  const [skipIntro] = useState(() => (!replay && introSeen()) || window.matchMedia(REDUCED_MOTION).matches)
  const [phase, setPhase] = useState<Phase>(skipIntro ? 'settled' : 'wait')
  const [instant, setInstant] = useState(skipIntro)
  const [focusAsk, setFocusAsk] = useState(false)
  const [prefill, setPrefill] = useState<{ text: string; n: number } | null>(null)
  const heroRef = useRef<HTMLElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const sideRef = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const phaseRef = useRef(phase)
  phaseRef.current = phase

  const settle = useCallback((now = false) => {
    if (phaseRef.current === 'settled') return
    window.clearTimeout(timer.current)
    // 지금 포즈에서 멈추고(키프레임 해제) 정착 전환으로 잇는다
    const tilt = tiltRef.current
    if (tilt) {
      tilt.style.setProperty('--dev', getComputedStyle(tilt).getPropertyValue('--dev'))
      tilt.style.animation = 'none'
    }
    // 오른쪽 글의 입장 애니메이션은 빨리 감는다
    for (const a of sideRef.current?.getAnimations({ subtree: true }) ?? []) {
      a.playbackRate = 8
      a.play()
    }
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* 저장소를 쓸 수 없으면 다음 방문에도 인트로를 보여 준다 */
    }
    setInstant(now)
    setPhase('settled')
  }, [])

  // 글꼴이 준비되면 인트로 시계를 처음부터 시작하고, 약 6.7초 뒤 상담 화면으로 정착한다
  useEffect(() => {
    if (phase !== 'wait') return
    let cancelled = false
    document.fonts.ready.then(() => {
      if (cancelled) return
      if (window.matchMedia(REDUCED_MOTION).matches) {
        settle(true)
        return
      }
      for (const a of heroRef.current?.getAnimations({ subtree: true }) ?? []) {
        a.currentTime = 0
      }
      setPhase('intro')
    })
    return () => {
      cancelled = true
    }
  }, [phase, settle])

  // 인트로가 시작되면 약 6.7초 뒤 스스로 정착한다
  useEffect(() => {
    if (phase !== 'intro') return
    timer.current = window.setTimeout(() => settle(), INTRO_MS)
    return () => window.clearTimeout(timer.current)
  }, [phase, settle])

  // 인트로 중에 동작 줄이기로 바뀌면 바로 최종 상태
  useEffect(() => {
    if (reduced && phaseRef.current !== 'settled') settle(true)
  }, [reduced, settle])

  const skip = () => {
    settle()
    setFocusAsk(true)
  }

  const recommend = () => {
    settle()
    setPrefill((p) => ({ text: HOME_AI.recommendQuestion, n: (p?.n ?? 0) + 1 }))
  }

  const canvasClass = [s.canvas, phase === 'settled' ? s.settled : '', instant ? s.instant : ''].join(' ')
  // 입장 애니메이션은 인트로를 재생한 경우에만 (정착 때 빨리 감아 끝낸다)
  const heroClass = [s.hero, !skipIntro ? s.entering : '', phase === 'wait' ? s.waiting : ''].join(' ')

  return (
    <section ref={heroRef} className={heroClass} aria-labelledby="home-hero-title" data-phase={phase}>
      <div className={s.panel}>
        <div className={canvasClass}>
          {!(skipIntro && phase === 'settled') && <IntroStage tiltRef={tiltRef} />}
          {phase === 'settled' && <AiCanvas autoFocus={focusAsk} prefill={prefill} />}
          {phase !== 'settled' && (
            <button type="button" className={s.skip} onClick={skip}>
              {HOME_HERO.skip}
            </button>
          )}
        </div>
      </div>
      <div ref={sideRef} className={s.side}>
        <Link className={s.merge} to={HOME_HERO.merge.to} style={{ '--at': '900ms' } as CSSProperties}>
          <bdi>{HOME_HERO.merge.lead}</bdi>{' '}
          <b>
            <bdi>{HOME_HERO.merge.link}</bdi> <span aria-hidden="true">›</span>
          </b>
        </Link>
        <h1 id="home-hero-title">
          {HOME_HERO.titleLines.map((line, i) => (
            <span key={line} className={s.line} style={{ '--at': `${1200 + i * 200}ms` } as CSSProperties}>
              {line}
            </span>
          ))}
        </h1>
        <button type="button" className={s.cta} onClick={recommend} style={{ '--at': '2300ms' } as CSSProperties}>
          <bdi>{HOME_HERO.ctas.recommend.label}</bdi> <span aria-hidden="true">→</span>
        </button>
        <Link className={`${s.cta} ${s.ctaPrimary}`} to={HOME_HERO.ctas.claim.to} style={{ '--at': '2450ms' } as CSSProperties}>
          <bdi>{HOME_HERO.ctas.claim.label}</bdi> <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

/* ───────────── 인트로 무대 (장식, 보조기술에는 숨김) ───────────── */

function IntroStage({ tiltRef }: { tiltRef: RefObject<HTMLDivElement> }) {
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = tiltRef.current
    if (!el) return
    const update = () => setWidth(el.offsetWidth)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [tiltRef])
  const geo = width > 0 ? phoneGeometry(width) : null
  const rows: CSSProperties[] = [1000, 2600, 4100, 5050].map((ms) => ({ '--at': `${ms}ms` }) as CSSProperties)

  return (
    <div className={s.stage} aria-hidden="true">
      <div className={s.introLight} />
      <div className={s.introOrbit}>
        <i />
        <i />
      </div>
      <span className={s.floor} />
      <div className={`${s.flight} ${s.flightReceipt}`}>
        <svg viewBox="0 0 48 48" fill="none">
          <path d="M14 7h20v34l-5-3-5 3-5-3-5 3V7Z" fill="white" stroke="currentColor" strokeWidth="1.6" />
          <path d="M19 16h10M19 22h10M19 28h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span>{HOME_INTRO.flightReceipt}</span>
      </div>
      <div className={`${s.flight} ${s.flightDone}`}>
        <span className={s.flightCheck}>
          <svg viewBox="0 0 32 32" fill="none">
            <path d="m8 16 5 5 11-11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span>{HOME_INTRO.flightDone}</span>
      </div>
      <div ref={tiltRef} className={s.phoneTilt}>
        <div className={s.device} style={geo ? ({ '--t': `${geo.t}px`, '--r': `${geo.r}px` } as CSSProperties) : undefined}>
          <div className={s.deviceBack}>
            <span className={s.camera}>
              <i />
              <i />
              <i />
              <b />
            </span>
            <img src={SYMBOL} alt="" />
          </div>
          {geo?.bands.map((b) => <span key={b.key} className={s.band} style={b.style} />)}
          {geo?.keys.map((k) => <span key={k.key} className={s.key} style={k.style} />)}
          <div className={s.phone}>
            <div className={s.phoneScreen}>
              <div className={s.phoneStatus}>
                <span>{HOME_INTRO.time}</span>
                <span className={s.phoneIsland} />
                <svg viewBox="0 0 44 12" fill="currentColor">
                  <rect x="0" y="7" width="3" height="5" rx="1" />
                  <rect x="5" y="5" width="3" height="7" rx="1" />
                  <rect x="10" y="2.5" width="3" height="9.5" rx="1" />
                  <rect x="15" y="0" width="3" height="12" rx="1" />
                  <rect x="24" y="1" width="18" height="10" rx="3" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  <rect x="26" y="3" width="12" height="6" rx="1.5" />
                </svg>
              </div>
              <div className={s.appHead}>
                <span className={s.appMark}>
                  <img src={SYMBOL} alt="" />
                </span>
                <strong>{HOME_INTRO.appName}</strong>
                <i>{HOME_INTRO.appStatus}</i>
              </div>
              <div className={s.thread}>
                <div className={s.threadInner}>
                  <div className={s.row} style={rows[0]}>
                    <p className={s.introLead}>
                      {HOME_INTRO.lead[0]}
                      <br />
                      {HOME_INTRO.lead[1]}
                    </p>
                  </div>
                  <div className={`${s.row} ${s.isUser}`} style={{ '--at': '1600ms' } as CSSProperties}>
                    <p className={`${s.bubble} ${s.bubbleUser}`}>{HOME_INTRO.user}</p>
                  </div>
                  <div className={`${s.row} ${s.isBlip}`} style={{ '--at': '2050ms' } as CSSProperties}>
                    <span className={s.typing}>
                      <i />
                      <i />
                      <i />
                    </span>
                  </div>
                  <div className={s.row} style={rows[1]}>
                    <p className={`${s.bubble} ${s.bubbleAi}`}>{HOME_INTRO.ai}</p>
                  </div>
                  <div className={`${s.row} ${s.isUser}`} style={{ '--at': '3100ms' } as CSSProperties}>
                    <div className={s.receipt}>
                      <strong>{HOME_INTRO.receiptTitle}</strong>
                      <i />
                      <i />
                      <i className={s.isShort} />
                      <span>
                        <em>{HOME_INTRO.receiptTotal}</em>
                        <em>{HOME_INTRO.receiptAmount}</em>
                      </span>
                      <b className={s.scan} />
                      <u />
                      <u />
                      <u />
                      <u />
                    </div>
                  </div>
                  <div className={s.row} style={rows[2]}>
                    <div className={s.read}>
                      <p className={s.readHead}>
                        <span>✦</span>
                        <bdi>{HOME_INTRO.readHead}</bdi>
                      </p>
                      <dl>
                        {HOME_INTRO.read.map((r) => (
                          <div key={r.label}>
                            <dt>{r.label}</dt>
                            <dd>{r.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                  <div className={s.row} style={rows[3]}>
                    <div className={s.introCard}>
                      <div className={s.introCardHead}>
                        <strong>{HOME_INTRO.cardTitle}</strong>
                        <span className={s.introCheck}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m5 12 5 5 9-10" />
                          </svg>
                        </span>
                      </div>
                      <span className={s.introProgress}>
                        <b />
                      </span>
                      <small>
                        <span>{HOME_INTRO.cardChecking}</span>
                        <span>{HOME_INTRO.cardDone}</span>
                      </small>
                    </div>
                  </div>
                </div>
              </div>
              <div className={s.introAsk}>
                <span>{HOME_INTRO.ask}</span>
                <i />
              </div>
              <span className={s.boot}>
                <img src={SYMBOL} alt="" />
              </span>
              <span className={s.phoneSheen} />
            </div>
            <span className={s.glass} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────────── 상담 입력 화면 ───────────── */

const CAP_ICONS: Record<'claim' | 'coverage' | 'premium', string> = {
  claim: 'M7 3h7l4 4v14H7zM14 3v4h4M10 14l2 2 4-4',
  coverage: 'M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6zM9 12l2 2 4-4',
  premium: 'M5 6h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM3 10h18M7 15h4',
}

const GoArrow = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" focusable="false">
    <path d="M6 18 18 6M6 6h12v12" />
  </svg>
)

function AiCanvas({ autoFocus, prefill }: { autoFocus: boolean; prefill: { text: string; n: number } | null }) {
  const id = useId()
  const narrow = useMediaQuery('(max-width: 768px)')
  const [value, setValue] = useState('')
  const [listening, setListening] = useState(false)
  const [note, setNote] = useState('')
  const [group, setGroup] = useState(0)
  const [groupStatus, setGroupStatus] = useState('')
  const [paused, setPaused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  useEffect(() => {
    if (!prefill) return
    setValue(prefill.text)
    inputRef.current?.focus()
  }, [prefill])

  // 보이지 않는 동안(다른 탭·화면 밖)에는 대기 장식 움직임을 멈춘다
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    let visible = true
    const update = () => setPaused(document.hidden || !visible)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  const hasValue = value.trim().length > 0
  const ask = (text: string) => {
    setValue(text)
    inputRef.current?.focus()
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!hasValue) return
    // 상담 창(c-AssistantDialog)은 다음 단계에서 연결한다. 입력한 질문은 지우지 않는다.
    setNote(HOME_AI.pendingStatus)
  }

  const per = 3
  const groups = Math.ceil(HOME_AI.questions.length / per)
  const questions = HOME_AI.questions.slice(group * per, group * per + per)

  return (
    <div ref={rootRef} className={[s.ai, paused ? s.motionPaused : ''].join(' ')}>
      <span className={s.orb} aria-hidden="true">
        <img src={SYMBOL} alt="" />
      </span>
      <h2 className={s.aiTitle}>{HOME_AI.title}</h2>
      <div className={s.askMotion}>
        <form
          className={[s.ask, hasValue ? s.hasValue : s.isIdle].join(' ')}
          aria-busy="false"
          onSubmit={submit}
          onClick={(e) => {
            if (e.target === e.currentTarget) inputRef.current?.focus()
          }}
        >
          <label className="sr-only" htmlFor={`${id}-q`}>
            {HOME_AI.inputLabel}
          </label>
          <div className={s.inputWrap}>
            <input
              ref={inputRef}
              id={`${id}-q`}
              type="text"
              autoComplete="off"
              maxLength={2000}
              placeholder={narrow ? HOME_AI.placeholderNarrow : HOME_AI.placeholderWide}
              value={value}
              onChange={(e) => {
                setValue(e.target.value)
                setNote('')
              }}
            />
            <span className={s.idleCaret} aria-hidden="true" />
          </div>
          <button
            type="button"
            className={[s.mic, listening ? s.isListening : ''].join(' ')}
            aria-pressed={listening}
            aria-label={HOME_AI.micLabel}
            onClick={() => setListening((v) => !v)}
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
              <rect x="7" y="2.5" width="6" height="10" rx="3" stroke="currentColor" strokeWidth="1.8" />
              <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          <button type="submit" disabled={!hasValue} aria-label={HOME_AI.sendLabel}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="M12 19V5m-6 6 6-6 6 6" />
            </svg>
          </button>
        </form>
        <p className={s.voiceNote} role="status">
          {listening ? HOME_AI.micListening : note}
        </p>
      </div>

      {/* 769px 이상: AI가 할 수 있는 일 타일 3개 */}
      <div className={s.caps} role="group" aria-label={HOME_AI.capsLabel}>
        {HOME_AI.caps.map((c) => (
          <button key={c.title} type="button" className={s.cap} onClick={() => ask(c.question.replace('\n', ' '))}>
            <span className={s.capHead}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <path d={CAP_ICONS[c.icon]} />
              </svg>
              <bdi>{c.title}</bdi>
            </span>
            <span className={s.capQ}>{c.question}</span>
            <GoArrow className={s.capGo} />
          </button>
        ))}
      </div>

      {/* 768px 이하: 예시 질문 */}
      <div className={s.questionList} role="group" aria-label={HOME_AI.questionsLabel}>
        {questions.map((q) => (
          <button key={q} type="button" className={s.questionRow} onClick={() => ask(q)}>
            <span>{q}</span>
            <GoArrow />
          </button>
        ))}
      </div>
      <button
        type="button"
        className={s.otherQuestions}
        onClick={() => {
          const next = (group + 1) % groups
          setGroup(next)
          setGroupStatus(HOME_AI.otherQuestionsStatus(per))
        }}
      >
        <bdi>{HOME_AI.otherQuestions}</bdi> <span aria-hidden="true">↻</span>
      </button>
      <span className="sr-only" role="status">
        {groupStatus}
      </span>
    </div>
  )
}
