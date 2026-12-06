<div align="center">

<br />

# Cineverse `v2.0`

### Cinema Discovery OS · Apple TV+ × Netflix × Letterboxd

*Full-bleed cinema hero, instant YouTube Theater Trailer modal, Raycast-style `Ctrl+K` live TMDB search, interactive Mood Curator, multi-filter discovery, zero-login Watchlist & Watched history, and full English / ខ្មែរ bilingual UX.*

<br />

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-Open_Cineverse-f43f5e?style=for-the-badge&logo=githubpages&logoColor=white)](https://dyvuthy1234l-code.github.io/ReaectJsMv/)
[![React 19](https://img.shields.io/badge/React-19.2-0f172a?style=for-the-badge&logo=react&logoColor=38bdf8)](https://react.dev/)
[![Vite 8](https://img.shields.io/badge/Vite-8.0-0f172a?style=for-the-badge&logo=vite&logoColor=a78bfa)](https://vite.dev/)
[![TMDB API](https://img.shields.io/badge/TMDB-Live_v3_API-0f172a?style=for-the-badge&logo=themoviedatabase&logoColor=01b4e4)](https://www.themoviedb.org/)
[![Bilingual](https://img.shields.io/badge/Languages-EN_%7C_%E1%9E%81%E1%9F%92%E1%9E%98%E1%9F%82%E1%9E%9A-10b981?style=for-the-badge)](./src/data/i18n.js)

<br />

<img src="./docs/screenshots/hero.png" alt="Cineverse v2.0 — Full-Bleed Cinema Hero Showcase" width="100%" />

</div>

---

## Why Cineverse?

Most student movie apps stop at a static card grid behind a fake login screen. **Cineverse `v2.0`** is engineered like a modern streaming discovery OS:

- **Zero Login Friction** — Save films to your **Watchlist** and track your **Watched History** immediately via local-first `localStorage` persistence (optional profile & Cinema Pass sync included).
- **Theater-Grade Discovery** — Launch official YouTube trailers directly from the Hero, Mood Curator, Movie Cards, or Detail page inside an Escape-closable theater modal.
- **Raycast-Speed Navigation** — Hit `Ctrl+K` from anywhere to live-search TMDB with debounced queries, keyboard arrow navigation, and trending suggestions.
- **Resilient Data Layer** — 5-minute in-memory TTL response caching, `AbortController` request cancellation on fast filter/route changes, and inline SVG poster/avatar fallbacks so broken images never ruin the screen.
- **Built for English & Khmer (`EN | ខ្មែរ`)** — Complete 1:1 localized UI powered by `Space Grotesk`, `Inter`, `JetBrains Mono`, and `Kantumruy Pro` typography.

---

## Visual Tour

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>Interactive Mood Cinema Curator</h4>
      <p>Pick one of 6 curated moods (<em>Adrenaline Action</em>, <em>Mind-Bending Sci-Fi</em>, <em>Feel-Good Comedy</em>, <em>Late-Night Thriller</em>, <em>Acclaimed Drama</em>, <em>Animation &amp; Fantasy</em>) and hit <strong>Shuffle Pick</strong> for instant inspiration.</p>
      <img src="./docs/screenshots/mood-curator.png" alt="Interactive Mood Cinema Curator" width="100%" />
    </td>
    <td width="50%" valign="top">
      <h4>Multi-Filter Discover Studio</h4>
      <p>Combine <strong>Genre + Release Era + Minimum Rating + Sort Order</strong> in real time via TMDB <code>discover/movie</code> with URL-synced state and sliding pagination up to 50 pages.</p>
      <img src="./docs/screenshots/discover.png" alt="Multi-Filter Cinema Explorer" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>Cinema Detail, Cast &amp; Box-Office Specs</h4>
      <p>Full-bleed blurred backdrop, instant YouTube trailer launch, Watchlist &amp; Watched sync, Share link toast, Top Cast portrait grid, Production Specs, Community Reviews, and Similar Films.</p>
      <img src="./docs/screenshots/detail-cast.png" alt="Movie Detail Cast and Production Specs" width="100%" />
    </td>
    <td width="50%" valign="top">
      <h4>Zero-Login Watchlist &amp; Khmer (<code>EN | ខ្មែរ</code>)</h4>
      <p>Switch effortlessly between English and Khmer across navigation, filters, detail tabs, and your personal Watchlist / Watched library with crisp <code>Kantumruy Pro</code> rendering.</p>
      <img src="./docs/screenshots/watchlist-kh.png" alt="Bilingual Khmer Watchlist and History" width="100%" />
    </td>
  </tr>
</table>

---

## Core Engineering Features

| Module | What It Does |
| :--- | :--- |
| **Full-Bleed Hero Showcase** | Auto-rotating trending spotlight with hover-pause, accessible slide dots, TMDB rating pill, genre chips, instant Trailer launch, Details link, and Watchlist toggle. |
| **Theater Trailer Modal** | Global modal (`TrailerModal.jsx`) with smart `pickBestTrailer()` ranking (Official YouTube Trailer → Trailer → Teaser → fallback YouTube search link) and `Esc` close. |
| **Command Search (`Ctrl+K`)** | Global `SearchPalette.jsx` overlay with 240ms debounced TMDB search, `AbortController` cleanup, trending suggestions, and `↑ ↓ Enter Esc` navigation. |
| **Multi-Filter Discover** | Combines Genre, Release Year (including Classic `≤ 1989`), Minimum Rating (`6.0+` to `8.0+`), and Sort (`Popularity`, `Top Rated`, `Newest`, `Box Office`) synced to URL params. |
| **Cached TMDB API Layer** | `src/services/api.js` wraps Axios with a 5-minute TTL response cache, signal forwarding, safe `$M/$B` currency and `Xh Ym` runtime formatters, and zero-network SVG fallbacks. |
| **Responsive Mobile Drawer** | Adaptive `390px`-verified glass navbar with compact mobile search icon, `EN | ខ្មែរ` pill, auto-closing mobile navigation drawer, and `0px` horizontal overflow. |

---

## System Architecture

```mermaid
flowchart LR
  UI["Pages & Cinema UI\nHome · Discover · Detail · Watchlist · Genres · Search"] --> CTX["AppContext\nWatchlist · Watched · Lang (EN/KH) · Global Modals · Toast"]
  UI --> OVER["Global Overlays\nTrailerModal · Ctrl+K SearchPalette · ScrollToTop"]
  UI --> API["TMDB Client (src/services/api.js)\n5-min TTL Cache · AbortSignal · SVG Fallbacks"]
  CTX --> LS["localStorage\nZero-Login Persistence"]
  API --> TMDB["TMDB v3 REST API\nTrending · Discover · Search · Credits · Videos"]
```

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `⌘ + K` | Open global instant movie search palette |
| `↑` / `↓` | Navigate live TMDB results |
| `Enter` | Open selected movie detail page |
| `Esc` | Close Theater Trailer Modal or Search Palette |

---

## Local Development

```bash
# 1. Clone repository
git clone https://github.com/dyvuthy1234l-code/ReaectJsMv.git
cd ReaectJsMv

# 2. Install dependencies
npm install

# 3. Start Vite dev server
npm run dev

# 4. Lint & build for production
npm run lint
npm run build
```

> **Optional environment variable:** Set `VITE_TMDB_API_KEY` in `.env.local` if you prefer supplying your own TMDB v3 API key.

---

## Project Structure

```text
src/
├── components/
│   ├── Footer.jsx           # Cinema footer
│   ├── Icons.jsx            # Zero-dependency SVG icon primitives
│   ├── MoodPicker.jsx       # Interactive 6-mood Cinema Curator with Shuffle Pick
│   ├── MovieCard.jsx        # Poster card with rating badge, quick trailer & watched
│   ├── MovieSlider.jsx      # Scroll-snap horizontal cinema rail
│   ├── Navbar.jsx           # Glass floating header, EN/ខ្មែរ switcher & mobile drawer
│   ├── SearchPalette.jsx    # Global Ctrl+K live TMDB command palette
│   └── TrailerModal.jsx     # Theater YouTube trailer overlay
├── context/
│   └── AppContext.jsx       # Local-first Watchlist, Watched, i18n, modals & toasts
├── data/
│   └── i18n.js              # 1:1 EN / KH dictionary & Mood Presets
├── pages/
│   ├── Home.jsx             # Hero showcase + Mood Curator + 4 catalog sliders
│   ├── Movies.jsx           # Multi-filter Discover explorer with sliding pagination
│   ├── MovieDetail.jsx      # Backdrop hero, Cast, Production Specs, Reviews & Similar
│   ├── Favorites.jsx        # Zero-login Watchlist & Watched History hub
│   ├── Genres.jsx           # Paginated genre explorer
│   ├── Search.jsx           # Debounced URL-synced live search page
│   ├── Login.jsx            # Optional local profile personalization
│   └── Subscription.jsx     # Local demo Cinema Pass tiers
├── services/
│   └── api.js               # Cached TMDB client, AbortSignal, formatters & SVG fallbacks
├── App.jsx                  # HashRouter, lazy routes, ScrollToTop & global overlays
└── index.css                # Cinema OS dark design system & responsive layout
```

---

<div align="center">
  Built with craft by <b>DY VUTHY</b> · Computer Science (Year 3, RUPP) · Cinema data via TMDB API
</div>
