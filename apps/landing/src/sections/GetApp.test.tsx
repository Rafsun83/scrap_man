import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LangProvider } from '../components/LangProvider'
import { GetApp } from './GetApp'

const LIVE = 'https://play.google.com/store/apps/details?id=com.bhangariwala'

function renderSection(link: { url: string; demo: boolean }, lang: 'bn' | 'en' = 'en') {
  return render(
    <LangProvider initial={lang}>
      <GetApp link={link} />
    </LangProvider>,
  )
}

describe('Get the app', () => {
  it('is marked as a demo and does not leave the page before the app is published', () => {
    renderSection({ url: LIVE, demo: true })
    expect(screen.getByRole('heading', { level: 2, name: 'Keep BhangariWala on your phone' })).toBeTruthy()
    const button = screen.getByRole('button', { name: /Google Play/ })
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(screen.queryByRole('link', { name: /Google Play/ })).toBeNull()
    expect(screen.getByText(/The app is not on Google Play yet/)).toBeTruthy()
    expect(screen.getByRole('img', { name: 'QR code for the app (demo, not published yet)' })).toBeTruthy()
  })

  it('links the button and QR code to the store once the link is set', () => {
    renderSection({ url: LIVE, demo: false })
    const link = screen.getByRole('link', { name: /Google Play/ })
    expect(link.getAttribute('href')).toBe(LIVE)
    expect(link.getAttribute('rel')).toContain('noopener')
    expect(screen.queryByText(/not on Google Play yet/)).toBeNull()
    const qr = screen.getByRole('img', { name: 'QR code for the app on Google Play' })
    // A real QR code: a square grid with many dark modules.
    expect(qr.getAttribute('viewBox')).toMatch(/^0 0 (\d+) \1$/)
    expect((qr.querySelector('path')?.getAttribute('d') ?? '').split('M').length).toBeGreaterThan(200)
  })

  it('reads in Bangla first', () => {
    renderSection({ url: LIVE, demo: true }, 'bn')
    expect(screen.getByRole('heading', { level: 2, name: 'ভাঙ্গারিওয়ালা অ্যাপ ফোনে রাখুন' })).toBeTruthy()
    expect(screen.getByText('কম্পিউটারে দেখছেন? ফোনের ক্যামেরা দিয়ে স্ক্যান করুন')).toBeTruthy()
  })
})
