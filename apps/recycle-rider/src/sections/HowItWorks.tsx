import { Icon, type IconName } from '../components/Icon'

const STEPS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'rider',
    title: 'Collect',
    text: 'Book a pickup. A rider comes to your doorstep, weighs your recyclables and pays you on the spot.',
  },
  {
    icon: 'recycle',
    title: 'Recycle',
    text: 'We sort everything at our hub and send each material to the recycler that can use it.',
  },
  {
    icon: 'sprout',
    title: 'Renew',
    text: 'Old paper becomes new paper. Plastic and metal go back into use as raw material.',
  },
]

export function HowItWorks() {
  return (
    <section id="how" className="container section how" aria-labelledby="how-title">
      <h2 id="how-title" className="section-title reveal">
        How it works
      </h2>
      <p className="section-lead reveal d1">Three steps from your home to a new life.</p>
      <ol className="steps">
        {STEPS.map((step, i) => (
          <li key={step.title} className={`step reveal d${i + 1}`}>
            <div className="step-ring">
              <Icon name={step.icon} size={44} color="#0E5B3A" />
            </div>
            <p className="step-label">Step {i + 1}</p>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
