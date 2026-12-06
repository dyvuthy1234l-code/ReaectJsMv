// ─────────────────────────────────────────────────────────────────────────────
//  services/api.js — TMDB API Client with TTL Cache, AbortSignal & Fallbacks
// ─────────────────────────────────────────────────────────────────────────────

const BASE_URL = 'https://api.themoviedb.org/3'
const IMG_BASE = 'https://image.tmdb.org/t/p'
const TMDB_KEY = import.meta.env?.VITE_TMDB_KEY || '4f5f43495afcc67e9553f6c684a82f84'

const FALLBACK_POSTER_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#111827"/><stop offset="100%" stop-color="#090d16"/></linearGradient></defs><rect width="400" height="600" fill="url(#g)"/><rect x="28" y="28" width="344" height="544" rx="20" fill="none" stroke="#334155" stroke-dasharray="8 8"/><circle cx="200" cy="265" r="46" fill="#1e293b"/><polygon points="188,245 224,265 188,285" fill="#f43f5e"/><text x="200" y="352" fill="#94a3b8" font-family="sans-serif" font-size="18" font-weight="700" text-anchor="middle" letter-spacing="3">CINEVERSE</text></svg>`,
  )

const FALLBACK_AVATAR_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 185 240"><rect width="185" height="240" fill="#111827"/><circle cx="92" cy="86" r="34" fill="#334155"/><path d="M36 210c8-42 32-62 56-62s48 20 56 62" fill="#1e293b"/></svg>`,
  )

export const IMG = {
  poster: (path, size = 'w500') => (path ? `${IMG_BASE}/${size}${path}` : FALLBACK_POSTER_SVG),
  backdrop: (path, size = 'w1280') => (path ? `${IMG_BASE}/${size}${path}` : null),
  original: (path) => (path ? `${IMG_BASE}/original${path}` : null),
  avatar: (path) => (path ? `${IMG_BASE}/w185${path}` : FALLBACK_AVATAR_SVG),
  fallbackPoster: FALLBACK_POSTER_SVG,
  fallbackAvatar: FALLBACK_AVATAR_SVG,
}

export const FALLBACK_GENRES = [
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 18, name: 'Drama' },
  { id: 14, name: 'Fantasy' },
  { id: 27, name: 'Horror' },
  { id: 9648, name: 'Mystery' },
  { id: 10749, name: 'Romance' },
  { id: 878, name: 'Science Fiction' },
  { id: 53, name: 'Thriller' },
]

// 5-minute in-memory TTL response cache so tab/filter switching feels instantaneous
const CACHE_TTL_MS = 5 * 60 * 1000
const responseCache = new Map()

async function get(endpoint, params = {}, { signal, bypassCache = false } = {}) {
  const url = new URL(`${BASE_URL}${endpoint}`)
  url.searchParams.set('api_key', TMDB_KEY)
  url.searchParams.set('language', 'en-US')
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      url.searchParams.set(k, String(v))
    }
  })

  const cacheKey = url.toString()
  if (!bypassCache) {
    const cached = responseCache.get(cacheKey)
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return cached.data
    }
  }

  const res = await fetch(cacheKey, { signal })
  if (!res.ok) throw new Error(`TMDB API error (${res.status})`)
  const data = await res.json()
  responseCache.set(cacheKey, { ts: Date.now(), data })
  return data
}

export const getTrending = (time = 'week', opts) => get(`/trending/movie/${time}`, {}, opts)
export const getPopular = (page = 1, opts) => get('/movie/popular', { page }, opts)
export const getTopRated = (page = 1, opts) => get('/movie/top_rated', { page }, opts)
export const getNowPlaying = (page = 1, opts) => get('/movie/now_playing', { page }, opts)
export const getUpcoming = (page = 1, opts) => get('/movie/upcoming', { page }, opts)

export const getMovieDetail = (id, opts) =>
  get(`/movie/${id}`, { append_to_response: 'credits,videos,similar,reviews' }, opts)

export const getMovieVideos = (id, opts) => get(`/movie/${id}/videos`, {}, opts)
export const getSimilar = (id, opts) => get(`/movie/${id}/similar`, {}, opts)
export const searchMovies = (query, page = 1, opts) =>
  get('/search/movie', { query, page, include_adult: false }, opts)

export const getGenres = async (opts) => {
  try {
    return await get('/genre/movie/list', {}, opts)
  } catch {
    return { genres: FALLBACK_GENRES }
  }
}

export const getByGenre = (genreId, page = 1, opts) =>
  get('/discover/movie', { with_genres: genreId, sort_by: 'popularity.desc', page }, opts)

export const discoverMovies = (params = {}, opts) =>
  get(
    '/discover/movie',
    {
      include_adult: false,
      'vote_count.gte': 80,
      sort_by: 'popularity.desc',
      ...params,
    },
    opts,
  )

export function pickBestTrailer(videos = []) {
  return (
    videos.find((v) => v.type === 'Trailer' && v.site === 'YouTube' && v.official) ||
    videos.find((v) => v.type === 'Trailer' && v.site === 'YouTube') ||
    videos.find((v) => v.type === 'Teaser' && v.site === 'YouTube') ||
    videos.find((v) => v.site === 'YouTube') ||
    null
  )
}

export function formatMoney(amount) {
  if (!amount || amount <= 0) return 'N/A'
  if (amount >= 1_000_000_000) return `$${(amount / 1_000_000_000).toFixed(2)}B`
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`
  if (amount >= 1_000) return `$${Math.round(amount / 1_000)}K`
  return `$${amount.toLocaleString()}`
}

export function formatRuntime(minutes) {
  if (!minutes || minutes <= 0) return 'N/A'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}
