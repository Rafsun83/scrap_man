import { describe, expect, it } from 'vitest';
import { categoryCodeUtil } from './category-code.util.js';

describe('categoryCodeUtil.fromName', () => {
  it('joins words with underscores in upper case', () => {
    expect(categoryCodeUtil.fromName('Copper wire')).toBe('COPPER_WIRE');
    expect(categoryCodeUtil.fromName('  Glass (bottles) ')).toBe('GLASS_BOTTLES');
    expect(categoryCodeUtil.fromName('Café tins')).toBe('CAFE_TINS');
  });

  it('keeps at most 30 characters without a trailing underscore', () => {
    expect(categoryCodeUtil.fromName('Old steel almirah and other heavy furniture')).toBe('OLD_STEEL_ALMIRAH_AND_OTHER_HE');
    expect(categoryCodeUtil.fromName('abcdefghijklmnopqrstuvwxyzabc d')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZABC');
  });

  it('is null without a letter or digit', () => {
    expect(categoryCodeUtil.fromName('লোহা')).toBeNull();
    expect(categoryCodeUtil.fromName('---')).toBeNull();
  });
});
