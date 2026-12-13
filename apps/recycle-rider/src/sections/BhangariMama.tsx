import { Icon } from '../components/Icon'

const POINTS = [
  'Daily rates shown right in the app',
  'Works in Bangla and English',
  'The nearest collector accepts your request',
]

/** Sample items for the app preview. Prices are left out until real rates are published. */
const PREVIEW_ITEMS = ['পুরনো পত্রিকা', 'কার্টন', 'প্লাস্টিক বোতল', 'লোহা', 'অ্যালুমিনিয়াম']

function AppPreview() {
  return (
    <div className="phone-wrap reveal d2">
      <div className="phone" role="img" aria-label="BhangariMama app preview: today's rates per kg and a pickup request button">
        <div className="phone-screen" aria-hidden="true">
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
  )
}

export function BhangariMama() {
  return (
    <section id="mama" className="mama" aria-labelledby="mama-title">
      <div className="container section mama-inner">
        <div className="mama-copy reveal">
          <p className="mama-kicker">Our first product</p>
          <div className="mama-brand">
            <span className="mama-badge">
              <Icon name="scale" color="#0F5A3A" strokeWidth={3.2} />
            </span>
            <div>
              <p className="mama-name" lang="bn">
                ভাঙ্গারি মামা
              </p>
              <p className="mama-name-en">BhangariMama</p>
            </div>
          </div>
          <h2 id="mama-title" className="mama-title" lang="bn">
            ঘরে বসেই ভাঙ্গারি বিক্রি করুন
          </h2>
          <p className="mama-lead">
            BhangariMama is our app for selling household scrap. Send a pickup request, the nearest Mama comes to your
            door, and you get paid at today's rate.
          </p>
          <ul className="mama-points">
            {POINTS.map((point) => (
              <li key={point}>
                <Icon name="check" size={22} color="#FFC83D" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="mama-actions">
            <a href="#waitlist" className="btn btn-sun">
              Get notified at launch
            </a>
            <span>Coming soon across Dhaka</span>
          </div>
        </div>
        <AppPreview />
      </div>
    </section>
  )
}
