import type { ReactNode } from 'react'
import styles from './ListState.module.css'

/**
 * 목록과 상태 (DS c-ListStates)
 * 불러오는 중: 상태 안내 + 목록 공간 확보(완료된 빈 목록으로 바꾸지 않는다)
 * 결과 없음: 결과 없음과 다음 행동 / 요청 실패: 실패 이유와 재시도 — 색과 문장을 함께 쓰고 결과 없음 문구로 숨기지 않는다.
 */
type Props = {
  state: 'loading' | 'empty' | 'error'
  message: string
  /** 불러오는 중에 확보할 높이 */
  reserve?: number
  action?: ReactNode
}

export default function ListState({ state, message, reserve, action }: Props) {
  return (
    <div
      className={styles.state}
      data-state={state}
      role={state === 'error' ? 'alert' : 'status'}
      aria-live={state === 'error' ? undefined : 'polite'}
      aria-busy={state === 'loading' || undefined}
      style={state === 'loading' && reserve ? { minHeight: reserve } : undefined}
    >
      <p>{message}</p>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
