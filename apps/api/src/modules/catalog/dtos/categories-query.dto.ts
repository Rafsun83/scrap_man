import { z } from 'zod';

/** Query of GET /categories: removed categories too when includeRemoved=true (for names in history). */
export const categoriesQueryDto = z.object({
  includeRemoved: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});

export type CategoriesQueryDto = z.infer<typeof categoriesQueryDto>;
