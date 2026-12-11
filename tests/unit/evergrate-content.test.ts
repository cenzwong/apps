import { describe, expect, it } from 'vitest';
import { coupons, ingredientGroups, recipes } from '../../src/features/evergrate/domain/content';
import { illustrationDataUri } from '../../src/features/evergrate/domain/illustrations';

describe('evergrate Cantonese guide', () => {
  it('retains the three ingredient groups and five recipes', () => {
    expect(ingredientGroups.map(group => group.title)).toEqual(['蔬菜', '水果', '其他']);
    expect(recipes.map(recipe => recipe.name)).toEqual(['南瓜湯', '薯蓉／薯仔蓉', '紅蘿蔔鹹撻', '泰式咖喱（豆腐版）', '德式香料薑餅（盤焗）']);
    expect(recipes.every(recipe => recipe.ingredients.length && recipe.method.length)).toBe(true);
  });

  it('keeps local illustrations deterministic and marks the historical coupon set', () => {
    expect(illustrationDataUri('hero', 'hero')).toMatch(/^data:image\/svg\+xml;charset=utf-8,/);
    expect(illustrationDataUri('hero', 'hero')).toBe(illustrationDataUri('hero', 'hero'));
    expect(coupons.map(coupon => coupon.id)).toEqual(['5off', 'pro5']);
  });
});
