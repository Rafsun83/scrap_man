import { useState } from 'react'
import { Icon } from '../components/Icon'

/*
 * Our first product, before launch: the section is drawn in full but blurred, with a "coming soon" card on top.
 * The product's name is kept secret, so the blurred layer holds stand-in words only: blur hides text from the eye,
 * not from the page source, a copy-paste or a screen reader. Put the real section back here at launch.
 */

const POINTS = ['Daily rates shown right in the app', 'Works in Bangla and English', 'A rider near you takes the request']

const PREVIEW_ITEMS = ['পুরনো পত্রিকা', 'কার্টন', 'প্লাস্টিক বোতল', 'লোহা', 'অ্যালুমিনিয়াম']

/** Clues about what the product does, one per click. None of them may give away the name. */
export const HINTS = [
  'It already has a name every home in Dhaka knows.',
  'It knows today’s rate before you even ask.',
  'It speaks Bangla first, and English too.',
  'It comes to your door, so you never have to carry a thing.',
]

/** Tiles standing in for the name. Their count is fixed and says nothing about the real name. */
const TILES = 5

function MysteryName() {
  return (
    <div className="mystery" role="img" aria-label="The product name is hidden until launch">
      {Array.from({ length: TILES }, (_, i) => (
        <span key={i} className="mystery-tile" style={{ animationDelay: `${i * 0.18}s` }} aria-hidden="true">
          ?
        </span>
      ))}
    </div>
  )
}

/** Reveals one clue per click; after the last one it points to the waitlist. */
function Hints() {
  const [shown, setShown] = useState(0)
  const done = shown >= HINTS.length
  return (
    <div className="hints">
      <div aria-live="polite">
        {shown > 0 && (
          <p key={shown} className="hint">
            <span className="hint-label">
              Hint {shown} of {HINTS.length}
            </span>
            {HINTS[shown - 1]}
          </p>
        )}
        {done && <p className="hint-end">That’s all we can say for now. Join the waitlist to hear the name first.</p>}
      </div>
      {!done && (
        <button type="button" className="hint-btn" onClick={() => setShown((n) => n + 1)}>
          <Icon name="bulb" size={18} strokeWidth={2.4} />
          {shown === 0 ? 'Get a hint' : 'Another hint'}
        </button>
      )}
    </div>
  )
}

/** The section as it will look, with stand-in words. Hidden from screen readers and from the keyboard. */
function BlurredPreview() {
  return (
    <div className="product-blur" aria-hidden="true" inert>
      <div className="product-copy">
        <p className="product-kicker">Our first product</p>
        <div className="product-brand">
          <span className="product-badge">
            <Icon name="scale" color="#0F5A3A" strokeWidth={3.2} />
          </span>
          <div>
            <p className="product-name" lang="bn">
              নতুন অ্যাপ আসছে
            </p>
            <p className="product-name-en">Coming soon</p>
          </div>
        </div>
        <p className="product-title" lang="bn">
          ঘরে বসেই রিসাইকেল করুন
        </p>
        <p className="product-lead">
          Send a pickup request from your phone, a rider near you comes to your door, and you get paid at today's rate.
        </p>
        <ul className="product-points">
          {POINTS.map((point) => (
            <li key={point}>
              <Icon name="check" size={22} color="#FFC83D" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <div className="product-actions">
          <span className="btn btn-sun">Get notified at launch</span>
          <span>Coming soon across Dhaka</span>
        </div>
      </div>
      <div className="phone-wrap">
        <div className="phone">
          <div className="phone-screen">
            <p className="phone-title" lang="bn">
              আজকের দাম
            </p>
            <p className="phone-sub">Today's rates, per kg</p>
            {PREVIEW_ITEMS.map((item) => (
              <div key={item} className="phone-row">
                <span lang="bn">{item}</span>
                <span className="phone-rate" />
              </div>
            ))}
            <div className="phone-cta" lang="bn">
              পিকআপ রিকোয়েস্ট দিন
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Product() {
  return (
    <section id="product" className="product" aria-labelledby="product-title">
      <div className="container section product-stage">
        <BlurredPreview />
        <div className="product-veil">
          <div className="soon-card reveal">
            <p className="soon-pill">
              <span className="soon-dot" aria-hidden="true" />
              Coming soon
            </p>
            <MysteryName />
            <h2 id="product-title" className="soon-title">
              Our first product is almost here
            </h2>
            <p className="soon-text">
              An app that brings a rider to your door to buy your household scrap at today's rate. We're putting on the
              finishing touches before we launch in Dhaka.
            </p>
            <Hints />
            <a href="#waitlist" className="btn btn-sun">
              Get notified at launch
            </a>
            <p className="soon-note">The name is revealed on launch day. Waitlist members hear it first.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
