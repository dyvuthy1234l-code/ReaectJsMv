import { useEffect, useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getByGenre } from '../services/api'
import { useApp } from '../context/AppContext'
import { getText } from '../data/i18n'
import MovieCard, { MovieCardSkeleton } from '../components/MovieCard'
import { IconChevronLeft, IconChevronRight } from '../components/Icons'

function getPageWindow(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) pages.push('…')
  for (let p = start; p <= end; p += 1) pages.push(p)
  if (end < total - 1) pages.push('…')
  pages.push(total)
  return pages
}

export default function Genres() {
  const { lang, genres } = useApp()
  const t = getText(lang)
  const [searchParams, setSearchParams] = useSearchParams()

  const activeGenreId = Number(searchParams.get('id')) || genres[0]?.id || 28
  const urlName = searchParams.get('name')
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const activeGenreName = useMemo(() => {
    const found = genres.find((g) => g.id === activeGenreId)
    return found?.name || urlName || 'Action'
  }, [genres, activeGenreId, urlName])

  const [movies, setMovies] = useState([])
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getByGenre(activeGenreId, page, { signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return
        setMovies(res.results || [])
        setTotalPages(Math.min(res.total_pages || 1, 50))
        setError(null)
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(err.message || t.common.errorTitle)
        setLoading(false)
      })

    return () => controller.abort()
  }, [activeGenreId, page, reloadTick, t.common.errorTitle])

  const selectGenre = (genre) => {
    if (genre.id === activeGenreId && page === 1) return
    setLoading(true)
    setError(null)
    const sp = new URLSearchParams()
    sp.set('id', String(genre.id))
    sp.set('name', genre.name)
    setSearchParams(sp, { replace: true })
  }

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return
    setLoading(true)
    const sp = new URLSearchParams()
    sp.set('id', String(activeGenreId))
    sp.set('name', activeGenreName)
    if (nextPage > 1) sp.set('page', String(nextPage))
    setSearchParams(sp, { replace: true })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const pageItems = useMemo(() => getPageWindow(page, totalPages), [page, totalPages])

  return (
    <div className="cv-page-shell">
      <div className="cv-container">
        <span className="cv-page-eyebrow">{t.genres.eyebrow}</span>
        <h1 className="cv-page-title">{t.genres.title}</h1>
        <p className="cv-page-sub">{t.genres.subtitle}</p>

        <div className="cv-mood-pills" style={{ marginBottom: 28 }}>
          {genres.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`cv-mood-pill ${g.id === activeGenreId ? 'is-active' : ''}`}
              onClick={() => selectGenre(g)}
            >
              {g.name}
            </button>
          ))}
        </div>

        <div className="cv-section-header" style={{ marginBottom: 18 }}>
          <h2 className="cv-section-title">
            <span className="cv-section-bar" />
            {t.genres.filmsIn} {activeGenreName}
          </h2>
        </div>

        {error && (
          <div className="cv-error-banner" role="alert">
            <div>
              <strong style={{ display: 'block', color: '#ffffff' }}>
                {t.common.errorTitle}
              </strong>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {error}
              </span>
            </div>
            <button
              type="button"
              className="cv-btn cv-btn-primary cv-btn-sm"
              onClick={() => {
                setLoading(true)
                setError(null)
                setReloadTick((n) => n + 1)
              }}
            >
              {t.common.retry}
            </button>
          </div>
        )}

        {loading ? (
          <div className="cv-movie-grid">
            {Array.from({ length: 12 }).map((_, i) => (
              <MovieCardSkeleton key={i} />
            ))}
          </div>
        ) : movies.length === 0 ? (
          <div className="cv-empty-card">
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              {t.movies.noResults}
            </p>
          </div>
        ) : (
          <>
            <div className="cv-movie-grid">
              {movies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="cv-pagination" aria-label="Genre pagination">
                <button
                  type="button"
                  className="cv-page-btn"
                  disabled={page <= 1}
                  onClick={() => changePage(page - 1)}
                  aria-label={t.common.prev}
                >
                  <IconChevronLeft size={16} />
                </button>

                {pageItems.map((item, idx) =>
                  item === '…' ? (
                    <span
                      key={`dots-${idx}`}
                      style={{ color: 'var(--text-muted)', padding: '0 6px' }}
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      className={`cv-page-btn ${item === page ? 'is-active' : ''}`}
                      onClick={() => changePage(item)}
                      aria-current={item === page ? 'page' : undefined}
                    >
                      {item}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  className="cv-page-btn"
                  disabled={page >= totalPages}
                  onClick={() => changePage(page + 1)}
                  aria-label={t.common.next}
                >
                  <IconChevronRight size={16} />
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  )
}
