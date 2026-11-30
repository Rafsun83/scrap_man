import type { CategoryIcon } from '@bw/shared';
import type { PricingType } from '../enums/pricing-type.enum.js';

/** The contract's Category. */
export interface CategoryDto {
  code: string;
  nameBn: string;
  nameEn: string;
  hintBn: string | null;
  hintEn: string | null;
  pricingType: PricingType;
  icon: CategoryIcon;
  isActive: boolean;
}
