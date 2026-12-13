import { Icon, type IconName } from '../components/Icon'

const MATERIALS: { icon: IconName; title: string; text: string; more?: boolean }[] = [
  { icon: 'paper', title: 'Paper', text: 'Newspapers, books, notebooks, cartons, office paper' },
  { icon: 'plastic', title: 'Plastic', text: 'Bottles, jars, containers, hard plastic' },
  { icon: 'metal', title: 'Metal', text: 'Iron, aluminium, tin cans, old utensils' },
  { icon: 'ewaste', title: 'E-waste', text: 'Old phones, chargers, cables, small appliances' },
  { icon: 'more', title: 'And more', text: 'Not sure? Ask us before your pickup.', more: true },
]

export function Collect() {
  return (
    <section id="collect" className="collect" aria-labelledby="collect-title">
      <div className="container section">
        <h2 id="collect-title" className="section-title reveal">
          What we collect
        </h2>
        <p className="section-lead reveal d1">If it's sitting in a corner of your home, we probably take it.</p>
        <ul className="materials">
          {MATERIALS.map((m, i) => (
            <li key={m.title} className={`material${m.more ? ' more' : ''} reveal d${i}`}>
              <Icon name={m.icon} color="#2D7A2B" />
              <h3>{m.title}</h3>
              <p>{m.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
