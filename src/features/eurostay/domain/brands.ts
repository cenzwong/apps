import ao from '../data/a-and-o.json';
import bb from '../data/bb-hotels.json';
import citizenM from '../data/citizenm.json';
import easyHotel from '../data/easyhotel.json';
import leonardo from '../data/leonardo-hotels.json';
import motelOne from '../data/motel-one.json';
import moxy from '../data/moxy.json';
import nh from '../data/nh-hotels.json';
import premierInn from '../data/premier-inn.json';
import staycity from '../data/staycity.json';
import yotel from '../data/yotel.json';
import zHotels from '../data/z-hotels.json';

export type BrandCategory = 'tech' | 'classic' | 'social';
export type BrandFilter = 'all' | BrandCategory;
export type HotelBrand = {
  name: string;
  category: BrandCategory;
  vibe: string;
  desc: string;
  price: string;
  icon: string;
};

export const hotelBrands: HotelBrand[] = [
  ao, bb, citizenM, easyHotel, leonardo, motelOne, moxy, nh, premierInn, staycity, yotel, zHotels
] as HotelBrand[];

export function filterBrands(brands: HotelBrand[], filter: BrandFilter): HotelBrand[] {
  return filter === 'all' ? brands : brands.filter(brand => brand.category === filter);
}

export const brandFilters: { id: BrandFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'tech', label: 'High-Tech' },
  { id: 'classic', label: 'Classic Value' },
  { id: 'social', label: 'Social / Fun' }
];

export const comparisonRows = [
  { brand: 'Yotel', vibe: 'Futuristic', price: '€€', amenity: 'SmartBeds™', bestFor: 'Solo travellers and tech fans' },
  { brand: 'citizenM', vibe: 'Boutique', price: '€€€', amenity: 'iPad room controls', bestFor: 'Design lovers' },
  { brand: 'Premier Inn', vibe: 'Cosy and reliable', price: '€€', amenity: 'Hypnos beds', bestFor: 'Families and UK stays' },
  { brand: 'easyHotel', vibe: 'No-frills', price: '€', amenity: 'Central locations', bestFor: 'Very tight budgets' },
  { brand: 'Motel One', vibe: 'Design-led', price: '€€', amenity: 'One Lounge bars', bestFor: 'Business and city breaks' }
];
