import { Logo } from '../components/Logo'
import type { SiteConfig } from '../lib/config'

export function Footer({ config }: { config: SiteConfig }) {
  const socials = [
    { label: 'LinkedIn', href: config.linkedinUrl },
    { label: 'Facebook', href: config.facebookUrl },
  ].filter((s): s is { label: string; href: string } => s.href !== null)

  return (
    <footer id="contact" className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            <span>
              <Logo />
            </span>
            <span>RecycleRider</span>
          </div>
          <p>Collect. Recycle. Renew.</p>
        </div>
        <nav className="footer-col" aria-labelledby="footer-company">
          <h3 id="footer-company">Company</h3>
          <ul>
            <li><a href="#how">How it works</a></li>
            <li><a href="#paper">Paper's second life</a></li>
            <li><a href="#product">Our product</a></li>
            <li><a href="#partners">Partners</a></li>
          </ul>
        </nav>
        <div className="footer-col wide">
          <h3>Contact</h3>
          <ul>
            {config.contactEmail && (
              <li><a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a></li>
            )}
            {config.contactPhone && (
              <li><a href={`tel:${config.contactPhone.replace(/[\s-]/g, '')}`}>{config.contactPhone}</a></li>
            )}
            <li>Dhaka, Bangladesh</li>
          </ul>
        </div>
        {socials.length > 0 && (
          <div className="footer-col">
            <h3>Follow us</h3>
            <ul>
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="footer-legal">
          © {new Date().getFullYear()} RecycleRider. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
