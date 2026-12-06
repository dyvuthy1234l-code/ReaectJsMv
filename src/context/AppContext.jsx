import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react'
import { FALLBACK_GENRES, getGenres } from '../services/api'

const AppContext = createContext(null)

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const initialState = {
  favorites: readJSON('cineverse_favorites', []),
  watched: readJSON('cineverse_watched', []),
  lang: localStorage.getItem('cineverse_lang') || 'en',
  user: readJSON('cineverse_user', null),
  subscription: localStorage.getItem('cineverse_plan') || null,
  genres: FALLBACK_GENRES,
  toast: null,
  trailerTarget: null, // { id, title, key? }
  searchOpen: false,
}

function reducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_FAVORITE': {
      const exists = state.favorites.some((f) => f.id === action.payload.id)
      const favorites = exists
        ? state.favorites.filter((f) => f.id !== action.payload.id)
        : [action.payload, ...state.favorites]
      return { ...state, favorites }
    }
    case 'CLEAR_FAVORITES':
      return { ...state, favorites: [] }
    case 'TOGGLE_WATCHED': {
      const exists = state.watched.some((w) => w.id === action.payload.id)
      const watched = exists
        ? state.watched.filter((w) => w.id !== action.payload.id)
        : [{ ...action.payload, watchedAt: new Date().toISOString() }, ...state.watched]
      return { ...state, watched }
    }
    case 'CLEAR_WATCHED':
      return { ...state, watched: [] }
    case 'SET_LANG':
      return { ...state, lang: action.payload === 'kh' ? 'kh' : 'en' }
    case 'SET_USER':
      return { ...state, user: action.payload }
    case 'LOGOUT':
      return { ...state, user: null, subscription: null }
    case 'SET_SUBSCRIPTION':
      return { ...state, subscription: action.payload }
    case 'SET_GENRES':
      return { ...state, genres: action.payload?.length ? action.payload : state.genres }
    case 'SHOW_TOAST':
      return { ...state, toast: action.payload }
    case 'HIDE_TOAST':
      return { ...state, toast: null }
    case 'OPEN_TRAILER':
      return { ...state, trailerTarget: action.payload }
    case 'CLOSE_TRAILER':
      return { ...state, trailerTarget: null }
    case 'SET_SEARCH_OPEN':
      return { ...state, searchOpen: Boolean(action.payload) }
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Hydrate TMDB genre list once on boot
  useEffect(() => {
    let active = true
    getGenres()
      .then((res) => {
        if (active && res?.genres?.length) {
          dispatch({ type: 'SET_GENRES', payload: res.genres })
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('cineverse_favorites', JSON.stringify(state.favorites))
    } catch {
      // Ignore quota errors
    }
  }, [state.favorites])

  useEffect(() => {
    try {
      localStorage.setItem('cineverse_watched', JSON.stringify(state.watched))
    } catch {
      // Ignore quota errors
    }
  }, [state.watched])

  useEffect(() => {
    localStorage.setItem('cineverse_lang', state.lang)
  }, [state.lang])

  useEffect(() => {
    if (state.user) localStorage.setItem('cineverse_user', JSON.stringify(state.user))
    else localStorage.removeItem('cineverse_user')
  }, [state.user])

  useEffect(() => {
    if (state.subscription) localStorage.setItem('cineverse_plan', state.subscription)
    else localStorage.removeItem('cineverse_plan')
  }, [state.subscription])

  useEffect(() => {
    if (!state.toast) return undefined
    const timer = window.setTimeout(() => dispatch({ type: 'HIDE_TOAST' }), 2800)
    return () => window.clearTimeout(timer)
  }, [state.toast])

  // Global Ctrl+K / Cmd+K Command Search shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        dispatch({ type: 'SET_SEARCH_OPEN', payload: !state.searchOpen })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [state.searchOpen])

  const showToast = useCallback((message, type = 'info') => {
    dispatch({ type: 'SHOW_TOAST', payload: { message, type } })
  }, [])

  const toggleFavorite = useCallback(
    (movie) => {
      const exists = state.favorites.some((f) => f.id === movie.id)
      dispatch({ type: 'TOGGLE_FAVORITE', payload: movie })
      showToast(
        exists ? `Removed "${movie.title}" from Watchlist` : `Saved "${movie.title}" to Watchlist`,
        exists ? 'info' : 'success',
      )
    },
    [state.favorites, showToast],
  )

  const toggleWatched = useCallback(
    (movie) => {
      const exists = state.watched.some((w) => w.id === movie.id)
      dispatch({ type: 'TOGGLE_WATCHED', payload: movie })
      showToast(
        exists ? `Unmarked "${movie.title}" as watched` : `Marked "${movie.title}" as watched`,
        'success',
      )
    },
    [state.watched, showToast],
  )

  const isFavorite = useCallback(
    (id) => state.favorites.some((f) => f.id === id),
    [state.favorites],
  )

  const isWatched = useCallback(
    (id) => state.watched.some((w) => w.id === id),
    [state.watched],
  )

  const value = useMemo(
    () => ({
      ...state,
      toggleFavorite,
      toggleWatched,
      clearFavorites: () => dispatch({ type: 'CLEAR_FAVORITES' }),
      clearWatched: () => dispatch({ type: 'CLEAR_WATCHED' }),
      isFavorite,
      isWatched,
      setLang: (lang) => dispatch({ type: 'SET_LANG', payload: lang }),
      setGenres: (genres) => dispatch({ type: 'SET_GENRES', payload: genres }),
      openTrailer: (target) => dispatch({ type: 'OPEN_TRAILER', payload: target }),
      closeTrailer: () => dispatch({ type: 'CLOSE_TRAILER' }),
      setSearchOpen: (val) => dispatch({ type: 'SET_SEARCH_OPEN', payload: val }),
      login: (userData) => {
        dispatch({ type: 'SET_USER', payload: userData })
        showToast(`Welcome back, ${userData.name || 'Cinema Fan'}!`, 'success')
      },
      logout: () => {
        dispatch({ type: 'LOGOUT' })
        showToast('Signed out', 'info')
      },
      subscribe: (plan) => {
        dispatch({ type: 'SET_SUBSCRIPTION', payload: plan })
        showToast(`${plan.charAt(0).toUpperCase() + plan.slice(1)} Cinema Pass activated!`, 'success')
      },
      showToast,
    }),
    [state, toggleFavorite, toggleWatched, isFavorite, isWatched, showToast],
  )

  return (
    <AppContext.Provider value={value}>
      {children}
      {state.toast && (
        <div
          className={`cv-toast ${state.toast.type === 'success' ? 'is-success' : ''}`}
          role="status"
          aria-live="polite"
        >
          <span className="cv-toast-dot" />
          <span>{state.toast.message}</span>
        </div>
      )}
    </AppContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
