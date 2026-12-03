import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import ScreenPage from './pages/ScreenPage'
import { MENU, MENU_LINKS, pathOf } from './routes/menu'

/*
 * 해시 주소 라우팅. IA 주소를 대소문자까지 그대로 맞추므로 모든 경로를 caseSensitive로 등록한다.
 * 메뉴 77개 링크 + 분류 제목·바로가기 카드 + 메뉴 밖 주요 화면(IA). 아직 없는 화면은 ScreenPage가 자리 화면을 보여 준다.
 */
const EXTRA_PATHS = [
  '/',
  '/Mn',
  '/Lgn',
  '/Good/Products/Detail',
  '/Good/Finder',
  '/admin/content',
  '/Policy/:doc',
  '/signup/*',
]

const ROUTE_PATHS = [
  ...new Set([
    ...MENU_LINKS.map((l) => pathOf(l.to)),
    ...MENU.flatMap((c) => [
      pathOf(c.to),
      ...(c.toWhenLoggedIn ? [pathOf(c.toWhenLoggedIn)] : []),
      ...(c.shortcut ? [pathOf(c.shortcut.to)] : []),
      ...(c.extraLink ? [pathOf(c.extraLink.to)] : []),
      ...c.columns.flat().flatMap((s) => (s.to ? [pathOf(s.to)] : [])),
    ]),
    ...EXTRA_PATHS,
  ]),
]

export default function App() {
  return (
    <Layout>
      <Routes>
        {ROUTE_PATHS.map((path) => (
          <Route key={path} path={path} caseSensitive element={<ScreenPage />} />
        ))}
        <Route path="*" element={<ScreenPage />} />
      </Routes>
    </Layout>
  )
}
