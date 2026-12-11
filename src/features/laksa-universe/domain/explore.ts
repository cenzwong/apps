import { dishes, familyInfo, type LaksaDish, type LaksaFamily } from './data';

export type LaksaFilters = { query: string; family: 'all' | LaksaFamily; region: string };
export type TasteProfile = Record<keyof LaksaDish['taste'], number>;

export function matchesLaksaFilters(dish: LaksaDish, filters: LaksaFilters): boolean {
  const query = filters.query.trim().toLocaleLowerCase();
  const haystack = [dish.name, dish.origin, dish.broth, dish.noodle, dish.toppings, dish.desc, familyInfo[dish.family]].join(' ').toLocaleLowerCase();
  return (!query || haystack.includes(query)) && (filters.family === 'all' || dish.family === filters.family) && (filters.region === 'all' || dish.region === filters.region);
}

export function recommendLaksa(profile: TasteProfile) {
  return dishes.map(dish => {
    const distance = (Object.keys(profile) as (keyof TasteProfile)[]).reduce((sum, key) => sum + (dish.taste[key] - profile[key]) ** 2, 0);
    return { dish, distance, score: Math.max(0, Math.round((1 - distance / 125) * 100)) };
  }).sort((a, b) => a.distance - b.distance).slice(0, 3);
}
