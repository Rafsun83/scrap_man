import { useState, type FormEvent } from 'react'
import {
  submitWaitlist,
  validateWaitlist,
  WaitlistClosedError,
  type WaitlistEntry,
  type WaitlistErrors,
} from '../lib/waitlist'

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'done' }
  | { kind: 'closed' }
  | { kind: 'failed' }

const EMPTY: WaitlistEntry = { contact: '', area: '' }

export function Waitlist({ url, fetcher }: { url: string | null; fetcher?: typeof fetch }) {
  const [entry, setEntry] = useState<WaitlistEntry>(EMPTY)
  const [errors, setErrors] = useState<WaitlistErrors>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  function update(field: keyof WaitlistEntry, value: string) {
    setEntry((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validateWaitlist(entry)
    setErrors(found)
    if (found.contact || found.area) {
      setStatus({ kind: 'idle' })
      return
    }
    setStatus({ kind: 'sending' })
    try {
      await submitWaitlist(url, entry, fetcher)
      setStatus({ kind: 'done' })
      setEntry(EMPTY)
    } catch (error) {
      setStatus({ kind: error instanceof WaitlistClosedError ? 'closed' : 'failed' })
    }
  }

  const sending = status.kind === 'sending'

  return (
    <section id="waitlist" className="container section" aria-labelledby="waitlist-title">
      <div className="waitlist-card reveal">
        <div className="waitlist-copy">
          <h2 id="waitlist-title">Be first when we reach your area</h2>
          <p>We'll message you once when pickups start near you. Nothing else.</p>
        </div>
        <form className="waitlist-form" onSubmit={onSubmit} noValidate>
          <div className="field-row">
            <label className="field">
              Phone or email
              <input
                type="text"
                name="contact"
                inputMode="email"
                autoComplete="email"
                placeholder="01XXXXXXXXX"
                value={entry.contact}
                onChange={(e) => update('contact', e.target.value)}
                aria-invalid={errors.contact ? true : undefined}
                aria-describedby={errors.contact ? 'contact-error' : undefined}
              />
              {errors.contact && (
                <span id="contact-error" className="field-error">
                  {errors.contact}
                </span>
              )}
            </label>
            <label className="field">
              Your area
              <input
                type="text"
                name="area"
                autoComplete="address-level2"
                placeholder="e.g. Mirpur, Dhanmondi"
                maxLength={80}
                value={entry.area}
                onChange={(e) => update('area', e.target.value)}
                aria-invalid={errors.area ? true : undefined}
                aria-describedby={errors.area ? 'area-error' : undefined}
              />
              {errors.area && (
                <span id="area-error" className="field-error">
                  {errors.area}
                </span>
              )}
            </label>
          </div>
          <button type="submit" className="btn btn-primary" disabled={sending}>
            {sending ? 'Joining…' : 'Join the waitlist'}
          </button>
          <p className="form-status" role="status" aria-live="polite">
            {status.kind === 'done' && <span className="ok">You're on the list. We'll message you when pickups start near you.</span>}
            {status.kind === 'closed' && (
              <span className="error">Sign-ups open soon. Please check back in a few days.</span>
            )}
            {status.kind === 'failed' && (
              <span className="error">We couldn't add you just now. Check your connection and try again.</span>
            )}
          </p>
        </form>
      </div>
    </section>
  )
}
