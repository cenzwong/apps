import { describe, expect, it } from 'vitest';
import { sortApplications } from '../../src/platform/catalogue/sorting';

const applications = [
  { id: 'second', name: 'OptionFlow', updatedAt: '2026-12-09' },
  { id: 'first', name: 'EuroStay', updatedAt: '2026-12-08' },
  { id: 'third', name: 'EV vs Petrol Cost Comparison' }
];

describe('catalogue sorting', () => {
  it('preserves registry order by default', () => {
    expect(sortApplications(applications, 'catalogue').map(app => app.id)).toEqual(['second', 'first', 'third']);
  });

  it('sorts names naturally without changing the source array', () => {
    expect(sortApplications(applications, 'name').map(app => app.id)).toEqual(['first', 'third', 'second']);
    expect(applications.map(app => app.id)).toEqual(['second', 'first', 'third']);
  });

  it('puts newer published dates first and missing dates last', () => {
    expect(sortApplications(applications, 'updated').map(app => app.id)).toEqual(['second', 'first', 'third']);
  });
});
