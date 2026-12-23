import type { DataSource } from 'typeorm';
import { CATEGORIES } from '../src/database/seed-data.js';

/**
 * Puts the categories back to the six seed ones exactly (tests add, edit and remove categories). Run after
 * pickups and rates are truncated, since those reference categories.
 */
export async function restoreSeedCategories(db: DataSource): Promise<void> {
  await db.query(`DELETE FROM categories WHERE code <> ALL($1::text[])`, [CATEGORIES.map((c) => c.code)]);
  for (const [i, c] of CATEGORIES.entries()) {
    await db.query(
      `INSERT INTO categories (code, name_bn, name_en, hint_bn, hint_en, pricing_type, icon, sort_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
       ON CONFLICT (code) DO UPDATE
         SET name_bn = EXCLUDED.name_bn, name_en = EXCLUDED.name_en, hint_bn = EXCLUDED.hint_bn,
             hint_en = EXCLUDED.hint_en, pricing_type = EXCLUDED.pricing_type, icon = EXCLUDED.icon,
             sort_order = EXCLUDED.sort_order, is_active = true`,
      [c.code, c.nameBn, c.nameEn, c.hintBn, c.hintEn, c.pricingType, c.icon, i],
    );
  }
}
