import { describe, expect, it } from 'vitest';
import { dishes } from '../../src/features/laksa-universe/domain/data';
import { matchesLaksaFilters, recommendLaksa } from '../../src/features/laksa-universe/domain/explore';

describe('Laksa Universe source catalogue', () => {
  it('retains all legacy dishes and unique IDs', () => {
    expect(dishes).toHaveLength(27);
    expect(new Set(dishes.map(dish => dish.id)).size).toBe(dishes.length);
  });

  it('filters by Cantonese family and source-language search text', () => {
    expect(dishes.filter(dish => matchesLaksaFilters(dish, { query: '', family: 'asam', region: 'all' })).map(dish => dish.id)).toEqual(['asam', 'laksa-utara', 'perlis']);
    expect(dishes.filter(dish => matchesLaksaFilters(dish, { query: 'Johor', family: 'all', region: 'all' })).map(dish => dish.id)).toEqual(['johor']);
  });

  it('ranks the Hong Kong preset the same as the original taste distances', () => {
    expect(recommendLaksa({ sour: 1, coconut: 5, spice: 4, fish: 3, herb: 3 }).slice(0, 3).map(item => item.dish.id)).toEqual(['curry-laksa', 'katong', 'nyonya']);
    expect(recommendLaksa({ sour: 1, coconut: 5, spice: 4, fish: 3, herb: 3 })[0].score).toBe(100);
  });
});
