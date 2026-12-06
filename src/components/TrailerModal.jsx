import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import { getMovieVideos, pickBestTrailer } from '../services/api'
import { IconClose } from './Icons'

function TrailerModalDialog({ trailerTarget, closeTrailer }) {
  const [resolved, setResolved] = useState(
    trailerTarget.key ? { done: true, key: trailerTarget.key } : { done: false, key: null },
  )

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') closeTrailer()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeTrailer])

  useEffect(() => {
    if (trailerTarget.key) return undefined
    const controller = new AbortController()

    getMovieVideos(trailerTarget.id, { signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return
        const best = pickBestTrailer(res?.results || [])
        setResolved({ done: true, key: best?.key || null })
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setResolved({ done: true, key: null })
        }
      })

    return () => controller.abort()
  }, [trailerTarget])

  const loading = !resolved.done
  const videoKey = resolved.key

  return (
    <div
      className="cv-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${trailerTarget.title} Trailer`}
      onClick={closeTrailer}
    >
      <div className="cv-trailer-box" onClick={(e) => e.stopPropagation()}>
        <div className="cv-trailer-header">
          <div>
            <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', letterSpacing: '0.1em' }}>
              OFFICIAL THEATER TRAILER
            </div>
            <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: 2 }}>
              {trailerTarget.title}
            </div>
          </div>
          <button
            type="button"
            onClick={closeTrailer}
            className="cv-icon-btn"
            aria-label="Close trailer modal"
          >
            <IconClose size={17} />
          </button>
        </div>

        <div className="cv-trailer-stage">
          {loading ? (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Loading trailer stream…
            </div>
          ) : videoKey ? (
            <iframe
              src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&rel=0`}
              title={`${trailerTarget.title} Official Trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center' }}>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                No official YouTube embed found on TMDB for this title.
              </p>
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${trailerTarget.title} official trailer`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="cv-btn cv-btn-primary cv-btn-sm"
              >
                Search Trailer on YouTube →
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function TrailerModal() {
  const { trailerTarget, closeTrailer } = useApp()
  if (!trailerTarget) return null
  return (
    <TrailerModalDialog
      key={`${trailerTarget.id}-${trailerTarget.key || ''}`}
      trailerTarget={trailerTarget}
      closeTrailer={closeTrailer}
    />
  )
}
