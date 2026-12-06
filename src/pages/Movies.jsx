import { useEffect, useState, useMemo, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { discoverMovies } from '../services/api'
import { useApp } from '../context/AppContext'
import { getText } from '../data/i18n'
import MovieCard, { MovieCardSkeleton } from '../components/MovieCard'
import { IconChevronLeft, IconChevronRight } from '../components/Icons'

const VALID_SORTS = new Set([
  'popularity.desc',
  'vote_average.desc',
  'primary_release_date.desc',
  'revenue.desc',
])

const YEARS = (() => {
  const current = new Date().getFullYear()
  const list = []
  for (let y = current; y >= 1990; y -= 1) list.push(String(y))
  return list
})()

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

export default function Movies() {
  const { lang, genres } = useApp()
  const t = getText(lang)
  const [searchParams, setSearchParams] = useSearchParams()

  const initialSort = VALID_SORTS.has(searchParams.get('sort'))
    ? searchParams.get('sort')
    : 'popularity.desc'

  const [genreId, setGenreId] = useState(searchParams.get('genre') || '')
  const [year, setYear] = useState(searchParams.get('year') || '')
  const [minRating, setMinRating] = useState(searchParams.get('rating') || '')
  const [sortBy, setSortBy] = useState(initialSort)
  const [page, setPage] = useState(Math.max(1, Number(searchParams.get('page')) || 1))

  const [movies, setMovies] = useState([])
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  const syncUrl = useCallback(
    (next) => {
      const sp = new URLSearchParams()
      if (next.genreId) sp.set('genre', next.genreId)
      if (next.year) sp.set('year', next.year)
      if (next.minRating) sp.set('rating', next.minRating)
      if (next.sortBy && next.sortBy !== 'popularity.desc') sp.set('sort', next.sortBy)
      if (next.page > 1) sp.set('page', String(next.page))
      setSearchParams(sp, { replace: true })
    },
    [setSearchParams],
  )

  useEffect(() => {
    const controller = new AbortController()
    const params = {
      page,
      sort_by: sortBy,
      'vote_count.gte': sortBy === 'vote_average.desc' ? 300 : 80,
    }
    if (genreId) params.with_genres = genreId
    if (year === 'classic') {
      params['primary_release_date.lte'] = '1989-12-31'
    } else if (year) {
      params.primary_release_year = year
    }
    if (minRating) params['vote_average.gte'] = minRating

    discoverMovies(params, { signal: controller.signal })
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
  }, [genreId, year, minRating, sortBy, page, reloadTick, t.common.errorTitle])

  const hasActiveFilters = Boolean(
    genreId || year || minRating || sortBy !== 'popularity.desc',
  )

  const applyFilter = (patch) => {
    const next = {
      genreId,
      year,
      minRating,
      sortBy,
      page: 1,
      ...patch,
    }
    setGenreId(next.genreId)
    setYear(next.year)
    setMinRating(next.minRating)
    setSortBy(next.sortBy)
    setPage(next.page)
    setLoading(true)
    setError(null)
    syncUrl(next)
  }

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return
    setPage(nextPage)
    setLoading(true)
    syncUrl({ genreId, year, minRating, sortBy, page: nextPage })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleReset = () => {
    applyFilter({
      genreId: '',
      year: '',
      minRating: '',
      sortBy: 'popularity.desc',
      page: 1,
    })
  }

  const pageItems = useMemo(() => getPageWindow(page, totalPages), [page, totalPages])

  return (
    <div className="cv-page-shell">
      <div className="cv-container">
        <span className="cv-page-eyebrow">{t.movies.eyebrow}</span>
        <h1 className="cv-page-title">{t.movies.title}</h1>
        <p className="cv-page-sub">{t.movies.subtitle}</p>

        {/* Multi-Filter Control Bar */}
        <div className="cv-filter-bar" role="region" aria-label="Movie filters">
          <select
            className="cv-select"
            aria-label="Filter by genre"
            value={genreId}
            onChange={(e) => applyFilter({ genreId: e.target.value })}
          >
            <option value="">{t.movies.allGenres}</option>
            {genres.map((g) => (
              <option key={g.id} value={String(g.id)}>
                {g.name}
              </option>
            ))}
          </select>

          <select
            className="cv-select"
            aria-label="Filter by year"
            value={year}
            onChange={(e) => applyFilter({ year: e.target.value })}
          >
            <option value="">{t.movies.allYears}</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
            <option value="classic">Classic (≤ 1989)</option>
          </select>

          <select
            className="cv-select"
            aria-label="Filter by minimum rating"
            value={minRating}
            onChange={(e) => applyFilter({ minRating: e.target.value })}
          >
            <option value="">{t.movies.anyRating}</option>
            <option value="6">★ 6.0+</option>
            <option value="7">★ 7.0+</option>
            <option value="7.5">★ 7.5+</option>
            <option value="8">★ 8.0+</option>
          </select>

          <select
            className="cv-select"
            aria-label="Sort movies"
            value={sortBy}
            onChange={(e) => applyFilter({ sortBy: e.target.value })}
          >
            <option value="popularity.desc">{t.movies.sortPopular}</option>
            <option value="vote_average.desc">{t.movies.sortTopRated}</option>
            <option value="primary_release_date.desc">{t.movies.sortNewest}</option>
            <option value="revenue.desc">{t.movies.sortRevenue}</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              className="cv-btn cv-btn-ghost cv-btn-sm"
              onClick={handleReset}
            >
              {t.movies.reset}
            </button>
          )}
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
            <h3 style={{ margin: '0 0 8px' }}>{t.movies.noResults}</h3>
            <p style={{ margin: '0 0 18px', color: 'var(--text-secondary)' }}>
              {t.movies.subtitle}
            </p>
            <button
              type="button"
              className="cv-btn cv-btn-primary"
              onClick={handleReset}
            >
              {t.movies.reset}
            </button>
          </div>
        ) : (
          <>
            <div className="cv-movie-grid">
              {movies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="cv-pagination" aria-label="Pagination">
                <button
                  type="button"
                  className="cv-page-btn"
                  disabled={page <= 1}
                  onClick={() => handlePageChange(page - 1)}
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
                      onClick={() => handlePageChange(item)}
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
                  onClick={() => handlePageChange(page + 1)}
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
