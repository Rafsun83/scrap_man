import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { HINTS } from './sections/Product'
import type { SiteConfig } from './lib/config'

const bare: SiteConfig = { waitlistUrl: null, contactEmail: null, contactPhone: null, linkedinUrl: null, facebookUrl: null }

describe('RecycleRider landing page', () => {
  it('shows every section of the design', () => {
    render(<App config={bare} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Every waste has a new journey.' })).toBeTruthy()
    for (const name of [
      'The journey of a newspaper bundle',
      'How it works',
      'What we collect',
      'From your shelf to a brand-new sheet',
      'Our first product is almost here',
      'Who we work with',
      'Be first when we reach your area',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeTruthy()
    }
    expect(screen.getByRole('heading', { level: 3, name: 'E-waste' })).toBeTruthy()
  })

  it('opens and closes the menu on narrow screens', () => {
    render(<App config={bare} />)
    const menu = screen.getByRole('button', { name: 'Menu' })
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(menu)
    expect(screen.getByRole('button', { name: 'Close' }).getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('navigation', { name: 'Main' }).className).toContain('open')
    // Following a link closes it again.
    fireEvent.click(screen.getAllByRole('link', { name: 'What we collect' })[0])
    expect(screen.getByRole('button', { name: 'Menu' }).getAttribute('aria-expanded')).toBe('false')
  })

  it('reveals the product hints one at a time, then points to the waitlist', () => {
    render(<App config={bare} />)
    fireEvent.click(screen.getByRole('button', { name: 'Get a hint' }))
    expect(screen.getByText(HINTS[0])).toBeTruthy()
    for (let i = 1; i < HINTS.length; i++) fireEvent.click(screen.getByRole('button', { name: 'Another hint' }))
    expect(screen.getByText(HINTS[HINTS.length - 1])).toBeTruthy()
    expect(screen.getByText(/Join the waitlist to hear the name first/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Another hint' })).toBeNull()
  })

  it('steps through the paper journey', () => {
    render(<App config={bare} />)
    const paper = within(document.getElementById('paper')!)
    expect(paper.getByRole('heading', { level: 3, name: 'Collect' })).toBeTruthy()
    fireEvent.click(paper.getByRole('button', { name: /Next/ }))
    expect(paper.getByRole('heading', { level: 3, name: 'Sort' })).toBeTruthy()
    fireEvent.click(paper.getByRole('button', { name: /New paper/ }))
    expect(paper.getByRole('heading', { level: 3, name: 'New paper' })).toBeTruthy()
    expect((paper.getByRole('button', { name: /Next/ }) as HTMLButtonElement).disabled).toBe(true)
    expect(paper.getByRole('button', { name: /Play again/ })).toBeTruthy()
  })

  it('works out what your paper saves as you move the slider', async () => {
    render(<App config={bare} />)
    expect(screen.getByText('34% of a tree')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('How much old paper is in your home?'), { target: { value: '100' } })
    // The numbers count up to their new values.
    expect(await screen.findByText('1.7 trees')).toBeTruthy()
    expect(await screen.findByText('2,600 L')).toBeTruthy()
    expect(await screen.findByText('410 kWh')).toBeTruthy()
  })

  it('hides contact details and social links that are not configured', () => {
    render(<App config={bare} />)
    expect(screen.queryByRole('heading', { name: 'Follow us' })).toBeNull()
    expect(screen.getByText('Dhaka, Bangladesh')).toBeTruthy()
  })

  it('links configured contact details and social pages', () => {
    render(
      <App
        config={{ ...bare, contactEmail: 'hello@example.com', contactPhone: '01700-000000', facebookUrl: 'https://facebook.com/x' }}
      />,
    )
    expect(screen.getByRole('link', { name: 'hello@example.com' }).getAttribute('href')).toBe('mailto:hello@example.com')
    expect(screen.getByRole('link', { name: '01700-000000' }).getAttribute('href')).toBe('tel:01700000000')
    expect(screen.getByRole('link', { name: 'Facebook' }).getAttribute('href')).toBe('https://facebook.com/x')
    expect(screen.queryByRole('link', { name: 'LinkedIn' })).toBeNull()
  })

  it('checks the waitlist form before sending', async () => {
    const fetcher = vi.fn(async () => new Response(null, { status: 201 }))
    render(<App config={{ ...bare, waitlistUrl: '/waitlist' }} fetcher={fetcher} />)
    fireEvent.click(screen.getByRole('button', { name: 'Join the waitlist' }))
    expect(await screen.findByText('Enter your phone number or email.')).toBeTruthy()
    expect(fetcher).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText(/Phone or email/), { target: { value: '01712345678' } })
    fireEvent.change(screen.getByLabelText(/Your area/), { target: { value: 'Mirpur' } })
    fireEvent.click(screen.getByRole('button', { name: 'Join the waitlist' }))
    expect(await screen.findByText(/You're on the list/)).toBeTruthy()
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('says sign-ups are not open when no waitlist endpoint is set', async () => {
    render(<App config={bare} />)
    fireEvent.change(screen.getByLabelText(/Phone or email/), { target: { value: 'me@example.com' } })
    fireEvent.change(screen.getByLabelText(/Your area/), { target: { value: 'Dhanmondi' } })
    fireEvent.click(screen.getByRole('button', { name: 'Join the waitlist' }))
    expect(await screen.findByText(/Sign-ups open soon/)).toBeTruthy()
  })
})
