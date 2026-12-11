/** Amounts are integer pence. Calculations use unrounded floating-point pence. */
export function mortgage(loan: number, rate: number, months: number, interestOnly = false) {
  if (!Number.isSafeInteger(loan) || loan < 0 || !Number.isFinite(rate) || rate < 0 || !Number.isInteger(months) || months < 1) throw new Error('Invalid mortgage assumptions');
  const r = rate / 1200;
  const payment = interestOnly ? loan * r : r === 0 ? loan / months : loan * r / (1 - (1 + r) ** -months);
  let balance = loan;
  let interest = 0;
  const annual: { month: number; balance: number; interest: number }[] = [];
  for (let m = 1; m <= months; m++) {
    const charge = balance * r;
    interest += charge;
    if (!interestOnly) balance = Math.max(0, balance - Math.min(balance, Math.max(0, payment - charge)));
    if (m % 12 === 0 || m === months) annual.push({ month: m, balance, interest });
  }
  return { payment, balance, interest, annual };
}
export function sdlt(price: number, firstTime: boolean) {
  if (!Number.isSafeInteger(price) || price < 0) throw new Error('Invalid price');
  if (firstTime && price <= 50_000_000) return Math.max(0, price - 30_000_000) * 0.05;
  const bands = [[12_500_000, 0], [25_000_000, .02], [92_500_000, .05], [150_000_000, .10], [Infinity, .12]];
  let previous = 0, tax = 0;
  for (const [limit, rate] of bands) { tax += Math.max(0, Math.min(price, limit) - previous) * rate; previous = limit; }
  return tax;
}
export function cashflow(price: number, deposit: number, fee: number, exchangePct: number, credit: 'exchange'|'completion'|'none'|'unknown') {
  const exchange = price * exchangePct / 100;
  const shortfall = Math.max(0, exchange - deposit);
  if (credit === 'unknown' || (credit === 'exchange' && fee > exchange) || (credit === 'completion' && fee > Math.max(0, deposit - exchange))) return { exchange, shortfall, exchangeDue: null, completionDue: null };
  return { exchange, shortfall, exchangeDue: Math.max(0, exchange - (credit === 'exchange' ? fee : 0)), completionDue: Math.max(0, deposit - exchange - (credit === 'completion' ? fee : 0)) };
}
export function addDays(date: string, days: number): string | null {
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) return null;
  const d = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(d.valueOf()) || d.toISOString().slice(0, 10) !== date) return null;
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function lisa(first: string, withdrawal: string, price: number, eligible: boolean | null, amount: number) {
  if (!addDays(first, 0) || !addDays(withdrawal, 0) || eligible === null) return { status: 'Needs confirmation', net: null };
  const [year, month, day] = first.split('-').map(Number);
  const anniversary = new Date(Date.UTC(year + 1, month - 1, day));
  if (withdrawal < anniversary.toISOString().slice(0, 10) || !eligible) return { status: 'Not confirmed eligible; excluded from funds', net: null };
  const charge = price <= 45_000_000 ? 0 : withdrawal >= '2026-10-29' ? .2 : .25;
  return { status: charge ? `${charge * 100}% charge on gross withdrawal` : 'Potentially charge-free, subject to provider confirmation', net: amount * (1 - charge) };
}
