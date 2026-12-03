/*
 * 데모 로그인 (IA "로그인 필요 화면"): 로그인 상태는 브라우저 탭의 sessionStorage에만 남는다.
 */
import { useSyncExternalStore } from 'react'

const KEY = 'woorilife.demoSession'
const listeners = new Set<() => void>()

function read(): boolean {
  try {
    return window.sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

function write(loggedIn: boolean) {
  try {
    if (loggedIn) window.sessionStorage.setItem(KEY, '1')
    else window.sessionStorage.removeItem(KEY)
  } catch {
    // 저장소를 쓸 수 없으면 이 탭에서만 로그인 전 상태로 둔다
  }
  listeners.forEach((l) => l())
}

export const demoLogin = () => write(true)
export const demoLogout = () => write(false)

export function useDemoSession(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    read,
    () => false,
  )
}
