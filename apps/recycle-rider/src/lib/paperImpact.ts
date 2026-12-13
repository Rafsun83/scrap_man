/**
 * What recycling paper saves compared with making it from new wood, per tonne. These are the estimates most often
 * quoted (originally from U.S. EPA figures): about 17 trees, 26,000 litres of water and 4,100 kWh of energy.
 * Real savings depend on the paper grade and the mill, so the page calls them estimates.
 */
export const PER_TONNE = { trees: 17, waterLitres: 26_000, energyKwh: 4_100 } as const

/** A ceiling fan, for making kWh concrete. */
export const FAN_WATTS = 75
/** A household bucket, for making litres concrete. */
export const BUCKET_LITRES = 10

export interface PaperImpact {
  trees: number
  waterLitres: number
  buckets: number
  energyKwh: number
  /** Days a ceiling fan could run non-stop on the energy saved. */
  fanDays: number
}

export function paperImpact(kg: number): PaperImpact {
  const tonnes = Math.max(0, kg) / 1000
  const waterLitres = tonnes * PER_TONNE.waterLitres
  const energyKwh = tonnes * PER_TONNE.energyKwh
  return {
    trees: tonnes * PER_TONNE.trees,
    waterLitres,
    buckets: waterLitres / BUCKET_LITRES,
    energyKwh,
    fanDays: (energyKwh * 1000) / FAN_WATTS / 24,
  }
}

/** "34% of a tree" below one tree, "1.7 trees" from there on. */
export function formatTrees(trees: number): string {
  if (trees < 1) return `${Math.round(trees * 100)}% of a tree`
  const rounded = Math.round(trees * 10) / 10
  return `${rounded} ${rounded === 1 ? 'tree' : 'trees'}`
}

export function formatWhole(n: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n)
}
