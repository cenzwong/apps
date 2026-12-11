/** Preserve the original precedence: precise coordinates, map centre, query, place. */
export function convertToAppleMap(input: string): string {
  const url = new URL(input);
  const base = 'https://maps.apple.com/?';
  const precise = input.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (precise) {
    const name = input.match(/\/place\/([^/]+)/);
    const label = name ? decodeURIComponent(name[1].replace(/\+/g, ' ')) : '';
    return `${base}ll=${precise[1]},${precise[2]}${label ? `&q=${encodeURIComponent(label)}` : ''}`;
  }
  const centre = input.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (centre) return `${base}ll=${centre[1]},${centre[2]}`;
  if (url.searchParams.has('q')) return `${base}q=${encodeURIComponent(url.searchParams.get('q') ?? '')}`;
  if (url.pathname.includes('/place/')) {
    const place = decodeURIComponent(url.pathname.split('/place/')[1].split('/')[0]);
    return `${base}q=${encodeURIComponent(place)}`;
  }
  throw new Error('No recognizable location info in Google Maps URL.');
}
