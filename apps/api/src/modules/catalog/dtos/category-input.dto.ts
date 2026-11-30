import { CATEGORY_ICONS } from '@bw/shared';
import { z } from 'zod';
import { PRICING_TYPES } from '../enums/pricing-type.enum.js';

const name = z.string().trim().min(1).max(60);
/** Blank hints are stored as null. */
const hint = z
  .string()
  .trim()
  .max(120)
  .nullable()
  .transform((v) => (v ? v : null));

/** Body of POST /admin/categories (the contract's CategoryInput). */
export const createCategoryDto = z.object({
  nameBn: name,
  nameEn: name,
  hintBn: hint.optional().transform((v) => v ?? null),
  hintEn: hint.optional().transform((v) => v ?? null),
  pricingType: z.enum(PRICING_TYPES),
  icon: z.enum(CATEGORY_ICONS),
});

export type CreateCategoryDto = z.infer<typeof createCategoryDto>;

/** Body of PATCH /admin/categories/{code} (the contract's CategoryUpdate). Code and pricing type never change. */
export const updateCategoryDto = z
  .strictObject({
    nameBn: name.optional(),
    nameEn: name.optional(),
    hintBn: hint.optional(),
    hintEn: hint.optional(),
    icon: z.enum(CATEGORY_ICONS).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((v) => Object.values(v).some((x) => x !== undefined), { message: 'Send at least one field to change.' });

export type UpdateCategoryDto = z.infer<typeof updateCategoryDto>;

/** Path of /admin/categories/{code}. */
export const categoryCodeDto = z.object({ code: z.string().min(1).max(30) });

export type CategoryCodeDto = z.infer<typeof categoryCodeDto>;
