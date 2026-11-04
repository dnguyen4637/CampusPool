import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { Avatar } from './Avatar.jsx'
import { Logo } from './Icons.jsx'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      Student prototype for CS 3803. Apartments, prices, and people are placeholder data.
    </footer>
  )
}

export function Layout() {
  const { user } = useAuth()
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()
  const mainRef = useRef(null)

  // Treat each new screen like a page load: start at the top, and start
  // screen readers and keyboard users at the new content.
  useEffect(() => {
    if (navigationType !== 'POP' && !hash) window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
    // Only a new screen should do this, not a change to the hash or search.
  }, [pathname])

  const onApartments = pathname.startsWith('/apartments') || pathname.startsWith('/groups')
  const onProfile = pathname === '/profile'

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/profile" className="brand" aria-label="Campus Pool, go to your profile">
            <Logo />
            <span className="brand__name">Campus Pool</span>
          </Link>
          <nav className="site-nav" aria-label="Main">
            <Link
              to="/apartments"
              className="site-nav__link"
              aria-current={onApartments ? 'page' : undefined}
            >
              Apartments
            </Link>
            <Link
              to="/profile"
              className="site-nav__link site-nav__link--profile"
              aria-current={onProfile ? 'page' : undefined}
            >
              Profile
              <Avatar person={user} size="small" />
            </Link>
          </nav>
        </div>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
    </>
  )
}
