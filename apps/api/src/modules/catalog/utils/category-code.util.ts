import { categoryCodeFromName } from '@bw/shared';

/** Codes for new categories: stable, upper case ASCII, made from the English name (same rule as the admin preview). */
export const categoryCodeUtil = {
  /** "Copper wire" -> COPPER_WIRE, "Glass (bottles)" -> GLASS_BOTTLES. Null when the name has no letter or digit. */
  fromName: (nameEn: string): string | null => categoryCodeFromName(nameEn),
} as const;
