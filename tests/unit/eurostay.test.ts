import { describe, expect, it } from 'vitest';
import { brandFilters, filterBrands, hotelBrands } from '../../src/features/eurostay/domain/brands';

describe('EuroStay brand catalogue', () => {
  it('includes each published JSON brand exactly once', () => {
    expect(hotelBrands).toHaveLength(12);
    expect(new Set(hotelBrands.map(brand => brand.name)).size).toBe(hotelBrands.length);
  });

  it('filters by the three existing experience types', () => {
    expect(brandFilters.map(item => item.id)).toEqual(['all', 'tech', 'classic', 'social']);
    expect(filterBrands(hotelBrands, 'tech').map(brand => brand.name)).toEqual(['citizenM', 'Yotel', 'Z Hotels']);
    expect(filterBrands(hotelBrands, 'classic')).toHaveLength(6);
    expect(filterBrands(hotelBrands, 'social')).toHaveLength(3);
  });
});
