import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getText, MOOD_PRESETS } from '../data/i18n'
import { discoverMovies, IMG } from '../services/api'
import { IconHeart, IconInfo, IconPlay, IconShuffle, IconSparkles, IconStar } from './Icons'

export default function MoodPicker() {
  const { lang, openTrailer, toggleFavorite, isFavorite } = useApp()
  const [selectedMood, setSelectedMood] = useState(MOOD_PRESETS[0])
  const [moodData, setMoodData] = useState({ moodId: null, pool: [] })
  const [pickIdx, setPickIdx] = useState(0)
  const t = getText(lang).home
  const tHero = getText(lang).hero

  useEffect(() => {
    const controller = new AbortController()
    discoverMovies(
      {
        with_genres: selectedMood.genreId,
        'vote_average.gte': selectedMood.minRating,
        'vote_count.gte': 350,
        sort_by: 'popularity.desc',
      },
      { signal: controller.signal },
    )
      .then((res) => {
        if (controller.signal.aborted) return
        setMoodData({
          moodId: selectedMood.id,
          pool: (res?.results || []).filter((m) => m.poster_path),
        })
        setPickIdx(0)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setMoodData({ moodId: selectedMood.id, pool: [] })
        }
      })

    return () => controller.abort()
  }, [selectedMood])

  const loading = moodData.moodId !== selectedMood.id
  const pool = loading ? [] : moodData.pool
  const movie = pool[pickIdx % (pool.length || 1)] || null
  const saved = movie ? isFavorite(movie.id) : false

  return (
    <section className="cv-section">
      <div className="cv-container">
        <div className="cv-mood-panel">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div className="cv-page-eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <IconSparkles size={13} />
                <span>{t.moodEyebrow}</span>
              </div>
              <h2 style={{ margin: '6px 0 4px', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
                {t.moodTitle}
              </h2>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                {t.moodSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setPickIdx((i) => (pool.length ? (i + 1) % pool.length : 0))}
              className="cv-btn cv-btn-ghost cv-btn-sm"
              disabled={pool.length < 2}
            >
              <IconShuffle size={14} />
              <span>{t.shuffle}</span>
            </button>
          </div>

          <div className="cv-mood-pills">
            {MOOD_PRESETS.map((mood) => {
              const active = mood.id === selectedMood.id
              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => setSelectedMood(mood)}
                  className={`cv-mood-pill ${active ? 'is-active' : ''}`}
                  style={
                    active
                      ? {
                          borderColor: `${mood.accent}99`,
                          background: `${mood.accent}24`,
                          boxShadow: `0 8px 24px -10px ${mood.accent}`,
                        }
                      : undefined
                  }
                >
                  <span>{mood.emoji}</span>
                  <span>{lang === 'kh' ? mood.labelKh : mood.labelEn}</span>
                </button>
              )
            })}
          </div>

          <div className="cv-mood-spotlight">
            {loading || !movie ? (
              <>
                <div className="cv-mood-poster cv-skeleton" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="cv-skeleton" style={{ height: 26, width: '58%', borderRadius: 8 }} />
                  <div className="cv-skeleton" style={{ height: 52, width: '90%', borderRadius: 8 }} />
                  <div className="cv-skeleton" style={{ height: 38, width: '44%', borderRadius: 999 }} />
                </div>
              </>
            ) : (
              <>
                <Link to={`/movie/${movie.id}`}>
                  <img
                    src={IMG.poster(movie.poster_path, 'w342')}
                    alt={movie.title}
                    className="cv-mood-poster"
                    onError={(e) => {
                      e.currentTarget.src = IMG.fallbackPoster
                    }}
                  />
                </Link>
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span className="cv-rating-pill">
                      <IconStar size={12} />
                      {Number(movie.vote_average).toFixed(1)}
                    </span>
                    <span className="cv-meta-chip">{movie.release_date?.slice(0, 4) || 'TBA'}</span>
                    <span className="cv-meta-chip" style={{ color: selectedMood.accent, borderColor: `${selectedMood.accent}44` }}>
                      {selectedMood.emoji} {lang === 'kh' ? selectedMood.labelKh : selectedMood.labelEn}
                    </span>
                  </div>

                  <h3 style={{ margin: '0 0 8px', fontFamily: 'var(--font-display)', fontSize: '1.45rem' }}>
                    {movie.title}
                  </h3>
                  <p style={{ margin: '0 0 18px', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: 680 }}>
                    {movie.overview || 'Explore full cast, reviews, and trailer on the cinema detail view.'}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <button
                      type="button"
                      className="cv-btn cv-btn-primary cv-btn-sm"
                      onClick={() => openTrailer({ id: movie.id, title: movie.title })}
                    >
                      <IconPlay size={13} />
                      <span>{tHero.watchTrailer}</span>
                    </button>
                    <Link to={`/movie/${movie.id}`} className="cv-btn cv-btn-glass cv-btn-sm">
                      <IconInfo size={14} />
                      <span>{tHero.moreInfo}</span>
                    </Link>
                    <button
                      type="button"
                      className="cv-btn cv-btn-ghost cv-btn-sm"
                      onClick={() => toggleFavorite(movie)}
                    >
                      <IconHeart size={14} filled={saved} />
                      <span>{saved ? tHero.inWatchlist : tHero.addWatchlist}</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
