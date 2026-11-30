import { Icon } from '../components/Icon'
import { SectionHeading } from '../components/SectionHeading'
import type { RateBoardState } from '../hooks/useRateBoard'
import { useT } from '../lib/i18n'

/**
 * What we buy: every item on sale, from the same `GET /categories` call as the rate board, so items an admin adds
 * or removes show here too. Items priced on inspection get the green tile.
 */
export function Items({ rates, onRetry }: { rates: RateBoardState; onRetry: () => void }) {
  const { t, lang } = useT()
  return (
    <section id="items" className="section" aria-labelledby="items-title">
      <div className="container">
        <SectionHeading id="items-title" kicker={t('itemsKicker')} title={t('itemsTitle')} lead={t('itemsLead')} />
        {/* The fade-in sits on this wrapper: it exists on first render, while the cards arrive with the API. */}
        <div className="reveal d1" aria-busy={rates.status === 'loading'}>
          {rates.status === 'loading' ? (
            <p className="items-state" role="status">
              <span className="spinner" aria-hidden="true" />
              {t('itemsLoading')}
            </p>
          ) : rates.status === 'error' ? (
            <div className="items-state" role="alert">
              <p>{t('itemsError')}</p>
              <button type="button" className="btn dark" onClick={onRetry}>
                <Icon name="arrowRight" size={20} />
                {t('ratesRetry')}
              </button>
            </div>
          ) : (
            <ul className="item-grid">
              {rates.board.rows.map((item) => {
                const hint = lang === 'bn' ? item.hintBn : item.hintEn
                return (
                  <li key={item.code} className={`item-card${item.onInspection ? ' inspect' : ''}`}>
                    <span className="item-icon">
                      <Icon name={item.icon} size={28} />
                    </span>
                    <h3>{lang === 'bn' ? item.nameBn : item.nameEn}</h3>
                    {hint ? <p>{hint}</p> : null}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        <p className="note reveal">
          <Icon name="scale" size={20} />
          {t('itemsMinimum')}
        </p>
      </div>
    </section>
  )
}
