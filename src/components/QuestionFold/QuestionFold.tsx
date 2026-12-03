import type { ReactNode } from 'react'
import styles from './QuestionFold.module.css'

/**
 * 질문 펼침 (DS c-QuestionFold): details/summary, 제목 h3(fold-title 18px 600).
 * 상태: 접힘(오른쪽 +, 위아래 선, 최소 64px) / 펼침(제목 blue, +가 45도 돌아 ×) / 키보드 초점(Enter·Space로 여닫음).
 * 답 아래에 출처를 붙인다. 접으면 브라우저가 답을 감추고 초점은 질문(summary)에 남는다.
 */
export default function QuestionFold({ question, children, source }: { question: string; children: ReactNode; source?: ReactNode }) {
  return (
    <details className={styles.fold}>
      <summary>
        <h3>{question}</h3>
        <span aria-hidden="true">+</span>
      </summary>
      <div className={styles.answer}>{children}</div>
      {source && <p className={styles.source}>{source}</p>}
    </details>
  )
}
