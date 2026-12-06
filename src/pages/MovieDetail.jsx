import { useEffect, useState, useMemo, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  getMovieDetail,
  IMG,
  pickBestTrailer,
  formatMoney,
  formatRuntime,
} from '../services/api'
import { useApp } from '../context/AppContext'
import { getText } from '../data/i18n'
import MovieSlider from '../components/MovieSlider'
import {
  IconPlay,
  IconHeart,
  IconCheck,
  IconShare,
  IconStar,
  IconChevronLeft,
} from '../components/Icons'

export default function MovieDetail() {
  const { id } = useParams()
  const {
    lang,
    isFavorite,
    toggleFavorite,
    isWatched,
    toggleWatched,
    openTrailer,
    showToast,
  } = useApp()
  const t = getText(lang)

  const [movie, setMovie] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    window.scrollTo({ top: 0, behavior: 'auto' })

    getMovieDetail(id, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return
        setMovie(data)
        setError(null)
        setActiveTab('overview')
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setMovie(null)
        setError(err.message || t.common.errorTitle)
        setLoading(false)
      })

    return () => controller.abort()
  }, [id, reloadTick, t.common.errorTitle])

  const bestTrailer = useMemo(
    () => pickBestTrailer(movie?.videos?.results || []),
    [movie],
  )

  const director = useMemo(
    () => movie?.credits?.crew?.find((c) => c.job === 'Director')?.name || '—',
    [movie],
  )

  const topCast = useMemo(
    () => (movie?.credits?.cast || []).slice(0, 12),
    [movie],
  )

  const reviews = useMemo(
    () => (movie?.reviews?.results || []).slice(0, 2),
    [movie],
  )

  const similarMovies = useMemo(
    () => (movie?.similar?.results || []).slice(0, 14),
    [movie],
  )

  const handleShare = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href)
        showToast(t.common.copiedLink, 'success')
      } else {
        showToast(window.location.href, 'info')
      }
    } catch {
      showToast(t.common.copiedLink, 'info')
    }
  }, [showToast, t.common.copiedLink])

  if (loading) {
    return (
      <div className="cv-page-shell">
        <div className="cv-container">
          <div className="cv-detail-grid">
            <div className="cv-skeleton" style={{ aspectRatio: '2 / 3', width: '100%' }} />
            <div>
              <div className="cv-skeleton" style={{ width: '70%', height: 48, marginBottom: 16 }} />
              <div className="cv-skeleton" style={{ width: '40%', height: 26, marginBottom: 24 }} />
              <div className="cv-skeleton" style={{ width: '100%', height: 110, marginBottom: 24 }} />
              <div style={{ display: 'flex', gap: 12 }}>
                <div className="cv-skeleton" style={{ width: 150, height: 44 }} />
                <div className="cv-skeleton" style={{ width: 150, height: 44 }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !movie) {
    return (
      <div className="cv-page-shell">
        <div className="cv-container">
          <div className="cv-empty-card">
            <h2 style={{ margin: '0 0 10px' }}>{t.common.errorTitle}</h2>
            <p style={{ margin: '0 0 22px', color: 'var(--text-secondary)' }}>
              {error || t.common.errorHint}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="cv-btn cv-btn-primary"
                onClick={() => {
                  setLoading(true)
                  setError(null)
                  setReloadTick((n) => n + 1)
                }}
              >
                {t.common.retry}
              </button>
              <Link to="/movies" className="cv-btn cv-btn-glass">
                {t.detail.back}
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const saved = isFavorite(movie.id)
  const watched = isWatched(movie.id)
  const score = movie.vote_average > 0 ? movie.vote_average.toFixed(1) : null
  const year = movie.release_date ? movie.release_date.slice(0, 4) : ''
  const primaryGenre = movie.genres?.[0]

  return (
    <div>
      {/* Immersive Backdrop Hero */}
      <section className="cv-detail-hero">
        <div
          className="cv-detail-backdrop"
          style={{
            backgroundImage: `url(${
              movie.backdrop_path
                ? IMG.backdrop(movie.backdrop_path, 'w1280')
                : IMG.poster(movie.poster_path, 'w780')
            })`,
          }}
        />
        <div className="cv-detail-scrim" />

        <div className="cv-container" style={{ position: 'relative', zIndex: 2 }}>
          <Link
            to="/movies"
            className="cv-btn cv-btn-ghost cv-btn-sm"
            style={{ marginBottom: 24 }}
          >
            <IconChevronLeft size={16} />
            {t.detail.back}
          </Link>

          <div className="cv-detail-grid">
            <img
              src={IMG.poster(movie.poster_path, 'w500')}
              alt={movie.title}
              className="cv-detail-poster"
              onError={(e) => {
                e.currentTarget.src = IMG.fallbackPoster
              }}
            />

            <div>
              <h1 className="cv-detail-title">{movie.title}</h1>
              {movie.tagline && (
                <p className="cv-detail-tagline">“{movie.tagline}”</p>
              )}

              <div className="cv-detail-meta">
                {score && (
                  <span className="cv-rating-pill">
                    <IconStar size={13} /> {score} / 10
                  </span>
                )}
                {year && <span className="cv-meta-chip">{year}</span>}
                {movie.runtime > 0 && (
                  <span className="cv-meta-chip">{formatRuntime(movie.runtime)}</span>
                )}
                {movie.status && (
                  <span className="cv-meta-chip">{movie.status}</span>
                )}
              </div>

              {movie.genres?.length > 0 && (
                <div className="cv-detail-genres">
                  {movie.genres.map((g) => (
                    <Link
                      key={g.id}
                      to={`/genres?id=${g.id}&name=${encodeURIComponent(g.name)}`}
                      className="cv-genre-chip"
                    >
                      {g.name}
                    </Link>
                  ))}
                </div>
              )}

              <div className="cv-detail-actions">
                <button
                  type="button"
                  className="cv-btn cv-btn-primary"
                  onClick={() =>
                    openTrailer({
                      id: movie.id,
                      title: movie.title,
                      key: bestTrailer?.key,
                    })
                  }
                >
                  <IconPlay size={16} />
                  {t.detail.trailer}
                </button>

                <button
                  type="button"
                  className="cv-btn cv-btn-glass"
                  onClick={() => toggleFavorite(movie)}
                >
                  <IconHeart size={16} filled={saved} />
                  {saved ? t.detail.saved : t.detail.save}
                </button>

                <button
                  type="button"
                  className="cv-btn cv-btn-ghost"
                  onClick={() => toggleWatched(movie)}
                >
                  <IconCheck size={15} />
                  {watched ? t.detail.watched : t.detail.markWatched}
                </button>

                <button
                  type="button"
                  className="cv-btn cv-btn-ghost"
                  onClick={handleShare}
                >
                  <IconShare size={15} />
                  {t.detail.share}
                </button>
              </div>

              {/* Detail Tabs */}
              <div className="cv-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'overview'}
                  className={`cv-tab-btn ${activeTab === 'overview' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('overview')}
                >
                  {t.detail.tabOverview}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'cast'}
                  className={`cv-tab-btn ${activeTab === 'cast' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('cast')}
                >
                  {t.detail.tabCast} ({topCast.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'specs'}
                  className={`cv-tab-btn ${activeTab === 'specs' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('specs')}
                >
                  {t.detail.tabSpecs}
                </button>
              </div>

              {activeTab === 'overview' && (
                <div>
                  <p className="cv-detail-overview">
                    {movie.overview || t.common.noOverview}
                  </p>

                  {reviews.length > 0 && (
                    <div className="cv-reviews-list">
                      <h3 style={{ margin: '8px 0 0', fontSize: '0.96rem', color: '#ffffff' }}>
                        {t.common.communityReviews}
                      </h3>
                      {reviews.map((rev) => (
                        <article key={rev.id} className="cv-review-card">
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              gap: 12,
                              marginBottom: 8,
                              fontSize: '0.82rem',
                            }}
                          >
                            <strong style={{ color: '#ffffff' }}>{rev.author}</strong>
                            {rev.author_details?.rating > 0 && (
                              <span style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
                                ★ {rev.author_details.rating} / 10
                              </span>
                            )}
                          </div>
                          <p
                            style={{
                              margin: 0,
                              color: 'var(--text-secondary)',
                              fontSize: '0.88rem',
                              lineHeight: 1.65,
                            }}
                          >
                            {rev.content.length > 360
                              ? `${rev.content.slice(0, 360)}…`
                              : rev.content}
                          </p>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'cast' && (
                topCast.length > 0 ? (
                  <div className="cv-cast-grid">
                    {topCast.map((person, idx) => (
                      <div
                        key={person.credit_id || `${person.id}-${idx}`}
                        className="cv-cast-card"
                      >
                        <img
                          src={IMG.avatar(person.profile_path)}
                          alt={person.name}
                          className="cv-cast-photo"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = IMG.fallbackAvatar
                          }}
                        />
                        <div className="cv-cast-body">
                          <p className="cv-cast-name" title={person.name}>
                            {person.name}
                          </p>
                          <p className="cv-cast-role" title={person.character}>
                            {person.character || '—'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-secondary)' }}>{t.common.noCast}</p>
                )
              )}

              {activeTab === 'specs' && (
                <div className="cv-specs-grid">
                  <div className="cv-spec-card">
                    <span className="cv-spec-label">{t.detail.director}</span>
                    <span className="cv-spec-value">{director}</span>
                  </div>
                  <div className="cv-spec-card">
                    <span className="cv-spec-label">{t.detail.release}</span>
                    <span className="cv-spec-value">{movie.release_date || '—'}</span>
                  </div>
                  <div className="cv-spec-card">
                    <span className="cv-spec-label">{t.detail.runtime}</span>
                    <span className="cv-spec-value">{formatRuntime(movie.runtime)}</span>
                  </div>
                  <div className="cv-spec-card">
                    <span className="cv-spec-label">{t.detail.budget}</span>
                    <span className="cv-spec-value">{formatMoney(movie.budget)}</span>
                  </div>
                  <div className="cv-spec-card">
                    <span className="cv-spec-label">{t.detail.revenue}</span>
                    <span className="cv-spec-value">{formatMoney(movie.revenue)}</span>
                  </div>
                  <div className="cv-spec-card">
                    <span className="cv-spec-label">{t.detail.status}</span>
                    <span className="cv-spec-value">{movie.status || '—'}</span>
                  </div>
                  <div className="cv-spec-card">
                    <span className="cv-spec-label">{t.detail.votes}</span>
                    <span className="cv-spec-value">
                      {movie.vote_count ? movie.vote_count.toLocaleString() : '—'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Similar Films */}
      {similarMovies.length > 0 && (
        <MovieSlider
          title={t.detail.similar}
          movies={similarMovies}
          viewAllTo={
            primaryGenre
              ? `/genres?id=${primaryGenre.id}&name=${encodeURIComponent(primaryGenre.name)}`
              : '/movies'
          }
          viewAllLabel={t.home.exploreAll}
        />
      )}
    </div>
  )
}
