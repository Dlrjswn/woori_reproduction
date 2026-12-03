import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { demoLogin, useDemoSession } from '../auth/demoSession'
import Breadcrumb from '../components/Breadcrumb/Breadcrumb'
import { MENU_LINKS } from '../routes/menu'
import { HOME_PATH, LOGIN_PATH, resolveScreen } from '../routes/screens'
import { COPY } from './copy'
import HomePage from './home/HomePage'
import InsuranceDetailPage from './insurance/InsuranceDetailPage'
import ProductsPage from './products/ProductsPage'
import styles from './Page.module.css'

/**
 * 주소 하나를 받아 화면을 고른다. 1~4단계에서는 모든 화면이 자리 화면이며,
 * IA "로그인 필요 화면" 7개는 로그인 전에 안내와 로그인 버튼을 보여 준다.
 */
export default function ScreenPage() {
  const { pathname, search } = useLocation()
  const loggedIn = useDemoSession()
  const screen = resolveScreen(pathname, search)
  const isHome = pathname === '/' || pathname === HOME_PATH

  if (pathname === LOGIN_PATH) return <DemoLoginPage />
  // 5단계 화면 (DS page-home · page-products · page-insurance)
  if (isHome) return <HomePage />
  if (pathname === '/Good/Products') return <ProductsPage />
  if (pathname === '/Good/Products/Detail') return <InsuranceDetailPage />

  const loginHref = `${LOGIN_PATH}?next=${encodeURIComponent(pathname + search)}`
  const staticPath = MENU_LINKS.find((l) => l.to === pathname)?.staticPath

  return (
    <div className={styles.page}>
      {!isHome && <Breadcrumb items={screen.crumbs} />}
      <h1 className={styles.title}>{isHome ? '우리생명' : screen.title}</h1>

      {screen.loginRequired && !loggedIn ? (
        <>
          <p className={styles.message} role="status">
            {COPY.loginRequired.message}
          </p>
          <div className={styles.actions}>
            <Link to={loginHref} className={styles.primary}>
              {COPY.loginRequired.button}
            </Link>
          </div>
        </>
      ) : !screen.known ? (
        <>
          <p className={styles.message}>{COPY.notFound.note}</p>
          <div className={styles.actions}>
            <Link to={HOME_PATH} className={styles.primary}>
              {COPY.notFound.home}
            </Link>
          </div>
        </>
      ) : (
        <div className={styles.note} data-testid="placeholder">
          <p>{COPY.placeholder.note}</p>
          <dl>
            <dt>{COPY.placeholder.address}</dt>
            <dd data-testid="current-route">{`#${safeDecode(pathname + search)}`}</dd>
            {screen.disclosureTab && (
              <>
                <dt>{COPY.placeholder.disclosureTab}</dt>
                <dd>{screen.disclosureTab}</dd>
              </>
            )}
            {staticPath && (
              <>
                <dt>{COPY.placeholder.staticPage}</dt>
                <dd>{staticPath}</dd>
              </>
            )}
          </dl>
        </div>
      )}
    </div>
  )
}

/** IA에 적힌 형태(한글 그대로)로 주소를 보여 준다 */
function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/** 임시 데모 로그인: 로그인하면 원래 화면(next)으로 돌아간다 */
function DemoLoginPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const loggedIn = useDemoSession()
  const screen = resolveScreen(LOGIN_PATH, '')
  const rawNext = params.get('next') ?? ''
  // 같은 사이트 안의 주소만 허용
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/MyTyli'

  return (
    <div className={styles.page}>
      <Breadcrumb items={screen.crumbs} />
      <h1 className={styles.title}>{screen.title}</h1>
      <div className={styles.note}>
        <p>{loggedIn ? COPY.demoLogin.loggedIn : COPY.demoLogin.note}</p>
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primary}
          onClick={() => {
            demoLogin()
            navigate(next, { replace: true })
          }}
        >
          {COPY.demoLogin.button}
        </button>
      </div>
    </div>
  )
}
