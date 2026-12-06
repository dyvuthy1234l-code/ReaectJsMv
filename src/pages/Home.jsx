import { useEffect, useState, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  getTrending,
  getNowPlaying,
  getTopRated,
  getUpcoming,
  IMG,
} from '../services/api'
import { useApp } from '../context/AppContext'
import { getText } from '../data/i18n'
import MovieSlider from '../components/MovieSlider'
import MoodPicker from '../components/MoodPicker'
import {
  IconPlay,
  IconInfo,
  IconHeart,
  IconStar,
  IconSparkles,
} from '../components/Icons'

const HERO_LIMIT = 5
const HERO_INTERVAL_MS = 7000

export default function Home() {
  const { lang, genres, isFavorite, toggleFavorite, openTrailer } = useApp()
  const t = getText(lang)

  const [feeds, setFeeds] = useState({
    trending: [],
    nowPlaying: [],
    topRated: [],
    upcoming: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)
  const [heroIdx, setHeroIdx] = useState(0)
  const [heroPaused, setHeroPaused] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const opts = { signal: controller.signal }

    Promise.allSettled([
      getTrending('week', opts),
      getNowPlaying(1, opts),
      getTopRated(1, opts),
      getUpcoming(1, opts),
    ])
      .then((results) => {
        if (controller.signal.aborted) return
        const [tr, np, top, up] = results
        const nextFeeds = {
          trending: tr.status === 'fulfilled' ? tr.value.results || [] : [],
          nowPlaying: np.status === 'fulfilled' ? np.value.results || [] : [],
          topRated: top.status === 'fulfilled' ? top.value.results || [] : [],
          upcoming: up.status === 'fulfilled' ? up.value.results || [] : [],
        }
        setFeeds(nextFeeds)
        const allFailed = results.every((r) => r.status === 'rejected')
        setError(allFailed ? t.common.errorTitle : null)
        setLoading(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(t.common.errorTitle)
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [reloadTick, t.common.errorTitle])

  const heroPool = useMemo(
    () =>
      feeds.trending
        .filter((m) => m.backdrop_path || m.poster_path)
        .slice(0, HERO_LIMIT),
    [feeds.trending],
  )

  useEffect(() => {
    if (heroPool.length <= 1 || heroPaused) return undefined
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroPool.length)
    }, HERO_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [heroPool.length, heroPaused, heroIdx])

  const safeHeroIdx = heroPool.length > 0 ? heroIdx % heroPool.length : 0
  const hero = heroPool[safeHeroIdx] || null

  const genreMap = useMemo(() => {
    const map = new Map()
    genres.forEach((g) => map.set(g.id, g.name))
    return map
  }, [genres])

  const handleRetry = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadTick((n) => n + 1)
  }, [])

  const heroScore = hero && hero.vote_average > 0 ? hero.vote_average.toFixed(1) : null
  const heroYear = hero?.release_date ? hero.release_date.slice(0, 4) : ''
  const heroGenres = (hero?.genre_ids || [])
    .map((id) => genreMap.get(id))
    .filter(Boolean)
    .slice(0, 3)
  const heroSaved = hero ? isFavorite(hero.id) : false

  return (
    <div>
      {/* Full-bleed Cinema Hero Showcase */}
      <section
        className="cv-hero"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        {hero ? (
          <>
            <img
              key={hero.id}
              src={
                hero.backdrop_path
                  ? IMG.backdrop(hero.backdrop_path, 'w1280')
                  : IMG.poster(hero.poster_path, 'w780')
              }
              alt={hero.title}
              className="cv-hero-backdrop"
            />
            <div className="cv-hero-scrim" />

            <div className="cv-container" style={{ width: '100%' }}>
              <div className="cv-hero-content">
                <span className="cv-hero-kicker">
                  <IconSparkles size={13} />
                  {t.hero.badge}
                </span>

                <h1 className="cv-hero-title">{hero.title}</h1>

                <div className="cv-hero-meta">
                  {heroScore && (
                    <span className="cv-rating-pill">
                      <IconStar size={13} /> {heroScore} / 10
                    </span>
                  )}
                  {heroYear && <span className="cv-meta-chip">{heroYear}</span>}
                  {heroGenres.map((name) => (
                    <span key={name} className="cv-meta-chip">
                      {name}
                    </span>
                  ))}
                </div>

                {hero.overview && (
                  <p className="cv-hero-overview">{hero.overview}</p>
                )}

                <div className="cv-hero-actions">
                  <button
                    type="button"
                    className="cv-btn cv-btn-primary"
                    onClick={() => openTrailer({ id: hero.id, title: hero.title })}
                  >
                    <IconPlay size={16} />
                    {t.hero.watchTrailer}
                  </button>

                  <Link to={`/movie/${hero.id}`} className="cv-btn cv-btn-glass">
                    <IconInfo size={16} />
                    {t.hero.moreInfo}
                  </Link>

                  <button
                    type="button"
                    className="cv-btn cv-btn-ghost"
                    onClick={() => toggleFavorite(hero)}
                  >
                    <IconHeart size={16} filled={heroSaved} />
                    {heroSaved ? t.hero.inWatchlist : t.hero.addWatchlist}
                  </button>
                </div>
              </div>
            </div>

            {heroPool.length > 1 && (
              <div className="cv-hero-dots" role="tablist" aria-label="Featured films">
                {heroPool.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeHeroIdx}
                    aria-label={`Show ${item.title}`}
                    className={`cv-hero-dot ${idx === safeHeroIdx ? 'is-active' : ''}`}
                    onClick={() => setHeroIdx(idx)}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="cv-container" style={{ width: '100%' }}>
            <div className="cv-hero-content">
              {loading ? (
                <>
                  <div className="cv-skeleton" style={{ width: 170, height: 28, marginBottom: 18 }} />
                  <div className="cv-skeleton" style={{ width: '82%', height: 56, marginBottom: 16 }} />
                  <div className="cv-skeleton" style={{ width: '64%', height: 64, marginBottom: 24 }} />
                  <div style={{ display: 'flex', gap: 12 }}>
                    <div className="cv-skeleton" style={{ width: 155, height: 46 }} />
                    <div className="cv-skeleton" style={{ width: 145, height: 46 }} />
                  </div>
                </>
              ) : (
                <div className="cv-empty-card" style={{ textAlign: 'left', padding: 32 }}>
                  <h2 style={{ margin: '0 0 8px' }}>{t.common.errorTitle}</h2>
                  <p style={{ margin: '0 0 18px', color: 'var(--text-secondary)' }}>
                    {t.common.errorHint}
                  </p>
                  <button type="button" className="cv-btn cv-btn-primary" onClick={handleRetry}>
                    {t.common.retry}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {error && (
        <div className="cv-container" style={{ marginTop: 24 }}>
          <div className="cv-error-banner" role="alert">
            <div>
              <strong style={{ display: 'block', color: '#ffffff' }}>{error}</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {t.common.errorHint}
              </span>
            </div>
            <button type="button" className="cv-btn cv-btn-primary cv-btn-sm" onClick={handleRetry}>
              {t.common.retry}
            </button>
          </div>
        </div>
      )}

      {/* Interactive Mood Curator */}
      <MoodPicker />

      {/* Cinema Catalog Sliders */}
      <MovieSlider
        title={t.home.trending}
        movies={feeds.trending}
        loading={loading}
        viewAllTo="/movies?sort=popularity.desc"
        viewAllLabel={t.home.exploreAll}
      />

      <MovieSlider
        title={t.home.nowPlaying}
        movies={feeds.nowPlaying}
        loading={loading}
        viewAllTo="/movies?sort=primary_release_date.desc"
        viewAllLabel={t.home.exploreAll}
      />

      <MovieSlider
        title={t.home.topRated}
        movies={feeds.topRated}
        loading={loading}
        viewAllTo="/movies?sort=vote_average.desc"
        viewAllLabel={t.home.exploreAll}
      />

      <MovieSlider
        title={t.home.upcoming}
        movies={feeds.upcoming}
        loading={loading}
        viewAllTo="/movies?sort=revenue.desc"
        viewAllLabel={t.home.exploreAll}
      />
    </div>
  )
}
