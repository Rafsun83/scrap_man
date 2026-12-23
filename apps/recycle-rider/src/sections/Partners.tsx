const PARTNERS = [
  {
    key: 'households',
    title: 'Households',
    text: 'Clear out old paper, plastic and metal without leaving home, and get paid fairly by weight.',
    link: { href: '#waitlist', label: 'Join the waitlist' },
  },
  {
    key: 'collectors',
    title: 'Collectors',
    text: 'Join as a rider. Get pickup requests from homes near you instead of walking the streets calling out.',
    link: { href: '#waitlist', label: 'Become a collector' },
  },
  {
    key: 'recyclers',
    title: 'Recyclers and paper mills',
    text: 'Get a steady supply of sorted, weighed material collected straight from households.',
    link: { href: '#contact', label: 'Partner with us' },
  },
]

export function Partners() {
  return (
    <section id="partners" className="container section" aria-labelledby="partners-title">
      <h2 id="partners-title" className="section-title reveal">
        Who we work with
      </h2>
      <p className="section-lead reveal d1">Recycling works when every part of the chain gets something out of it.</p>
      <ul className="partners">
        {PARTNERS.map((p, i) => (
          <li key={p.key} className={`partner ${p.key} reveal d${i + 1}`}>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
            <a href={p.link.href}>{p.link.label}</a>
          </li>
        ))}
      </ul>
    </section>
  )
}
