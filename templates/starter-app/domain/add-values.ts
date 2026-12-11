export function addValues(left: number, right: number): number {
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new RangeError('Both values must be finite numbers.');
  }

  return left + right;
}
