import { categories } from '../test/render';
import { rateRows } from './RateBoard';

describe('rateRows', () => {
  it('lists active categories in order and leaves removed ones out', () => {
    const withRemoved = [...categories, { code: 'PLASTIC', nameBn: 'প্লাস্টিক', nameEn: 'Plastic', pricingType: 'PER_KG' as const, icon: 'bottle' as const, isActive: false }];
    const rows = rateRows(withRemoved, [{ categoryCode: 'IRON', ratePerKg: 50, changeFromYesterday: 2 }], 'en', 'On inspection');
    expect(rows.map((r) => r.code)).toEqual(['IRON', 'NEWSPAPER', 'ELECTRONICS']);
    expect(rows[0]).toMatchObject({ name: 'Iron', ratePerKg: 50, change: 2 });
    expect(rows[2]).toMatchObject({ price: 'On inspection', onInspection: true });
  });
});
