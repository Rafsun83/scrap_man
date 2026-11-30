import type { Category } from '@bw/shared'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import { renderWithApi } from '../test/render'
import { ItemsPage } from './Items'

const iron: Category = {
  code: 'IRON', nameBn: 'লোহা', nameEn: 'Iron', hintBn: null, hintEn: 'Old rods', pricingType: 'PER_KG', icon: 'iron', isActive: true,
}
const plastic: Category = {
  code: 'PLASTIC', nameBn: 'প্লাস্টিক', nameEn: 'Plastic', hintBn: null, hintEn: null, pricingType: 'PER_KG', icon: 'bottle', isActive: false,
}

describe('Scrap items', () => {
  it('lists items on sale and removed ones, and restores a removed item', async () => {
    const request = vi.fn(async (method: string, path: string) => {
      if (path === '/categories') return [iron, plastic]
      if (method === 'PATCH') return { ...plastic, isActive: true }
      return undefined
    })
    renderWithApi(<ItemsPage />, request as never)
    expect(await screen.findByText('On sale (1)')).toBeTruthy()
    expect(screen.getByText('Removed (1)')).toBeTruthy()
    expect(screen.getByText('Old rods')).toBeTruthy()
    // The last item on sale cannot be removed
    expect((within(screen.getByTestId('item-IRON')).getByText('Remove').closest('button') as HTMLButtonElement).disabled).toBe(true)

    fireEvent.click(within(screen.getByTestId('item-PLASTIC')).getByText('Restore'))
    await waitFor(() => expect(request).toHaveBeenCalledWith('PATCH', '/admin/categories/PLASTIC', { body: { isActive: true } }))
    expect(await screen.findByText('Plastic is on sale again.')).toBeTruthy()
    expect(request).toHaveBeenCalledWith('GET', '/categories', { auth: false, query: { includeRemoved: 'true' } })
  })

  it('adds an item with a code preview, and explains a taken code', async () => {
    let posts = 0
    const request = vi.fn(async (method: string, path: string, opts?: { body?: Record<string, unknown> }) => {
      if (path === '/categories') return [iron]
      if (method === 'POST') {
        posts += 1
        if (posts === 1) throw new ApiError('VALIDATION_ERROR', 'taken', 400, { existingCode: 'COPPER_WIRE', existingIsActive: false })
        return { ...opts?.body, code: 'COPPER_WIRE', isActive: true }
      }
      return undefined
    })
    renderWithApi(<ItemsPage />, request as never)
    fireEvent.click(await screen.findByText('Add item'))

    const save = () => screen.getByText('Save item').closest('button') as HTMLButtonElement
    expect(save().disabled).toBe(true)
    fireEvent.change(screen.getByLabelText('Name in Bangla'), { target: { value: 'তামার তার' } })
    fireEvent.change(screen.getByLabelText('Name in English'), { target: { value: 'লোহা' } })
    expect(screen.getByText(/needs at least one English letter/)).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Name in English'), { target: { value: 'Copper wire' } })
    expect(screen.getByText('Item code: COPPER_WIRE')).toBeTruthy()
    fireEvent.click(screen.getByRole('radio', { name: /Wire/ }))
    fireEvent.click(save())

    expect(await screen.findByText(/COPPER_WIRE was removed earlier/)).toBeTruthy()
    expect(request).toHaveBeenCalledWith('POST', '/admin/categories', {
      body: { nameBn: 'তামার তার', nameEn: 'Copper wire', hintBn: null, hintEn: null, icon: 'wire', pricingType: 'PER_KG' },
    })
    fireEvent.click(save())
    expect(await screen.findByText('Copper wire saved.')).toBeTruthy()
  })
})
