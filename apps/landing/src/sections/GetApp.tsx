import { Icon } from '../components/Icon'
import { QrCode } from '../components/QrCode'
import { SectionHeading } from '../components/SectionHeading'
import { APP_LINK, type AppLink } from '../lib/app-link'
import { useT } from '../lib/i18n'

/**
 * Get the app: a Google Play button and a QR code to scan from a computer screen. One app serves households and
 * collectors. Until VITE_PLAY_STORE_URL is set (src/lib/app-link.ts) both are marked as a demo and the button
 * does not leave the page.
 */
export function GetApp({ link = APP_LINK }: { link?: AppLink }) {
  const { t } = useT()
  return (
    <section id="app" className="section tinted" aria-labelledby="app-title">
      <div className="container">
        <div className="app-panel reveal">
          <div className="app-copy">
            <SectionHeading id="app-title" kicker={t('appKicker')} title={t('appTitle')} lead={t('appLead')} />
            <ul className="app-points">
              <li>
                <Icon name="check" size={20} />
                {t('appPointFree')}
              </li>
              <li>
                <Icon name="check" size={20} />
                {t('appPointRoles')}
              </li>
              <li>
                <Icon name="check" size={20} />
                {t('appPointAndroid')}
              </li>
            </ul>
            <div className="app-actions">
              {link.demo ? (
                <button type="button" className="play-btn" aria-disabled="true" aria-describedby="app-demo-note">
                  <Icon name="play" size={26} />
                  <span>
                    <small>{t('appPlaySmall')}</small>
                    Google Play
                  </span>
                </button>
              ) : (
                <a className="play-btn" href={link.url} target="_blank" rel="noopener noreferrer">
                  <Icon name="play" size={26} />
                  <span>
                    <small>{t('appPlaySmall')}</small>
                    Google Play
                  </span>
                </a>
              )}
              {link.demo ? <span className="demo-tag">{t('appDemoTag')}</span> : null}
            </div>
            {link.demo ? (
              <p id="app-demo-note" className="app-demo-note">
                <Icon name="calendar" size={18} />
                {t('appDemoNote')}
              </p>
            ) : null}
          </div>

          <figure className={`qr-card${link.demo ? ' demo' : ''}`}>
            <div className="qr-frame">
              <QrCode value={link.url} label={link.demo ? t('appQrDemoLabel') : t('appQrLabel')} />
              {link.demo ? (
                <span className="qr-demo-badge" aria-hidden="true">
                  {t('appDemoTag')}
                </span>
              ) : null}
            </div>
            <figcaption>
              <Icon name="phone" size={18} />
              {t('appQrCaption')}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
