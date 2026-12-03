import { useSearchParams } from 'react-router-dom'

/**
 * 빈 상태·오류 상태 확인용 스위치 (CLAUDE.md "빈 상태·오류 상태 화면도 따로 확인").
 * 주소 뒤에 ?mock=loading | empty | error 를 붙이면 그 상태로 보여 준다. 없으면 임시 데이터 그대로.
 */
export type MockMode = 'loading' | 'empty' | 'error'

export function useMockMode(): MockMode | undefined {
  const [params] = useSearchParams()
  const value = params.get('mock')
  return value === 'loading' || value === 'empty' || value === 'error' ? value : undefined
}
