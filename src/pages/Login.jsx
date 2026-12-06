import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getText } from '../data/i18n'
import { IconFilm } from '../components/Icons'

export default function Login() {
  const { lang, user, login, logout } = useApp()
  const t = getText(lang)
  const navigate = useNavigate()
  const location = useLocation()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [formError, setFormError] = useState('')

  const from = location.state?.from?.pathname || '/favorites'

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanName = name.trim()
    const cleanEmail = email.trim()
    if (!cleanName || !cleanEmail.includes('@')) {
      setFormError(
        lang === 'kh'
          ? 'សូមបញ្ចូលឈ្មោះ និងអ៊ីមែលត្រឹមត្រូវ។'
          : 'Please enter a valid display name and email address.',
      )
      return
    }
    setFormError('')
    login({ name: cleanName, email: cleanEmail })
    navigate(from, { replace: true })
  }

  return (
    <div className="cv-page-shell">
      <div className="cv-container">
        <div className="cv-auth-shell">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <span className="cv-brand-mark">
              <IconFilm size={18} />
            </span>
            <span className="cv-page-eyebrow" style={{ margin: 0 }}>
              {t.login.eyebrow}
            </span>
          </div>

          <h1 style={{ margin: '0 0 10px', fontFamily: 'var(--font-display)', fontSize: '1.75rem' }}>
            {t.login.title}
          </h1>
          <p style={{ margin: '0 0 24px', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            {t.login.subtitle}
          </p>

          {user ? (
            <div>
              <div className="cv-spec-card" style={{ marginBottom: 20 }}>
                <span className="cv-spec-label">{t.login.signedInAs}</span>
                <span className="cv-spec-value">{user.name}</span>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {user.email}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link to="/favorites" className="cv-btn cv-btn-primary">
                  {t.login.goWatchlist}
                </Link>
                <button type="button" className="cv-btn cv-btn-ghost" onClick={logout}>
                  {t.nav.signOut}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="cv-field">
                <label htmlFor="cv-login-name">{t.login.nameLabel}</label>
                <input
                  id="cv-login-name"
                  type="text"
                  className="cv-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.login.namePlaceholder}
                  required
                />
              </div>

              <div className="cv-field">
                <label htmlFor="cv-login-email">{t.login.emailLabel}</label>
                <input
                  id="cv-login-email"
                  type="email"
                  className="cv-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.login.emailPlaceholder}
                  required
                />
              </div>

              {formError && (
                <p style={{ margin: '0 0 14px', color: '#fb7185', fontSize: '0.84rem' }}>
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="cv-btn cv-btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {t.login.submit}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
