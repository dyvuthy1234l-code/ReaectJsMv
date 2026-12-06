import { useEffect, useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { searchMovies } from '../services/api'
import { useApp } from '../context/AppContext'
import { getText } from '../data/i18n'
import MovieCard, { MovieCardSkeleton } from '../components/MovieCard'
import {
  IconSearch,
  IconClose,
  IconChevronLeft,
  IconChevronRight,
} from '../components/Icons'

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

export default function Search() {
  const { lang } = useApp()
  const t = getText(lang)
  const [searchParams, setSearchParams] = useSearchParams()

  const urlQuery = searchParams.get('q') || ''
  const trimmedUrlQuery = urlQuery.trim()
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const [draft, setDraft] = useState({ synced: urlQuery, value: urlQuery })
  const input = draft.synced === urlQuery ? draft.value : urlQuery

  const [reloadTick, setReloadTick] = useState(0)
  const [fetchState, setFetchState] = useState({
    key: '',
    results: [],
    totalResults: 0,
    totalPages: 1,
    error: null,
  })

  const requestKey = trimmedUrlQuery ? `${trimmedUrlQuery}::${page}::${reloadTick}` : ''

  // Debounce input changes into URL searchParams with replace: true
  useEffect(() => {
    const trimmed = input.trim()
    if (trimmed === trimmedUrlQuery) return undefined
    const timer = setTimeout(() => {
      const sp = new URLSearchParams()
      if (trimmed) sp.set('q', trimmed)
      setSearchParams(sp, { replace: true })
    }, 320)
    return () => clearTimeout(timer)
  }, [input, trimmedUrlQuery, setSearchParams])

  // Fetch live TMDB results when requestKey changes
  useEffect(() => {
    if (!trimmedUrlQuery) return undefined

    const controller = new AbortController()

    searchMovies(trimmedUrlQuery, page, { signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return
        setFetchState({
          key: requestKey,
          results: res.results || [],
          totalResults: res.total_results || 0,
          totalPages: Math.min(res.total_pages || 1, 50),
          error: null,
        })
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setFetchState({
          key: requestKey,
          results: [],
          totalResults: 0,
          totalPages: 1,
          error: err.message || t.common.errorTitle,
        })
      })

    return () => controller.abort()
  }, [trimmedUrlQuery, page, requestKey, t.common.errorTitle])

  const loading = Boolean(trimmedUrlQuery) && fetchState.key !== requestKey
  const results = trimmedUrlQuery && !loading ? fetchState.results : []
  const totalResults = trimmedUrlQuery && !loading ? fetchState.totalResults : 0
  const totalPages = trimmedUrlQuery && !loading ? fetchState.totalPages : 1
  const error = trimmedUrlQuery && !loading ? fetchState.error : null

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return
    const sp = new URLSearchParams()
    if (trimmedUrlQuery) sp.set('q', trimmedUrlQuery)
    if (nextPage > 1) sp.set('page', String(nextPage))
    setSearchParams(sp, { replace: true })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const pageItems = useMemo(() => getPageWindow(page, totalPages), [page, totalPages])

  return (
    <div className="cv-page-shell">
      <div className="cv-container">
        <span className="cv-page-eyebrow">{t.search.eyebrow}</span>
        <h1 className="cv-page-title">{t.search.title}</h1>
        <p className="cv-page-sub">{t.search.subtitle}</p>

        <div className="cv-filter-bar" style={{ alignItems: 'center' }}>
          <IconSearch size={18} />
          <input
            type="search"
            className="cv-input"
            style={{ flex: 1, minWidth: 220 }}
            value={input}
            onChange={(e) => setDraft({ synced: urlQuery, value: e.target.value })}
            placeholder={t.search.placeholder}
            aria-label={t.search.title}
          />
          {input && (
            <button
              type="button"
              className="cv-icon-btn"
              onClick={() => {
                setDraft({ synced: '', value: '' })
                setSearchParams(new URLSearchParams(), { replace: true })
              }}
              aria-label="Clear search"
            >
              <IconClose size={16} />
            </button>
          )}
        </div>

        {trimmedUrlQuery && !loading && !error && (
          <p style={{ margin: '0 0 20px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {t.search.resultsFor}{' '}
            <strong style={{ color: '#ffffff' }}>“{trimmedUrlQuery}”</strong> ·{' '}
            {totalResults.toLocaleString()}
          </p>
        )}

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
              onClick={() => setReloadTick((n) => n + 1)}
            >
              {t.common.retry}
            </button>
          </div>
        )}

        {!trimmedUrlQuery ? (
          <div className="cv-empty-card">
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              {t.search.promptEmpty}
            </p>
          </div>
        ) : loading ? (
          <div className="cv-movie-grid">
            {Array.from({ length: 12 }).map((_, i) => (
              <MovieCardSkeleton key={i} />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="cv-empty-card">
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{t.search.empty}</p>
          </div>
        ) : (
          <>
            <div className="cv-movie-grid">
              {results.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="cv-pagination" aria-label="Search pagination">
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
