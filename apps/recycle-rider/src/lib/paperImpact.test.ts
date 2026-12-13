import { describe, expect, it } from 'vitest'
import { formatTrees, formatWhole, paperImpact } from './paperImpact'

describe('paperImpact', () => {
  it('scales the per-tonne estimates to the weight', () => {
    const impact = paperImpact(20)
    expect(impact.trees).toBeCloseTo(0.34)
    expect(impact.waterLitres).toBeCloseTo(520)
    expect(impact.buckets).toBeCloseTo(52)
    expect(impact.energyKwh).toBeCloseTo(82)
    expect(impact.fanDays).toBeCloseTo(45.56, 1)
  })

  it('treats a negative weight as nothing', () => {
    expect(paperImpact(-5).trees).toBe(0)
  })
})

describe('formatting', () => {
  it('shows part of a tree as a percentage, and whole trees with one decimal', () => {
    expect(formatTrees(0.34)).toBe('34% of a tree')
    expect(formatTrees(1)).toBe('1 tree')
    expect(formatTrees(1.7)).toBe('1.7 trees')
  })

  it('groups thousands', () => {
    expect(formatWhole(1520.4)).toBe('1,520')
  })
})
