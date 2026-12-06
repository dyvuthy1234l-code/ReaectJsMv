import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getText } from '../data/i18n'
import { getTrending, IMG, searchMovies } from '../services/api'
import { IconClose, IconSearch, IconStar } from './Icons'

function SearchPaletteDialog({ lang, onClose }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef(null)
  const t = getText(lang).search

  useEffect(() => {
    const raf = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const trimmed = query.trim()

    const timer = window.setTimeout(
      async () => {
        setLoading(true)
        try {
          const data = trimmed
            ? await searchMovies(trimmed, 1, { signal: controller.signal })
            : await getTrending('week', { signal: controller.signal })
          if (controller.signal.aborted) return
          setResults((data?.results || []).slice(0, 8))
          setActiveIdx(0)
        } catch (err) {
          if (err.name !== 'AbortError' && !controller.signal.aborted) {
            setResults([])
          }
        } finally {
          if (!controller.signal.aborted) setLoading(false)
        }
      },
      trimmed ? 240 : 0,
    )

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIdx((i) => (results.length ? (i + 1) % results.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIdx((i) => (results.length ? (i - 1 + results.length) % results.length : 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (results[activeIdx]) {
          navigate(`/movie/${results[activeIdx].id}`)
          onClose()
        } else if (query.trim()) {
          navigate(`/search?q=${encodeURIComponent(query.trim())}`)
          onClose()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [results, activeIdx, query, navigate, onClose])

  return (
    <div
      className="cv-palette-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Instant Movie Search"
      onClick={onClose}
    >
      <div className="cv-palette-box" onClick={(e) => e.stopPropagation()}>
        <div className="cv-palette-input-row">
          <span style={{ color: 'var(--accent)' }}>
            <IconSearch size={18} />
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.placeholder}
            className="cv-palette-input"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="cv-icon-btn"
              style={{ width: 28, height: 28 }}
              aria-label="Clear query"
            >
              <IconClose size={14} />
            </button>
          )}
          <kbd className="cv-kbd">ESC</kbd>
        </div>

        <div className="cv-palette-list">
          <div style={{ padding: '4px 10px 8px', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            {loading ? 'Searching TMDB…' : query.trim() ? `${t.resultsFor} "${query.trim()}"` : 'Trending Suggestions'}
          </div>

          {!loading && results.length === 0 ? (
            <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              {t.empty}
            </div>
          ) : (
            results.map((movie, idx) => (
              <button
                key={movie.id}
                type="button"
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => {
                  navigate(`/movie/${movie.id}`)
                  onClose()
                }}
                className={`cv-palette-item ${idx === activeIdx ? 'is-selected' : ''}`}
              >
                <img
                  src={IMG.poster(movie.poster_path, 'w185')}
                  alt=""
                  className="cv-palette-thumb"
                  onError={(e) => {
                    e.currentTarget.src = IMG.fallbackPoster
                  }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {movie.title}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2, display: 'flex', gap: 10, alignItems: 'center' }}>
                    <span>{movie.release_date?.slice(0, 4) || 'TBA'}</span>
                    {Number(movie.vote_average) > 0 && (
                      <span style={{ color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: 3, fontFamily: 'var(--font-mono)' }}>
                        <IconStar size={11} />
                        {Number(movie.vote_average).toFixed(1)}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        <div style={{ padding: '9px 16px', borderTop: '1px solid var(--border-subtle)', fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span>{t.paletteHint}</span>
          {query.trim() && (
            <button
              type="button"
              onClick={() => {
                navigate(`/search?q=${encodeURIComponent(query.trim())}`)
                onClose()
              }}
              style={{ border: 'none', background: 'transparent', color: 'var(--accent-cyan)', fontWeight: 600, cursor: 'pointer', fontSize: '0.75rem' }}
            >
              View all results →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function SearchPalette() {
  const { searchOpen, setSearchOpen, lang } = useApp()
  if (!searchOpen) return null
  return <SearchPaletteDialog lang={lang} onClose={() => setSearchOpen(false)} />
}
