import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const tokensCss = await readFile(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');

function themeTokens(theme) {
  const match = tokensCss.match(new RegExp(`\\[data-theme-resolved='${theme}'\\]\\s*\\{([^}]*)\\}`));
  assert.ok(match, `Missing ${theme} semantic theme tokens`);
  return Object.fromEntries([...match[1].matchAll(/--([\w-]+):\s*(#[\da-fA-F]{6})/g)].map(([, name, value]) => [name, value]));
}

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/.{2}/g).map(value => parseInt(value, 16) / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first, second) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

for (const theme of ['dark', 'light']) {
  test(`${theme} semantic text and status colours meet WCAG AA contrast`, () => {
    const token = themeTokens(theme);
    const textPairs = [
      ['foreground', 'background'], ['foreground', 'card'], ['card-foreground', 'card'],
      ['popover-foreground', 'popover'], ['muted-foreground', 'background'], ['muted-foreground', 'card'],
      ['muted-foreground', 'muted'], ['primary-foreground', 'primary'],
      ['secondary-foreground', 'secondary'], ['accent-foreground', 'accent'],
      ['success', 'card'], ['warning', 'card'], ['destructive', 'card'], ['information', 'card'],
    ];
    for (const [foreground, background] of textPairs) {
      assert.ok(contrast(token[foreground], token[background]) >= 4.5, `${foreground} on ${background} is below 4.5:1`);
    }
    for (const surface of ['background', 'card']) {
      assert.ok(contrast(token.input, token[surface]) >= 3, `input outline on ${surface} is below 3:1`);
      assert.ok(contrast(token.ring, token[surface]) >= 3, `focus ring on ${surface} is below 3:1`);
    }
    for (const series of ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5']) {
      assert.ok(contrast(token[series], token.background) >= 3, `${series} on the page canvas is below 3:1`);
    }
  });
}
