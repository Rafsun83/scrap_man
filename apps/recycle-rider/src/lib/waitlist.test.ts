import { describe, expect, it, vi } from 'vitest'
import { normalizeContact, submitWaitlist, validateWaitlist, WaitlistClosedError } from './waitlist'

describe('validateWaitlist', () => {
  it('accepts a Bangladeshi mobile number with or without the country code', () => {
    for (const contact of ['01712345678', '017-1234 5678', '+8801712345678', '8801912345678']) {
      expect(validateWaitlist({ contact, area: 'Mirpur' })).toEqual({})
    }
  })

  it('accepts an email address', () => {
    expect(validateWaitlist({ contact: 'Me@Example.com', area: 'Dhanmondi' })).toEqual({})
  })

  it('refuses empty fields and numbers that are not mobile numbers', () => {
    expect(validateWaitlist({ contact: '', area: ' ' })).toEqual({
      contact: 'Enter your phone number or email.',
      area: 'Tell us your area so we know where to start.',
    })
    expect(validateWaitlist({ contact: '01212345678', area: 'Mirpur' }).contact).toMatch(/11-digit/)
    expect(validateWaitlist({ contact: '0171234567', area: 'Mirpur' }).contact).toMatch(/11-digit/)
    expect(validateWaitlist({ contact: 'me@example', area: 'Mirpur' }).contact).toMatch(/email/)
  })
})

describe('submitWaitlist', () => {
  it('posts the cleaned entry as JSON', async () => {
    const fetcher = vi.fn(async () => new Response(null, { status: 201 }))
    await submitWaitlist('https://example.test/waitlist', { contact: ' 017 1234 5678 ', area: ' Mirpur ' }, fetcher)
    expect(fetcher).toHaveBeenCalledWith('https://example.test/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact: '01712345678', area: 'Mirpur' }),
    })
  })

  it('throws when the server refuses', async () => {
    const fetcher = vi.fn(async () => new Response(null, { status: 500 }))
    await expect(submitWaitlist('https://example.test/w', { contact: '01712345678', area: 'Mirpur' }, fetcher)).rejects.toThrow(
      /500/,
    )
  })

  it('throws WaitlistClosedError when no endpoint is set', async () => {
    await expect(submitWaitlist(null, { contact: '01712345678', area: 'Mirpur' })).rejects.toBeInstanceOf(
      WaitlistClosedError,
    )
  })

  it('lower-cases emails', () => {
    expect(normalizeContact(' Me@Example.COM ')).toBe('me@example.com')
  })
})
