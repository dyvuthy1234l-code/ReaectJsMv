import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getText } from '../data/i18n'
import MovieCard from '../components/MovieCard'
import { IconHeart, IconCheck } from '../components/Icons'

export default function Favorites() {
  const { lang, favorites, watched, clearFavorites, clearWatched } = useApp()
  const t = getText(lang)
  const [tab, setTab] = useState('saved')

  const activeList = tab === 'saved' ? favorites : watched

  const handleClear = () => {
    if (tab === 'saved') clearFavorites()
    else clearWatched()
  }

  return (
    <div className="cv-page-shell">
      <div className="cv-container">
        <span className="cv-page-eyebrow">{t.watchlist.eyebrow}</span>
        <h1 className="cv-page-title">{t.watchlist.title}</h1>

        <div className="cv-watchlist-bar">
          <div className="cv-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'saved'}
              className={`cv-tab-btn ${tab === 'saved' ? 'is-active' : ''}`}
              onClick={() => setTab('saved')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <IconHeart size={15} filled={tab === 'saved'} />
              {t.watchlist.tabSaved}
              <span className="cv-nav-badge">{favorites.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'watched'}
              className={`cv-tab-btn ${tab === 'watched' ? 'is-active' : ''}`}
              onClick={() => setTab('watched')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <IconCheck size={15} />
              {t.watchlist.tabWatched}
              <span className="cv-nav-badge">{watched.length}</span>
            </button>
          </div>

          {activeList.length > 0 && (
            <button
              type="button"
              className="cv-btn cv-btn-ghost cv-btn-sm"
              onClick={handleClear}
              style={{ marginBottom: 8 }}
            >
              {t.watchlist.clearAll}
            </button>
          )}
        </div>

        {activeList.length === 0 ? (
          <div className="cv-empty-card">
            <p
              style={{
                margin: '0 auto 22px',
                maxWidth: 480,
                color: 'var(--text-secondary)',
                fontSize: '0.96rem',
                lineHeight: 1.65,
              }}
            >
              {tab === 'saved' ? t.watchlist.emptySaved : t.watchlist.emptyWatched}
            </p>
            <Link to="/movies" className="cv-btn cv-btn-primary">
              {t.watchlist.browseCta}
            </Link>
          </div>
        ) : (
          <div className="cv-movie-grid">
            {activeList.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
