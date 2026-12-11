export const DEFAULT_NAMES = ['Sophia', 'Alexander', 'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Lucas'];

export const WHEEL_PALETTE = [
  '#ef4444', '#f97316', '#f59e0b', '#10b981', '#06b6d4',
  '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#6366f1'
];

export interface WheelUrlState {
  names: string[];
  duration: number;
  removeOnWin: boolean;
}

export function parseWheelUrl(search: string): WheelUrlState {
  const params = new URLSearchParams(search);
  let names = DEFAULT_NAMES;

  if (params.has('names')) {
    const rawNames = params.get('names') ?? '';
    const parsedNames = rawNames.split(/[,|\n]/u).map(name => name.trim()).filter(Boolean);
    names = parsedNames.length > 0 ? parsedNames : DEFAULT_NAMES;
  }

  let duration = 3;
  if (params.has('time')) {
    const parsedDuration = Number.parseFloat(params.get('time') ?? '');
    if (Number.isFinite(parsedDuration) && parsedDuration >= 0) duration = Math.min(parsedDuration, 30);
  }

  const remove = params.get('remove');
  return { names: [...names], duration, removeOnWin: remove === '1' || remove === 'true' };
}

export function buildWheelUrl(currentUrl: string, state: WheelUrlState): string {
  const url = new URL(currentUrl);
  if (state.names.length > 0) url.searchParams.set('names', state.names.join(','));
  else url.searchParams.delete('names');
  url.searchParams.set('time', state.duration.toString());
  if (state.removeOnWin) url.searchParams.set('remove', '1');
  else url.searchParams.delete('remove');
  return url.toString();
}

export function getWinnerIndex(angle: number, count: number): number {
  if (count <= 0) return -1;
  const circle = 2 * Math.PI;
  const arcSize = circle / count;
  const normalized = ((circle - (angle % circle)) % circle + circle) % circle;
  return Math.floor(normalized / arcSize) % count;
}

export function getTargetAngle(winnerIndex: number, count: number): number {
  if (count <= 0 || winnerIndex < 0 || winnerIndex >= count) throw new RangeError('Winner index must be within the wheel.');
  return (count - winnerIndex - 0.5) * (2 * Math.PI / count);
}

export function chooseWinnerIndex(count: number, random: () => number = Math.random): number {
  if (count <= 0) return -1;
  return Math.min(count - 1, Math.floor(random() * count));
}

export function shuffleNames(names: string[], random: () => number = Math.random): string[] {
  const result = [...names];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function removeFirstName(names: string[], winner: string): string[] {
  const index = names.indexOf(winner);
  if (index === -1) return names;
  return [...names.slice(0, index), ...names.slice(index + 1)];
}
