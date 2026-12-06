import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { IMG } from '../services/api'
import { IconCheck, IconHeart, IconPlay, IconStar } from './Icons'

export default function MovieCard({ movie }) {
  const { toggleFavorite, isFavorite, toggleWatched, isWatched, openTrailer } = useApp()
  if (!movie) return null

  const saved = isFavorite(movie.id)
  const watched = isWatched(movie.id)
  const score = Number(movie.vote_average || 0)
  const year = movie.release_date ? movie.release_date.slice(0, 4) : 'TBA'

  return (
    <article className="cv-card">
      <div className="cv-card-poster-wrap">
        <div className="cv-card-top-badges">
          {score > 0 ? (
            <span className="cv-card-score">
              <IconStar size={11} />
              <span>{score.toFixed(1)}</span>
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              toggleFavorite(movie)
            }}
            className={`cv-card-fav-btn ${saved ? 'is-active' : ''}`}
            aria-label={saved ? `Remove ${movie.title} from watchlist` : `Save ${movie.title} to watchlist`}
          >
            <IconHeart size={14} filled={saved} />
          </button>
        </div>

        <Link to={`/movie/${movie.id}`} aria-label={`Inspect ${movie.title}`}>
          <img
            src={IMG.poster(movie.poster_path, 'w500')}
            alt={movie.title}
            loading="lazy"
            className="cv-card-poster"
            onError={(e) => {
              e.currentTarget.src = IMG.fallbackPoster
            }}
          />
        </Link>

        <div className="cv-card-hover-veil">
          <div className="cv-card-hover-actions">
            <button
              type="button"
              className="cv-card-mini-play"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                openTrailer({ id: movie.id, title: movie.title })
              }}
            >
              <IconPlay size={12} />
              <span>Trailer</span>
            </button>
            <button
              type="button"
              className={`cv-card-mini-watched ${watched ? 'is-watched' : ''}`}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                toggleWatched(movie)
              }}
              aria-label={watched ? 'Unmark watched' : 'Mark as watched'}
              title={watched ? 'Watched' : 'Mark as watched'}
            >
              <IconCheck size={14} />
            </button>
          </div>
        </div>
      </div>

      <Link to={`/movie/${movie.id}`} className="cv-card-body">
        <h3 className="cv-card-title">{movie.title}</h3>
        <div className="cv-card-sub">
          <span>{year}</span>
          {watched ? <span className="cv-watched-tag">✓ WATCHED</span> : <span>TMDB</span>}
        </div>
      </Link>
    </article>
  )
}

export function MovieCardSkeleton() {
  return (
    <div className="cv-card" aria-hidden="true">
      <div className="cv-card-poster-wrap cv-skeleton" />
      <div className="cv-card-body">
        <div className="cv-skeleton" style={{ height: 14, borderRadius: 6, width: '82%' }} />
        <div className="cv-skeleton" style={{ height: 10, borderRadius: 6, width: '40%', marginTop: 8 }} />
      </div>
    </div>
  )
}
