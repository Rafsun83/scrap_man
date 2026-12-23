import { useEffect, useState } from 'react'
import { Icon } from '../components/Icon'
import { Logo } from '../components/Logo'
import { useScrolled } from '../hooks/useScrolled'

const LINKS = [
  { href: '#how', label: 'How it works' },
  { href: '#collect', label: 'What we collect' },
  { href: '#paper', label: 'Paper' },
  { href: '#product', label: 'Our product' },
  { href: '#partners', label: 'Partners' },
]

/** Stays at the top while the page scrolls. On narrow screens the links fold into a menu. */
export function Header() {
  const scrolled = useScrolled()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => setOpen(false)

  return (
    <header className={scrolled || open ? 'site-header scrolled' : 'site-header'}>
      <div className="container nav">
        <a href="#top" className="brand" aria-label="RecycleRider home" onClick={close}>
          <Logo />
          <span className="brand-name">
            Recycle<span>Rider</span>
          </span>
        </a>
        <nav id="site-nav" aria-label="Main" className={open ? 'nav-links open' : 'nav-links'}>
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={close}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <a href="#waitlist" className="btn btn-primary" onClick={close}>
            Join the waitlist
          </a>
          <button
            type="button"
            className="btn btn-outline menu-btn"
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'close' : 'menu'} size={20} />
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>
    </header>
  )
}
