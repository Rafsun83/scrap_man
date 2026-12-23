export interface WaitlistEntry {
  /** A Bangladeshi mobile number (01XXXXXXXXX) or an email address. */
  contact: string
  area: string
}

export type WaitlistErrors = Partial<Record<keyof WaitlistEntry, string>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** 01 then an operator digit 3-9 then 8 digits; +880 / 880 prefixes are accepted. */
const BD_MOBILE = /^(?:\+?88)?01[3-9]\d{8}$/

/** Strips spaces and dashes people type inside phone numbers. */
export function normalizeContact(raw: string): string {
  const trimmed = raw.trim()
  return trimmed.includes('@') ? trimmed.toLowerCase() : trimmed.replace(/[\s-]/g, '')
}

export function validateWaitlist(entry: WaitlistEntry): WaitlistErrors {
  const errors: WaitlistErrors = {}
  const contact = normalizeContact(entry.contact)
  if (!contact) errors.contact = 'Enter your phone number or email.'
  else if (contact.includes('@') ? !EMAIL.test(contact) : !BD_MOBILE.test(contact))
    errors.contact = 'Enter an 11-digit mobile number like 01712345678, or an email address.'
  if (!entry.area.trim()) errors.area = 'Tell us your area so we know where to start.'
  else if (entry.area.trim().length > 80) errors.area = 'Keep the area under 80 characters.'
  return errors
}

export class WaitlistClosedError extends Error {
  constructor() {
    super('Waitlist sign-up is not open yet.')
  }
}

/** Sends a valid entry to the waitlist endpoint. Throws WaitlistClosedError when no endpoint is set. */
export async function submitWaitlist(
  url: string | null,
  entry: WaitlistEntry,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  if (!url) throw new WaitlistClosedError()
  const response = await fetcher(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contact: normalizeContact(entry.contact), area: entry.area.trim() }),
  })
  if (!response.ok) throw new Error(`Waitlist request failed with status ${response.status}`)
}
