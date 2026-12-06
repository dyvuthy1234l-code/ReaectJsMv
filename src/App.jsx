import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import { getText } from './data/i18n'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import TrailerModal from './components/TrailerModal'
import SearchPalette from './components/SearchPalette'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

const Home = lazy(() => import('./pages/Home'))
const Movies = lazy(() => import('./pages/Movies'))
const MovieDetail = lazy(() => import('./pages/MovieDetail'))
const Search = lazy(() => import('./pages/Search'))
const Favorites = lazy(() => import('./pages/Favorites'))
const Login = lazy(() => import('./pages/Login'))
const Subscription = lazy(() => import('./pages/Subscription'))
const Genres = lazy(() => import('./pages/Genres'))

function PageSpinner() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '62vh',
      }}
    >
      <div className="cv-spinner" aria-label="Loading" />
    </div>
  )
}

function NotFoundPage() {
  const { lang } = useApp()
  const t = getText(lang)
  return (
    <div className="cv-page-shell">
      <div className="cv-container">
        <div className="cv-empty-card">
          <h1 style={{ margin: '0 0 10px', fontFamily: 'var(--font-display)' }}>
            {t.common.notFoundTitle}
          </h1>
          <p style={{ margin: '0 0 22px', color: 'var(--text-secondary)' }}>
            {t.common.notFoundDesc}
          </p>
          <Link to="/" className="cv-btn cv-btn-primary">
            {t.common.goHome}
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <AppProvider>
        <Navbar />
        <main>
          <Suspense fallback={<PageSpinner />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/movies" element={<Movies />} />
              <Route path="/movie/:id" element={<MovieDetail />} />
              <Route path="/search" element={<Search />} />
              <Route path="/genres" element={<Genres />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/login" element={<Login />} />
              <Route path="/subscription" element={<Subscription />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <TrailerModal />
        <SearchPalette />
      </AppProvider>
    </HashRouter>
  )
}
