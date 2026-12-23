import { localDigits, type LandingStringKey } from '@bw/shared'
import { Icon, type IconName } from '../components/Icon'
import { SectionHeading } from '../components/SectionHeading'
import { VideoCard } from '../components/VideoCard'
import { VIDEOS } from '../lib/video'
import { useT } from '../lib/i18n'

const STEPS: { icon: IconName; title: LandingStringKey; text: LandingStringKey }[] = [
  { icon: 'carton', title: 'how1Title', text: 'how1Text' },
  { icon: 'calendar', title: 'how2Title', text: 'how2Text' },
  { icon: 'key', title: 'how3Title', text: 'how3Text' },
  { icon: 'cash', title: 'how4Title', text: 'how4Text' },
]

export function HowItWorks() {
  const { t, lang } = useT()
  return (
    <section id="how" className="section" aria-labelledby="how-title">
      <div className="container">
        <SectionHeading id="how-title" kicker={t('howKicker')} title={t('howTitle')} />
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className={`step reveal d${i}`}>
              <span className="step-top">
                <span className="step-icon">
                  <Icon name={s.icon} size={26} />
                </span>
                <span className="step-no" aria-hidden="true">
                  {localDigits(`0${i + 1}`, lang)}
                </span>
              </span>
              <h3>{t(s.title)}</h3>
              <p>{t(s.text)}</p>
            </li>
          ))}
        </ol>

        <div className="demo reveal">
          <VideoCard
            source={VIDEOS.how}
            title={t('videoHowTitle')}
            tone="ink"
            cover={
              <>
                <img className="cover-mascot" src="/scale.png" alt="" />
                <span className="cover-phone">
                  <span className="cover-row" />
                  <span className="cover-row short" />
                  <span className="cover-code">
                    {localDigits('4729', lang).split('').map((d, i) => (
                      <span key={i}>{d}</span>
                    ))}
                  </span>
                  <span className="cover-btn" />
                </span>
              </>
            }
          />
          <div className="demo-copy">
            <p className="demo-kicker">
              <Icon name="play" size={16} />
              {t('videoHowKicker')}
            </p>
            <h3>{t('videoHowTitle')}</h3>
            <p className="muted">{t('videoHowText')}</p>
            <ul className="demo-points">
              {(['videoHowPoint1', 'videoHowPoint2', 'videoHowPoint3'] as const).map((k) => (
                <li key={k}>
                  <Icon name="check" size={18} />
                  {t(k)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
