import { useApp } from '../context/AppContext'
import { getText } from '../data/i18n'
import { IconCheck, IconSparkles } from '../components/Icons'

const PLANS = [
  {
    id: 'Explorer',
    nameEn: 'Explorer',
    nameKh: 'Explorer',
    price: null,
    featured: false,
    perksEn: [
      'Unlimited TMDB catalog discovery',
      'Instant YouTube trailer theater modal',
      'Local Watchlist & Watched tracker',
      'Bilingual EN / ខ្មែរ interface',
    ],
    perksKh: [
      'រុករកបណ្ណាល័យភាពយន្ត TMDB គ្មានដែនកំណត់',
      'មើល YouTube Trailer ក្នុង Theater Modal ភ្លាមៗ',
      'បញ្ជីទុកមើល & ប្រវត្តិមើលរួច ដោយមិនបាច់ Login',
      'គាំទ្រភាសាអង់គ្លេស និងខ្មែរ (EN / ខ្មែរ)',
    ],
  },
  {
    id: 'Cinephile Pro',
    nameEn: 'Cinephile Pro',
    nameKh: 'Cinephile Pro',
    price: '$7.99',
    featured: true,
    perksEn: [
      'Everything in Explorer tier',
      'Priority Mood Curator recommendations',
      'Multi-filter studio discovery presets',
      'Verified Cinephile Pro profile badge',
    ],
    perksKh: [
      'រួមបញ្ចូលមុខងារទាំងអស់របស់ Explorer',
      'ការណែនាំភាពយន្តតាមអារម្មណ៍កម្រិតខ្ពស់',
      'តម្រងស្វែងរកតាមប្រភេទ ឆ្នាំ និងពិន្ទុព្រមគ្នា',
      'ផ្លាកសញ្ញាសមាជិក Cinephile Pro',
    ],
  },
  {
    id: 'Director IMAX',
    nameEn: 'Director IMAX',
    nameKh: 'Director IMAX',
    price: '$14.99',
    featured: false,
    perksEn: [
      'Everything in Cinephile Pro tier',
      'Full production specs & box-office telemetry',
      'Early preview of curated festival collections',
      'Director IMAX Collector badge',
    ],
    perksKh: [
      'រួមបញ្ចូលមុខងារទាំងអស់របស់ Cinephile Pro',
      'ព័ត៌មានផលិតកម្ម ថវិកា និងចំណូល Box Office លម្អិត',
      'ទស្សនាបញ្ជីភាពយន្តមហោស្រពមុនគេ',
      'ផ្លាកសញ្ញាសមាជិក Director IMAX Collector',
    ],
  },
]

export default function Subscription() {
  const { lang, subscription, subscribe } = useApp()
  const t = getText(lang)

  return (
    <div className="cv-page-shell">
      <div className="cv-container">
        <span className="cv-page-eyebrow">{t.plans.eyebrow}</span>
        <h1 className="cv-page-title">{t.plans.title}</h1>
        <p className="cv-page-sub">{t.plans.subtitle}</p>

        <div className="cv-plans-grid">
          {PLANS.map((plan) => {
            const isActive = subscription === plan.id || (!subscription && plan.id === 'Explorer')
            const perks = lang === 'kh' ? plan.perksKh : plan.perksEn

            return (
              <div
                key={plan.id}
                className={`cv-plan-card ${plan.featured ? 'is-featured' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.3rem' }}>
                    {lang === 'kh' ? plan.nameKh : plan.nameEn}
                  </h2>
                  {plan.featured && (
                    <span className="cv-rating-pill">
                      <IconSparkles size={12} /> {t.plans.popularBadge}
                    </span>
                  )}
                </div>

                <div className="cv-plan-price">
                  {plan.price ? (
                    <>
                      {plan.price}
                      <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-muted)', marginLeft: 4 }}>
                        {t.plans.monthly}
                      </span>
                    </>
                  ) : (
                    t.plans.freePrice
                  )}
                </div>

                <ul className="cv-plan-list">
                  {perks.map((perk) => (
                    <li key={perk}>
                      <span style={{ color: 'var(--accent-cyan)', display: 'inline-flex' }}>
                        <IconCheck size={15} />
                      </span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className={`cv-btn ${isActive ? 'cv-btn-glass' : plan.featured ? 'cv-btn-primary' : 'cv-btn-ghost'}`}
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => subscribe(plan.id)}
                  disabled={isActive}
                >
                  {isActive ? t.plans.current : t.plans.choose}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
