import { useId, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import btn from '../../components/Button/Button.module.css'
import { Plus } from '../../components/icons'
import type { InsuranceProduct, PremiumRule } from '../../mocks/products'
import { DETAIL_COPY } from '../copy'
import styles from './PremiumCalculator.module.css'

const COPY = DETAIL_COPY.premium

type Status = { kind: 'idle' } | { kind: 'busy' } | { kind: 'done'; won: string; age: number; gender: string } | { kind: 'error' }

/**
 * 내 보험료 알아보기 (DS c-Fields "PremiumCalculator.vue", c-Button "보험료 계산 중")
 * 입력: 높이 48px 이상·모서리 10px·안쪽 12px 14px, 이름 14px 굵게, 도움말 13px(입력 아래 8px).
 * 선택 막대: 회색 바탕·모서리 12px·간격·안쪽 4px, 선택 칸 흰 바탕·파랑 선·모서리 9px, 320ms 이동. 선택 전에는 받침을 감춘다.
 * 상태: 기본 / 초점 / 선택 막대 미선택·선택 / 검증 오류(도움말 #b42318·aria-invalid, 값 유지) / 계산 중(opacity .65·대기 커서, 중복 실행 막음) / 실패 / 완료
 */
export default function PremiumCalculator({ product, rule, failMode = false }: { product: InsuranceProduct; rule: PremiumRule; failMode?: boolean }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [birth, setBirth] = useState('')
  const [gender, setGender] = useState<number | null>(null)
  const [birthError, setBirthError] = useState<string | null>(null)
  const [genderError, setGenderError] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const birthRef = useRef<HTMLInputElement>(null)
  const genderRef = useRef<HTMLInputElement>(null)
  const timer = useRef<number | undefined>(undefined)

  const panelId = `${id}-panel`
  const busy = status.kind === 'busy'

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    const bErr = validateBirth(birth, rule)
    const gErr = gender === null ? COPY.genderRequired : null
    setBirthError(bErr)
    setGenderError(gErr)
    if (bErr) {
      birthRef.current?.focus()
      return
    }
    if (gErr) {
      genderRef.current?.focus()
      return
    }
    setStatus({ kind: 'busy' })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (failMode) {
        setStatus({ kind: 'error' })
        return
      }
      const age = ageOf(birth)
      const g = COPY.genders[gender ?? 0]
      setStatus({ kind: 'done', won: premiumOf(rule, age, gender ?? 0).toLocaleString('ko-KR'), age, gender: g })
    }, 700)
  }

  return (
    <section className={styles.box} aria-labelledby={`${id}-title`}>
      <div className={styles.head}>
        <div>
          <h2 id={`${id}-title`}>{COPY.title}</h2>
          <p>{COPY.body}</p>
        </div>
        <button
          type="button"
          className={`${btn.button} ${btn.primary} ${styles.toggle}`}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
        >
          {COPY.open}
          <Plus size={20} className={styles.toggleIcon} />
        </button>
      </div>

      <div id={panelId} className={styles.panel} hidden={!open}>
        <form className={styles.form} noValidate onSubmit={submit} aria-busy={busy}>
          <div className={styles.field}>
            <label htmlFor={`${id}-birth`}>{COPY.birthLabel}</label>
            <input
              ref={birthRef}
              id={`${id}-birth`}
              type="text"
              inputMode="numeric"
              autoComplete="bday"
              maxLength={8}
              placeholder={COPY.birthPlaceholder}
              value={birth}
              readOnly={busy}
              aria-invalid={birthError ? true : undefined}
              aria-describedby={`${id}-birth-help`}
              onChange={(e) => {
                setBirth(e.target.value.replace(/\D/g, '').slice(0, 8))
                if (birthError) setBirthError(null)
              }}
            />
            <p id={`${id}-birth-help`} className={birthError ? styles.error : undefined}>
              {birthError ?? COPY.birthHelp}
            </p>
          </div>

          <fieldset className={styles.choice} aria-describedby={genderError ? `${id}-gender-error` : undefined}>
            <legend>{COPY.genderLegend}</legend>
            <div
              className={styles.options}
              data-chosen={gender !== null || undefined}
              style={{ ['--n' as string]: COPY.genders.length, ['--i' as string]: gender ?? 0 }}
            >
              {COPY.genders.map((g, i) => (
                <label key={g} data-selected={gender === i || undefined}>
                  <input
                    ref={i === 0 ? genderRef : undefined}
                    type="radio"
                    name={`${id}-gender`}
                    value={i}
                    checked={gender === i}
                    // 계산 중에는 바꾸지 못하게 하되 disabled로 초점을 잃지 않도록 aria-disabled만 쓴다 (docs/qa.md)
                    aria-disabled={busy || undefined}
                    aria-invalid={genderError ? true : undefined}
                    onChange={() => {
                      if (busy) return
                      setGender(i)
                      setGenderError(null)
                    }}
                  />
                  {g}
                </label>
              ))}
            </div>
            {genderError && (
              <p id={`${id}-gender-error`} className={styles.error}>
                {genderError}
              </p>
            )}
          </fieldset>

          <div>
            <button type="submit" className={`${btn.button} ${btn.primary} ${styles.submit}`} aria-busy={busy} aria-disabled={busy || undefined}>
              {busy ? COPY.busy : COPY.submit}
            </button>
          </div>

          <div className={styles.status} role="status" aria-live="polite">
            {status.kind === 'done' && (
              <div className={styles.result}>
                <p className={styles.resultLabel}>{COPY.resultLabel}</p>
                <p className={styles.amount}>{COPY.result(status.won)}</p>
                <p className={styles.basis}>{COPY.basis(status.age, status.gender, rule.basis)}</p>
                <p className={styles.basis}>{COPY.mockNote}</p>
                {product.category === 'online' && (
                  <Link className={btn.link} to={`/signup/prepare?id=${encodeURIComponent(product.id)}`}>
                    {COPY.signup} <span aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            )}
          </div>
          {status.kind === 'error' && (
            <p className={styles.error} role="alert">
              {COPY.error}
            </p>
          )}
        </form>
      </div>
    </section>
  )
}

function validateBirth(value: string, rule: PremiumRule): string | null {
  if (!/^\d{8}$/.test(value)) return COPY.birthInvalid
  const y = Number(value.slice(0, 4))
  const m = Number(value.slice(4, 6))
  const d = Number(value.slice(6, 8))
  const date = new Date(y, m - 1, d)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d || date > new Date()) return COPY.birthDate
  const age = ageOf(value)
  if (age < rule.minAge || age > rule.maxAge) return COPY.ageRange(rule.minAge, rule.maxAge)
  return null
}

function ageOf(value: string): number {
  const now = new Date()
  const y = Number(value.slice(0, 4))
  const md = Number(value.slice(4, 8))
  const nowMd = (now.getMonth() + 1) * 100 + now.getDate()
  return now.getFullYear() - y - (nowMd < md ? 1 : 0)
}

/** 임시 계산: 기준(만 40세 남자)에서 나이·성별로 조정, 100원 단위 */
function premiumOf(rule: PremiumRule, age: number, gender: number): number {
  const ageFactor = Math.max(0.4, 1 + (age - 40) * 0.025)
  const genderFactor = gender === 1 ? 0.92 : 1
  return Math.round((rule.base * ageFactor * genderFactor) / 100) * 100
}
