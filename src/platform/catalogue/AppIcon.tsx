import {
  BatteryCharging, BedDouble, Briefcase, Calculator, CarFront, ChartNoAxesColumn,
  ChartNoAxesCombined, ChefHat, CircleDollarSign, Compass, FlaskConical, Fuel,
  Gauge, Heart, House, LayoutGrid, MapPinned, Plane, QrCode, ServerCog, Settings,
  Shuffle, Soup, Utensils, Wrench, type LucideIcon
} from 'lucide-react';

const appIcons: Record<string, LucideIcon> = {
  'car-front': CarFront,
  'circle-dollar-sign': CircleDollarSign,
  house: House,
  settings: Settings,
  wrench: Wrench,
  plane: Plane,
  heart: Heart,
  briefcase: Briefcase,
  'flask-conical': FlaskConical,
  utensils: Utensils,
  'battery-charging': BatteryCharging,
  gauge: Gauge,
  fuel: Fuel,
  'map-pinned': MapPinned,
  'chart-no-axes-column': ChartNoAxesColumn,
  'server-cog': ServerCog,
  'layout-grid': LayoutGrid,
  'qr-code': QrCode,
  shuffle: Shuffle,
  'chart-no-axes-combined': ChartNoAxesCombined,
  calculator: Calculator,
  'bed-double': BedDouble,
  'bowl-food': Soup,
  'chef-hat': ChefHat
};

export const categoryIcons: Record<string, LucideIcon> = {
  transport: CarFront,
  finance: CircleDollarSign,
  property: House,
  engineering: Settings,
  utilities: Wrench,
  travel: Plane,
  'food-lifestyle': Utensils,
  'uk-living': House,
  productivity: Briefcase,
  experiments: FlaskConical
};

export function AppIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = appIcons[name ?? ''] ?? Compass;
  return <Icon className={className} aria-hidden="true" focusable="false" strokeWidth={1.7} />;
}

export function CategoryIcon({ id, className }: { id: string; className?: string }) {
  const Icon = categoryIcons[id] ?? Utensils;
  return <Icon className={className} aria-hidden="true" focusable="false" strokeWidth={1.7} />;
}
