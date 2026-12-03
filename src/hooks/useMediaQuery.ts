import { useSyncExternalStore } from 'react'

/** CSS 미디어 쿼리 일치 여부 (창 크기·동작 줄이기 설정이 바뀌면 다시 그린다) */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
