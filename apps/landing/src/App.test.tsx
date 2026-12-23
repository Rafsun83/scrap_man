import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { LangProvider } from './components/LangProvider'
import type { RateBoard } from './lib/rates'

const board: RateBoard = {
  effectiveDate: '2026-11-20',
  rows: [
    { code: 'IRON', nameBn: 'লোহা', nameEn: 'Iron', hintBn: 'পুরোনো রড, গ্রিল', hintEn: 'Old rods, grilles', icon: 'iron', ratePerKg: 50, onInspection: false, changeFromYesterday: 2 },
    { code: 'CARTON', nameBn: 'কার্টন', nameEn: 'Carton', hintBn: null, hintEn: null, icon: 'carton', ratePerKg: 18, onInspection: false, changeFromYesterday: 0 },
    { code: 'COPPER_WIRE', nameBn: 'তামার তার', nameEn: 'Copper wire', hintBn: null, hintEn: 'Old electric wire', icon: 'wire', ratePerKg: 600, onInspection: false, changeFromYesterday: null },
    { code: 'ELECTRONICS', nameBn: 'ইলেকট্রনিক্স', nameEn: 'Electronics', hintBn: null, hintEn: null, icon: 'device', ratePerKg: null, onInspection: true, changeFromYesterday: null },
  ],
}

function renderApp(load: () => Promise<RateBoard>, lang: 'bn' | 'en' = 'bn') {
  return render(
    <LangProvider initial={lang}>
      <App loadRates={load} />
    </LangProvider>,
  )
}

describe('landing page', () => {
  it('shows today’s rates in Bangla first', async () => {
    const load = vi.fn(async () => board)
    renderApp(load)
    expect(screen.getByRole('heading', { level: 1, name: 'বাসায় বসেই ভাঙ্গারি বিক্রি করুন' })).toBeTruthy()
    // Hero card and full board both list the rate.
    expect((await screen.findAllByText('৳৫০')).length).toBe(2)
    expect(screen.getByText('গতকালের চেয়ে ৳২ বেশি')).toBeTruthy()
    expect(screen.getByText('গতকালের মতো')).toBeTruthy()
    expect(screen.getByText('দেখে দাম')).toBeTruthy()
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('explains why selling scrap helps the environment', () => {
    renderApp(async () => board, 'en')
    expect(screen.getByRole('heading', { level: 2, name: 'Your scrap is not rubbish. It gets used again.' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 3, name: 'Plastic: clear drains and rivers' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Environment' }).getAttribute('href')).toBe('#green')
  })

  it('switches to English with the toggle', async () => {
    renderApp(async () => board)
    fireEvent.click(screen.getByRole('button', { name: 'Switch to English' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Sell your scrap without leaving home' })).toBeTruthy()
    expect(await screen.findByText('৳2 more than yesterday')).toBeTruthy()
    expect(document.documentElement.lang).toBe('en')
  })

  it('says when no rates are published yet', async () => {
    renderApp(async () => ({ effectiveDate: null, rows: board.rows.map((r) => ({ ...r, ratePerKg: null })) }), 'en')
    expect((await screen.findAllByText("Today's rates are not published yet. New rates go up every morning.")).length).toBe(2)
  })

  it('offers a retry when the rates fail to load', async () => {
    const load = vi.fn<() => Promise<RateBoard>>().mockRejectedValueOnce(new Error('down')).mockResolvedValue(board)
    renderApp(load, 'en')
    // The rate board and the "what we buy" list both offer a retry; either loads both again.
    const retries = await screen.findAllByRole('button', { name: 'Try again' })
    expect(retries).toHaveLength(2)
    fireEvent.click(retries[1])
    expect((await screen.findAllByText('৳50')).length).toBe(2)
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('lists what we buy from the API, with hints, including items an admin added', async () => {
    renderApp(async () => board, 'en')
    const list = (await screen.findByRole('heading', { level: 3, name: 'Copper wire' })).closest('ul') as HTMLElement
    const names = Array.from(list.querySelectorAll('h3')).map((h) => h.textContent)
    expect(names).toEqual(['Iron', 'Carton', 'Copper wire', 'Electronics'])
    expect(screen.getByText('Old rods, grilles')).toBeTruthy()
    expect(screen.getByText('Old electric wire')).toBeTruthy()
  })
})
