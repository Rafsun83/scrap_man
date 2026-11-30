import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import type { DataSource, Repository } from 'typeorm';
import { rows } from '../../../common/sql.js';
import { CategoryEntity } from '../entities/category.entity.js';
import type { PricingType } from '../enums/pricing-type.enum.js';

/** A category's latest rate up to a day, and the rate before it; numeric columns arrive as strings. */
export interface RateRow {
  code: string;
  pricing_type: PricingType;
  rate_per_kg: string | null;
  prev_rate: string | null;
  effective_date: string | null;
  published_at: Date | null;
}

/** A2: a category's rate published for exactly one day, and the latest one before it. */
export interface DayRateRow {
  code: string;
  pricing_type: PricingType;
  rate_per_kg: string | null;
  published_at: Date | null;
  published_by_name: string | null;
  prev_rate: string | null;
  prev_date: string | null;
}

/** Categories and their daily rates. */
@Injectable()
export class CatalogRepository {
  constructor(
    @InjectRepository(CategoryEntity) private readonly categories: Repository<CategoryEntity>,
    @InjectDataSource() private readonly db: DataSource,
  ) {}

  /** Categories in display order; removed ones too when `includeRemoved`. */
  listCategories(includeRemoved: boolean): Promise<CategoryEntity[]> {
    return this.categories.find({
      where: includeRemoved ? {} : { isActive: true },
      order: { sortOrder: 'ASC', code: 'ASC' },
    });
  }

  findByCode(code: string): Promise<CategoryEntity | null> {
    return this.categories.findOneBy({ code });
  }

  countActive(): Promise<number> {
    return this.categories.countBy({ isActive: true });
  }

  /** Inserts a category after every existing one in display order. Null if the code is already taken. */
  async insertLast(input: Omit<CategoryEntity, 'id' | 'isActive' | 'sortOrder'>): Promise<CategoryEntity | null> {
    const inserted = await rows<{ id: string }>(
      this.db,
      `INSERT INTO categories (code, name_bn, name_en, hint_bn, hint_en, pricing_type, icon, sort_order)
       SELECT $1, $2, $3, $4, $5, $6, $7, COALESCE(MAX(sort_order) + 1, 0) FROM categories
       ON CONFLICT (code) DO NOTHING
       RETURNING id`,
      [input.code, input.nameBn, input.nameEn, input.hintBn, input.hintEn, input.pricingType, input.icon],
    );
    return inserted.length ? this.categories.findOneBy({ id: inserted[0].id }) : null;
  }

  /** Saves changed names, hints, icon or active flag. */
  saveCategory(category: CategoryEntity): Promise<CategoryEntity> {
    return this.categories.save(category);
  }

  findByCodes(codes: string[]): Promise<CategoryEntity[]> {
    return this.categories.find({ where: codes.map((code) => ({ code })) });
  }

  /** Active categories in display order with the rate in effect on `day` and the one before it. */
  ratesOn(day: string): Promise<RateRow[]> {
    return rows<RateRow>(
      this.db,
      `SELECT c.code, c.pricing_type, cur.rate_per_kg, cur.effective_date::text AS effective_date,
              cur.published_at, prev.rate_per_kg AS prev_rate
         FROM categories c
         LEFT JOIN LATERAL (
           SELECT d.rate_per_kg, d.effective_date, d.published_at
             FROM daily_rates d
            WHERE d.category_id = c.id AND d.effective_date <= $1
            ORDER BY d.effective_date DESC LIMIT 1
         ) cur ON true
         LEFT JOIN LATERAL (
           SELECT d.rate_per_kg
             FROM daily_rates d
            WHERE d.category_id = c.id AND d.effective_date < cur.effective_date
            ORDER BY d.effective_date DESC LIMIT 1
         ) prev ON true
        WHERE c.is_active
        ORDER BY c.sort_order`,
      [day],
    );
  }

  /** Active categories in display order with the rate published for exactly `day` and the latest before it. */
  ratesForDay(day: string): Promise<DayRateRow[]> {
    return rows<DayRateRow>(
      this.db,
      `SELECT c.code, c.pricing_type, cur.rate_per_kg, cur.published_at, u.name AS published_by_name,
              prev.rate_per_kg AS prev_rate, prev.effective_date::text AS prev_date
         FROM categories c
         LEFT JOIN daily_rates cur ON cur.category_id = c.id AND cur.effective_date = $1
         LEFT JOIN users u ON u.id = cur.published_by
         LEFT JOIN LATERAL (
           SELECT d.rate_per_kg, d.effective_date
             FROM daily_rates d
            WHERE d.category_id = c.id AND d.effective_date < $1
            ORDER BY d.effective_date DESC LIMIT 1
         ) prev ON true
        WHERE c.is_active
        ORDER BY c.sort_order`,
      [day],
    );
  }

  /** Inserts or overwrites each category's rate for the day, all in one transaction. */
  async upsertRates(
    effectiveDate: string,
    rates: { categoryId: string; ratePerKg: number }[],
    publishedBy: string,
  ): Promise<void> {
    await this.db.transaction(async (tx) => {
      for (const r of rates) {
        await tx.query(
          `INSERT INTO daily_rates (category_id, effective_date, rate_per_kg, published_by, published_at)
           VALUES ($1, $2, $3, $4, now())
           ON CONFLICT (category_id, effective_date)
           DO UPDATE SET rate_per_kg = EXCLUDED.rate_per_kg,
                         published_by = EXCLUDED.published_by,
                         published_at = now()`,
          [r.categoryId, effectiveDate, r.ratePerKg, publishedBy],
        );
      }
    });
  }
}
