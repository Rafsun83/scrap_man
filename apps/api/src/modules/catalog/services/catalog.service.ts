import { Injectable } from '@nestjs/common';
import type { CategoryIcon, EventCategoriesChanged, EventRatesPublished } from '@bw/shared';
import { AppError } from '../../../common/errors.js';
import { dhakaToday } from '../../../common/time.js';
import type { AdminRatesDto } from '../dtos/admin-rates.dto.js';
import type { CategoryDto } from '../dtos/category.dto.js';
import type { CreateCategoryDto, UpdateCategoryDto } from '../dtos/category-input.dto.js';
import type { PublishRatesDto } from '../dtos/publish-rates.dto.js';
import type { TodayRatesDto } from '../dtos/today-rates.dto.js';
import type { CategoryEntity } from '../entities/category.entity.js';
import { RealtimeService } from '../../realtime/services/realtime.service.js';
import { CatalogRepository } from '../repositories/catalog.repository.js';
import { categoryCodeUtil } from '../utils/category-code.util.js';
import { todayRatesUtil } from '../utils/today-rates.util.js';

@Injectable()
export class CatalogService {
  constructor(
    private readonly catalogRepository: CatalogRepository,
    private readonly realtimeService: RealtimeService,
  ) {}

  /** Active categories in display order; removed ones too when asked (names for old pickups). */
  async categories(includeRemoved = false): Promise<CategoryDto[]> {
    return (await this.catalogRepository.listCategories(includeRemoved)).map((c) => this.toCategoryDto(c));
  }

  /** Adds a category last in display order, with a code made from its English name. */
  async createCategory(input: CreateCategoryDto): Promise<CategoryDto> {
    const code = categoryCodeUtil.fromName(input.nameEn);
    if (!code) {
      throw AppError.validation('The English name needs at least one English letter or digit; the item code is made from it.', {
        field: 'nameEn',
      });
    }
    const created = await this.catalogRepository.insertLast({ code, ...input });
    if (!created) {
      const existing = await this.catalogRepository.findByCode(code);
      throw AppError.validation(
        existing?.isActive === false
          ? `${existing.nameEn} (${code}) was removed earlier. Restore it instead of adding it again.`
          : `An item with the code ${code} already exists. Use a different English name.`,
        { field: 'nameEn', existingCode: code, existingIsActive: existing?.isActive ?? null },
      );
    }
    this.categoriesChanged(created.code);
    return this.toCategoryDto(created);
  }

  /**
   * Edits names, hints or icon, or removes / restores the category. Removing hides it from new requests, the
   * rate board and A2; pickups that already list it keep it.
   */
  async updateCategory(code: string, input: UpdateCategoryDto): Promise<CategoryDto> {
    const category = await this.catalogRepository.findByCode(code);
    if (!category) throw AppError.notFound(`No item with the code ${code}. Reload the list and try again.`);
    if (input.isActive === false && category.isActive && (await this.catalogRepository.countActive()) <= 1) {
      throw AppError.validation('This is the last item households can sell. Add another item before removing it.');
    }
    if (input.nameBn !== undefined) category.nameBn = input.nameBn;
    if (input.nameEn !== undefined) category.nameEn = input.nameEn;
    if (input.hintBn !== undefined) category.hintBn = input.hintBn;
    if (input.hintEn !== undefined) category.hintEn = input.hintEn;
    if (input.icon !== undefined) category.icon = input.icon;
    if (input.isActive !== undefined) category.isActive = input.isActive;
    const saved = await this.catalogRepository.saveCategory(category);
    this.categoriesChanged(saved.code);
    return this.toCategoryDto(saved);
  }

  /** The latest published rate per category up to today, and the rate before it. */
  async todayRates(): Promise<TodayRatesDto> {
    const today = dhakaToday();
    return todayRatesUtil.build(await this.catalogRepository.ratesOn(today), today);
  }

  /** A2: each category's rate for exactly this day (null until published) and the latest one before it. */
  async ratesForDay(day: string = dhakaToday()): Promise<AdminRatesDto> {
    const found = await this.catalogRepository.ratesForDay(day);
    const latest = found
      .filter((r) => r.published_at !== null)
      .sort((a, b) => b.published_at!.getTime() - a.published_at!.getTime())[0];
    const num = (v: string | null) => (v === null ? null : Number(v));
    return {
      date: day,
      publishedAt: latest?.published_at?.toISOString() ?? null,
      publishedByName: latest?.published_by_name ?? null,
      rates: found.map((r) => ({
        categoryCode: r.code,
        pricingType: r.pricing_type,
        rate: num(r.rate_per_kg),
        previousRate: num(r.prev_rate),
        previousDate: r.prev_date,
      })),
    };
  }

  /** Publishes (or corrects) the rates for today or a future date, then tells every connected app. */
  async publishRates(adminId: string, input: PublishRatesDto): Promise<void> {
    const { effectiveDate, rates } = input;
    if (effectiveDate < dhakaToday()) {
      throw AppError.validation('Rates for past days cannot be changed. Pick today or a later date.');
    }
    const codes = rates.map((r) => r.categoryCode);
    if (new Set(codes).size !== codes.length) {
      throw AppError.validation('Each category can appear only once.');
    }
    const found = await this.catalogRepository.findByCodes(codes);
    const byCode = new Map(found.map((c) => [c.code, c]));
    const unknown = codes.filter((c) => !byCode.has(c));
    if (unknown.length) throw AppError.validation(`Unknown categories: ${unknown.join(', ')}.`);
    const removed = found.filter((c) => !c.isActive).map((c) => c.code);
    if (removed.length) {
      throw AppError.validation(`These items were removed, so they take no rate: ${removed.join(', ')}. Restore them first.`);
    }
    const notPerKg = found.filter((c) => c.pricingType !== 'PER_KG').map((c) => c.code);
    if (notPerKg.length) {
      throw AppError.validation(`These are priced on inspection and take no daily rate: ${notPerKg.join(', ')}.`);
    }

    await this.catalogRepository.upsertRates(
      effectiveDate,
      rates.map((r) => ({ categoryId: byCode.get(r.categoryCode)!.id, ratePerKg: r.ratePerKg })),
      adminId,
    );
    const event: EventRatesPublished = { effectiveDate, at: new Date().toISOString() };
    this.realtimeService.broadcast('rates.published', event);
  }

  /** Every connected app refetches its categories and today's rates. */
  private categoriesChanged(code: string): void {
    const event: EventCategoriesChanged = { code, at: new Date().toISOString() };
    this.realtimeService.broadcast('categories.changed', event);
  }

  private toCategoryDto(c: CategoryEntity): CategoryDto {
    return {
      code: c.code,
      nameBn: c.nameBn,
      nameEn: c.nameEn,
      hintBn: c.hintBn,
      hintEn: c.hintEn,
      pricingType: c.pricingType,
      icon: c.icon as CategoryIcon,
      isActive: c.isActive,
    };
  }
}
