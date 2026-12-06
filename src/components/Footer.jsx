import { Link } from 'react-router-dom'
import { IconFilm } from './Icons'

export default function Footer() {
  return (
    <footer className="cv-footer">
      <div className="cv-container cv-footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/" className="cv-brand" style={{ fontSize: '1rem' }}>
            <span className="cv-brand-mark" style={{ width: 28, height: 28 }}>
              <IconFilm size={14} />
            </span>
            <span>
              CINE<span className="cv-brand-accent">VERSE</span>
            </span>
          </Link>
          <span>© 2026 DY VUTHY · Live Cinema Data via TMDB API</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <Link to="/movies">Discover</Link>
          <Link to="/genres">Genres</Link>
          <Link to="/favorites">Watchlist</Link>
          <Link to="/subscription">Cinema Pass</Link>
        </div>
      </div>
    </footer>
  )
}
