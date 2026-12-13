import { useReveal } from './hooks/useReveal'
import { readConfig, type SiteConfig } from './lib/config'
import { BhangariMama } from './sections/BhangariMama'
import { Collect } from './sections/Collect'
import { Footer } from './sections/Footer'
import { Header } from './sections/Header'
import { Hero } from './sections/Hero'
import { HowItWorks } from './sections/HowItWorks'
import { Mission } from './sections/Mission'
import { Partners } from './sections/Partners'
import { Waitlist } from './sections/Waitlist'

/** The RecycleRider landing page: one scrolling page. */
export function App({ config = readConfig(), fetcher }: { config?: SiteConfig; fetcher?: typeof fetch }) {
  useReveal()
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <HowItWorks />
        <Collect />
        <BhangariMama />
        <Partners />
        <Mission />
        <Waitlist url={config.waitlistUrl} fetcher={fetcher} />
      </main>
      <Footer config={config} />
    </>
  )
}
