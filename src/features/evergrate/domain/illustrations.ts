export type IllustrationScene =
  | 'hero' | 'veg' | 'fruit' | 'misc' | 'how' | 'pumpkin' | 'mash' | 'tart'
  | 'thai' | 'lebkuchen' | 'dip' | 'coupon1' | 'coupon2' | 'qr-ig';

const labels: Record<IllustrationScene, string> = {
  hero: 'evergrate', veg: '蔬菜', fruit: '水果', misc: '其他', how: '點用', pumpkin: '南瓜湯',
  mash: '薯蓉', tart: '紅蘿蔔撻', thai: '泰式咖喱', lebkuchen: '香料薑餅', dip: 'Dip & 焗盤',
  coupon1: '優惠券', coupon2: '禮品套裝', 'qr-ig': 'Instagram'
};
const cache = new Map<string, string>();

function escapeXmlText(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function hash(input: string) {
  let value = 2166136261;
  for (let index = 0; index < input.length; index++) {
    value ^= input.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

function randomGenerator(seed: number) {
  let state = seed;
  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function illustrationDataUri(scene: IllustrationScene, size: 'hero' | 'tile' | 'side' = 'tile') {
  const key = `${scene}:${size}`;
  const existing = cache.get(key);
  if (existing) return existing;
  const width = size === 'hero' ? 1100 : size === 'side' ? 900 : 700;
  const height = size === 'hero' ? 600 : size === 'side' ? 520 : 420;
  const rand = randomGenerator(hash(key));
  const accent = '#62DCC0';
  const blue = '#60A5FA';
  const bubbles = Array.from({ length: 16 }, () => {
    const x = Math.round(rand() * width);
    const y = Math.round(rand() * height);
    const radius = Math.round(20 + rand() * 82);
    const opacity = (0.07 + rand() * 0.12).toFixed(3);
    return `<circle cx="${x}" cy="${y}" r="${radius}" fill="${rand() > .5 ? accent : blue}" opacity="${opacity}"/>`;
  }).join('');
  const produce = Array.from({ length: 8 }, () => {
    const x = Math.round(width * (.14 + rand() * .72));
    const y = Math.round(height * (.24 + rand() * .5));
    const w = Math.round(24 + rand() * 54);
    const h = Math.round(w * (.65 + rand() * .4));
    const colour = scene === 'fruit' ? (rand() > .5 ? '#FB7185' : '#FBBF24') : scene === 'misc' ? (rand() > .5 ? '#A78BFA' : accent) : (rand() > .5 ? '#84CC16' : '#F59E0B');
    return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${colour}" opacity=".35" stroke="#E8EDF5" stroke-opacity=".55"/><circle cx="${x + w * .72}" cy="${y + h * .35}" r="${h * .24}" fill="${colour}" opacity=".55"/></g>`;
  }).join('');

  let subject = `<g transform="translate(${width * .52} ${height * .57})"><ellipse rx="${width * .29}" ry="${height * .25}" fill="#E8EDF5" fill-opacity=".06" stroke="#E8EDF5" stroke-opacity=".75" stroke-width="3"/><ellipse rx="${width * .21}" ry="${height * .17}" fill="none" stroke="${accent}" stroke-opacity=".7" stroke-width="3"/><path d="M ${-width * .12} 0 Q 0 ${-height * .09} ${width * .13} 0 M ${-width * .1} ${height * .05} Q 0 ${height * .13} ${width * .1} ${height * .05}" fill="none" stroke="${blue}" stroke-width="4" stroke-linecap="round"/></g>`;
  if (scene === 'veg' || scene === 'fruit' || scene === 'misc') subject = produce;
  if (scene === 'how') subject = [0, 1, 2].map(index => {
    const x = width * (.13 + index * .27);
    return `<g><rect x="${x}" y="${height * .28}" width="${width * .22}" height="${height * .38}" rx="18" fill="#E8EDF5" fill-opacity=".06" stroke="#E8EDF5" stroke-opacity=".38"/><circle cx="${x + 34}" cy="${height * .28 + 34}" r="16" fill="${index === 1 ? accent : blue}" fill-opacity=".35" stroke="#E8EDF5" stroke-opacity=".6"/><text x="${x + 34}" y="${height * .28 + 40}" text-anchor="middle" fill="#E8EDF5" font-size="16" font-weight="800">${index + 1}</text><text x="${x + width * .11}" y="${height * .49}" text-anchor="middle" fill="#E8EDF5" font-size="16" font-weight="700">${['濕料先弄濕', '打圈磨', '用刷掃落嚟'][index]}</text></g>`;
  }).join('');
  if (['pumpkin', 'mash', 'tart', 'thai', 'lebkuchen', 'dip'].includes(scene)) {
    subject = `<g transform="translate(${width * .52} ${height * .59})"><path d="M ${-width * .22} ${-height * .03} Q 0 ${height * .22} ${width * .22} ${-height * .03} Z" fill="#E8EDF5" fill-opacity=".08" stroke="#E8EDF5" stroke-opacity=".78" stroke-width="3"/><path d="M ${-width * .19} ${-height * .02} Q 0 ${height * .15} ${width * .19} ${-height * .02}" fill="none" stroke="${scene === 'mash' || scene === 'thai' ? blue : accent}" stroke-width="5"/><text x="0" y="${height * .15}" text-anchor="middle" fill="#E8EDF5" fill-opacity=".84" font-size="${Math.max(16, Math.round(width / 34))}" font-weight="700">${escapeXmlText(labels[scene])}</text></g>`;
  }
  if (scene === 'coupon1' || scene === 'coupon2') {
    const code = scene === 'coupon1' ? '5off' : 'pro5';
    subject = `<g transform="translate(${width * .12} ${height * .15})"><rect width="${width * .76}" height="${height * .68}" rx="20" fill="#E8EDF5" fill-opacity=".06" stroke="#E8EDF5" stroke-opacity=".4"/><text x="${width * .38}" y="${height * .28}" text-anchor="middle" fill="${accent}" font-size="30" font-weight="900">€5 OFF</text><text x="${width * .38}" y="${height * .42}" text-anchor="middle" fill="#E8EDF5" font-size="17" font-weight="700">CODE: ${code}</text><text x="${width * .38}" y="${height * .57}" text-anchor="middle" fill="#E8EDF5" fill-opacity=".65" font-size="12">06.04.2026</text></g>`;
  }
  if (scene === 'qr-ig') {
    const cell = 15;
    const offset = (width - cell * 13) / 2;
    const cells = Array.from({ length: 13 * 13 }, (_, index) => {
      const x = index % 13;
      const y = Math.floor(index / 13);
      const finder = (x < 3 && y < 3) || (x > 9 && y < 3) || (x < 3 && y > 9);
      return finder || rand() > .7 ? `<rect x="${offset + x * cell}" y="${height * .2 + y * cell}" width="13" height="13" fill="#E8EDF5" fill-opacity=".8"/>` : '';
    }).join('');
    subject = `<g><rect x="${offset - 12}" y="${height * .2 - 12}" width="${cell * 13 + 24}" height="${cell * 13 + 24}" rx="14" fill="#E8EDF5" fill-opacity=".04" stroke="#E8EDF5" stroke-opacity=".35"/>${cells}<text x="${width / 2}" y="${height * .8}" text-anchor="middle" fill="#E8EDF5" fill-opacity=".7" font-size="14">Instagram · 示意圖</text></g>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="base" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#202936"/><stop offset="1" stop-color="#10141B"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#base)"/><g>${bubbles}</g><rect x="10" y="10" width="${width - 20}" height="${height - 20}" rx="20" fill="none" stroke="#E8EDF5" stroke-opacity=".16"/><text x="24" y="38" fill="#E8EDF5" fill-opacity=".74" font-size="17" font-weight="700">${escapeXmlText(labels[scene])}</text>${subject}</svg>`;
  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  cache.set(key, uri);
  return uri;
}
