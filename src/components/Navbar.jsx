import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getText } from '../data/i18n'
import { IconClose, IconFilm, IconMenu, IconSearch } from './Icons'

export default function Navbar() {
  const location = useLocation()
  const { favorites, lang, setLang, setSearchOpen, user, logout } = useApp()
  const [scrolled, setScrolled] = useState(false)
  const [openRouteKey, setOpenRouteKey] = useState(null)
  const t = getText(lang).nav

  const routeKey = `${location.pathname}${location.search}`
  const mobileOpen = openRouteKey === routeKey

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navItems = [
    { to: '/', label: t.home, end: true },
    { to: '/movies', label: t.movies },
    { to: '/genres', label: t.genres },
    { to: '/favorites', label: t.watchlist, count: favorites.length },
    { to: '/subscription', label: t.plans },
  ]

  return (
    <>
      <header className={`cv-navbar ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="cv-container cv-nav-inner">
          <Link to="/" className="cv-brand">
            <span className="cv-brand-mark">
              <IconFilm size={17} />
            </span>
            <span>
              CINE<span className="cv-brand-accent">VERSE</span>
            </span>
          </Link>

          <nav className="cv-nav-links" aria-label="Main Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `cv-nav-link ${isActive ? 'active' : ''}`}
              >
                <span>{item.label}</span>
                {item.count > 0 && <span className="cv-nav-badge">{item.count}</span>}
              </NavLink>
            ))}
          </nav>

          <div className="cv-nav-actions">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="cv-search-trigger"
              aria-label="Open instant movie search"
            >
              <IconSearch size={14} />
              <span>{t.searchHint}</span>
              <kbd className="cv-kbd">Ctrl K</kbd>
            </button>

            <div className="cv-lang-pill" role="group" aria-label="Language switcher">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`cv-lang-btn ${lang === 'en' ? 'is-active' : ''}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('kh')}
                className={`cv-lang-btn ${lang === 'kh' ? 'is-active' : ''}`}
              >
                ខ្មែរ
              </button>
            </div>

            {user ? (
              <button type="button" onClick={logout} className="cv-btn cv-btn-ghost cv-btn-sm cv-nav-auth">
                {t.signOut}
              </button>
            ) : (
              <Link to="/login" className="cv-btn cv-btn-glass cv-btn-sm cv-nav-auth">
                {t.signIn}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setOpenRouteKey(mobileOpen ? null : routeKey)}
              className="cv-icon-btn cv-mobile-toggle"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <IconClose size={18} /> : <IconMenu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="cv-mobile-drawer" role="navigation" aria-label="Mobile Navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpenRouteKey(null)}
              className={({ isActive }) => `cv-nav-link ${isActive ? 'active' : ''}`}
            >
              <span>{item.label}</span>
              {item.count > 0 && <span className="cv-nav-badge">{item.count}</span>}
            </NavLink>
          ))}
          <div style={{ paddingTop: 10, marginTop: 6, borderTop: '1px solid var(--border-subtle)' }}>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  logout()
                  setOpenRouteKey(null)
                }}
                className="cv-btn cv-btn-ghost cv-btn-sm"
                style={{ width: '100%' }}
              >
                {t.signOut}
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpenRouteKey(null)}
                className="cv-btn cv-btn-glass cv-btn-sm"
                style={{ width: '100%' }}
              >
                {t.signIn}
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  )
}
