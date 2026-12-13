import { Icon } from '../components/Icon'
import { Logo } from '../components/Logo'

type StepState = 'done' | 'current' | 'next'

const JOURNEY: { title: string; detail: string; state: StepState }[] = [
  { title: 'Picked up from your doorstep', detail: 'A rider weighs it at your door', state: 'done' },
  { title: "Paid at today's rate", detail: 'You get money for it by weight', state: 'done' },
  { title: 'Sorting at our hub', detail: 'Grouped with other paper', state: 'current' },
  { title: 'Off to a paper mill', detail: 'Where it becomes new paper', state: 'next' },
]

const STATE_LABEL: Record<StepState, string> = { done: 'Done', current: 'In progress', next: 'Coming up' }

function JourneyCard() {
  return (
    <aside className="journey reveal d3" aria-labelledby="journey-title">
      <p className="journey-kicker">Example pickup</p>
      <h2 id="journey-title" className="journey-title">
        The journey of a newspaper bundle
      </h2>
      <ol>
        {JOURNEY.map((step, i) => (
          <li key={step.title} className={`journey-step ${step.state}`}>
            <div className="journey-rail" aria-hidden="true">
              <span className="journey-dot">
                {step.state === 'done' && <Icon name="check" size={16} color="#fff" strokeWidth={2.4} />}
              </span>
              {i < JOURNEY.length - 1 && <span className="journey-line" />}
            </div>
            <div className="journey-text">
              <strong>
                <span className="visually-hidden">{STATE_LABEL[step.state]}: </span>
                {step.title}
                {step.state === 'current' && (
                  <span className="chip" aria-hidden="true">
                    Now
                  </span>
                )}
              </strong>
              <span>{step.detail}</span>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  )
}

function Hills() {
  return (
    <div className="hills" aria-hidden="true">
      <svg viewBox="0 0 1440 150" preserveAspectRatio="none">
        <path d="M0 62 C280 14 560 52 860 38 C1100 28 1300 22 1440 36 V150 H0Z" fill="#8DD14F" />
        <path d="M0 96 C360 46 760 112 1440 70 V150 H0Z" fill="#3FA535" />
        <path d="M0 122 C420 96 840 138 1440 108 V150 H0Z" fill="#FAFBF7" />
      </svg>
      <Logo />
    </div>
  )
}

export function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="container hero-inner">
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title reveal">
            Every waste has a new journey.
          </h1>
          <p className="hero-lead reveal d1">
            RecycleRider picks up paper, plastic, metal and e-waste from homes in Dhaka and takes it to recyclers, so
            it becomes something new instead of landfill.
          </p>
          <div className="hero-actions reveal d2">
            <a href="#waitlist" className="btn btn-primary">
              Join the waitlist
            </a>
            <a href="#how" className="btn btn-outline">
              See how it works
            </a>
          </div>
          <p className="hero-note reveal d2">Launching first across Dhaka.</p>
        </div>
        <JourneyCard />
      </div>
      <Hills />
    </section>
  )
}
