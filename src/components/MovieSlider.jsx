import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { IconChevronLeft, IconChevronRight } from './Icons'
import MovieCard, { MovieCardSkeleton } from './MovieCard'

export default function MovieSlider({ title, movies = [], loading = false, viewAllTo = '/movies', viewAllLabel = 'Explore All' }) {
  const trackRef = useRef(null)

  const scrollByAmount = (dir) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.max(360, el.clientWidth * 0.78), behavior: 'smooth' })
  }

  return (
    <section className="cv-section">
      <div className="cv-container">
        <div className="cv-section-header">
          <h2 className="cv-section-title">
            <span className="cv-section-bar" />
            <span>{title}</span>
          </h2>
          {viewAllTo && (
            <Link to={viewAllTo} className="cv-btn cv-btn-ghost cv-btn-sm">
              <span>{viewAllLabel}</span>
              <IconChevronRight size={14} />
            </Link>
          )}
        </div>

        <div className="cv-slider-wrap">
          <button
            type="button"
            className="cv-slider-nav prev"
            onClick={() => scrollByAmount(-1)}
            aria-label={`Scroll ${title} left`}
          >
            <IconChevronLeft size={18} />
          </button>

          <div ref={trackRef} className="cv-slider-track">
            {loading
              ? Array.from({ length: 7 }).map((_, i) => <MovieCardSkeleton key={i} />)
              : movies.map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>

          <button
            type="button"
            className="cv-slider-nav next"
            onClick={() => scrollByAmount(1)}
            aria-label={`Scroll ${title} right`}
          >
            <IconChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  )
}
