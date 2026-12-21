import { ChartPanel } from "../src/components/application/data-display";
import { compareEquityLoan, type EquityLoanAssumptions } from "./equityLoan";

const money = (pence: number) =>
	new Intl.NumberFormat("en-GB", {
		style: "currency",
		currency: "GBP",
		maximumFractionDigits: 0,
	}).format(pence / 100);

type Result = NonNullable<ReturnType<typeof compareEquityLoan>>;
type LineKey = "interestSaved" | "redemptionExtra" | "charges" | "net";
type Row = { growth: number; result: Result };
const lines: { key: LineKey; label: string; color: string; dash?: string }[] = [
	{ key: "interestSaved", label: "Mortgage interest saved", color: "var(--chart-1)" },
	{ key: "redemptionExtra", label: "Extra equity redemption due to price change", color: "var(--chart-2)" },
	{ key: "charges", label: "Equity-loan interest and fees", color: "var(--chart-3)", dash: "6 5" },
	{ key: "net", label: "Net advantage of equity loan", color: "var(--chart-4)", dash: "3 3" },
];
function amount(row: Result, key: LineKey) {
	switch (key) {
		case "interestSaved":
			return row.baseInterest - row.equityMortgageInterest;
		case "redemptionExtra":
			return row.redemption - row.advance;
		case "charges":
			return row.equityCharges;
		case "net":
			return row.costDifference;
	}
}
export function EquityLoanChart({
	price,
	deposit,
	loan,
	rate,
	term,
	interestOnly,
	assumptions,
}: {
	price: number;
	deposit: number;
	loan: number;
	rate: number;
	term: number;
	interestOnly: boolean;
	assumptions: EquityLoanAssumptions;
}) {
	const calculate = (growthPct: number) =>
		compareEquityLoan(price, deposit, loan, rate, term, interestOnly, {
			...assumptions,
			growthPct,
		});
	const selected = calculate(assumptions.growthPct);
	if (!selected) return null;
	const breakEven = selected.breakEvenGrowth;
	const plottedBreakEven = breakEven !== null && Number.isFinite(breakEven) && breakEven > -30 && breakEven < 35 ? breakEven : undefined;
	const minGrowth = Math.min(-5, assumptions.growthPct - 1, plottedBreakEven === undefined ? 0 : plottedBreakEven - 1);
	const maxGrowth = Math.max(10, assumptions.growthPct + 1, plottedBreakEven === undefined ? 0 : plottedBreakEven + 1);
	const gridGrowths = Array.from({ length: 41 }, (_, i) => minGrowth + (i / 40) * (maxGrowth - minGrowth));
	const growths = [...new Set([...gridGrowths, assumptions.growthPct, ...(plottedBreakEven === undefined ? [] : [plottedBreakEven])])].sort((a, b) => a - b);
	const rows: Row[] = growths.flatMap((growth) => {
		const result = calculate(growth);
		return result ? [{ growth, result }] : [];
	});
	if (!rows.length) return null;
	const allValues = rows.flatMap((row) => lines.map((line) => amount(row.result, line.key)));
	const low = Math.min(0, ...allValues);
	const high = Math.max(0, ...allValues);
	const pad = Math.max(1, (high - low) * 0.1);
	const yMin = low - pad;
	const yMax = high + pad;
	const left = 82;
	const right = 795;
	const top = 22;
	const bottom = 292;
	const x = (growth: number) => left + ((growth - minGrowth) / (maxGrowth - minGrowth)) * (right - left);
	const y = (value: number) => bottom - ((value - yMin) / (yMax - yMin)) * (bottom - top);
	const ticks = Array.from({ length: 5 }, (_, i) => yMin + (i / 4) * (yMax - yMin));
	const selectedGrowthX = x(assumptions.growthPct);
	const sampleGrowths = [...new Set([-5, 0, 2, 3, 4, 5, 8, assumptions.growthPct])]
		.filter((growth) => growth >= minGrowth && growth <= maxGrowth)
		.sort((a, b) => a - b);
	const samples = sampleGrowths.flatMap((growth) => {
		const result = calculate(growth);
		return result ? [{ growth, result }] : [];
	});
	const interestSaved = amount(selected, "interestSaved");
	const extraRedemption = amount(selected, "redemptionExtra");
	return (
		<ChartPanel
			title="Equity loan · break-even chart"
			description="Same house and deposit, same assumed mortgage rate and voluntary overpayments. Change the inputs above to update all four lines. Positive net advantage favours the equity-loan route."
			summary={`At ${assumptions.growthPct.toFixed(1)}% annual house-price change, the ${(assumptions.horizon / 12).toFixed(1)}-year net ${selected.costDifference >= 0 ? "saving" : "extra cost"} is ${money(Math.abs(selected.costDifference))}. Break-even annual growth: ${breakEven === null ? "not available" : `${breakEven.toFixed(2)}%`}.`}
		>
			<div style={{ overflowX: "auto", minWidth: 0 }}>
				<svg
					className="hbp-chart"
					style={{ width: "100%", minWidth: "640px", maxWidth: "100%", height: "auto" }}
					viewBox="0 0 840 344"
					role="img"
					aria-label={`Mortgage interest saved ${money(interestSaved)}, extra government redemption ${money(extraRedemption)}, loan charges ${money(selected.equityCharges)}, net advantage ${money(selected.costDifference)} at ${assumptions.growthPct}% annual growth. Data table follows.`}
				>
					<title>Mortgage financing versus shared-equity redemption sensitivity</title>
					{ticks.map((value) => (
						<g key={value}>
							<line x1={left} x2={right} y1={y(value)} y2={y(value)} stroke="var(--border)" strokeWidth="1" />
							<text x={left - 12} y={y(value) + 4} textAnchor="end" fill="var(--muted-foreground)">{money(value)}</text>
						</g>
					))}
					{[0, 0.25, 0.5, 0.75, 1].map((part) => {
						const value = minGrowth + part * (maxGrowth - minGrowth);
						return (
							<g key={part}>
								<line x1={x(value)} x2={x(value)} y1={bottom} y2={bottom + 6} stroke="var(--muted-foreground)" />
								<text x={x(value)} y={bottom + 25} fill="var(--muted-foreground)" textAnchor="middle">{value.toFixed(1)}%</text>
							</g>
						);
					})}
					<line x1={left} x2={right} y1={y(0)} y2={y(0)} stroke="var(--foreground)" strokeWidth="1.5" strokeDasharray="2 4" />
					{lines.map((line) => (
						<polyline
							key={line.key}
							fill="none"
							stroke={line.color}
							strokeWidth={line.key === "net" ? 3.5 : 2.5}
							strokeDasharray={line.dash}
							strokeLinejoin="round"
							points={rows.map((row) => `${x(row.growth)},${y(amount(row.result, line.key))}`).join(" ")}
						/>
					))}
					{plottedBreakEven !== undefined && (
						<g>
							<line x1={x(plottedBreakEven)} x2={x(plottedBreakEven)} y1={top} y2={bottom} stroke="var(--muted-foreground)" strokeDasharray="5 5" />
							<text x={x(plottedBreakEven)} y={top - 6} textAnchor="middle" fill="var(--muted-foreground)">Break even</text>
						</g>
					)}
					<line x1={selectedGrowthX} x2={selectedGrowthX} y1={top} y2={bottom} stroke="var(--primary)" strokeDasharray="3 4" />
					{lines.map((line) => (
						<circle key={line.key} cx={selectedGrowthX} cy={y(amount(selected, line.key))} r="5" fill={line.color} stroke="var(--card)" strokeWidth="2">
							<title>{line.label}: {money(amount(selected, line.key))}</title>
						</circle>
					))}
					<text x={(left + right) / 2} y="340" textAnchor="middle" fill="var(--muted-foreground)">Assumed annual property value change</text>
				</svg>
			</div>
			<div className="hbp-equity-legend">
				{lines.map((line) => (
					<span key={line.key} className="hbp-equity-legend-item">
						<span aria-hidden="true" style={{ display: "inline-block", width: 24, borderTop: `3px ${line.dash ? "dashed" : "solid"} ${line.color}`, flexShrink: 0 }} />
						{line.label}
					</span>
				))}
			</div>
			<div className="hbp-cards">
				<div><small>Mortgage interest saved</small><strong>{money(interestSaved)}</strong></div>
				<div><small>Extra equity redemption from price change</small><strong>{money(extraRedemption)}</strong></div>
				<div><small>Equity interest and fees</small><strong>{money(selected.equityCharges)}</strong></div>
				<div><small>Net equity-loan advantage</small><strong>{money(selected.costDifference)}</strong></div>
			</div>
			<div className="hbp-table-scroll">
				<table>
					<caption>House-price growth sensitivity (illustrations, not forecasts)</caption>
					<thead><tr><th>Annual growth</th><th>Mortgage interest saved</th><th>Extra equity redemption</th><th>Loan charges</th><th>Net advantage</th></tr></thead>
					<tbody>
						{samples.map((row) => (
							<tr key={row.growth} aria-current={row.growth === assumptions.growthPct ? "true" : undefined}>
								<th>{row.growth.toFixed(1)}%</th>
								<td>{money(amount(row.result, "interestSaved"))}</td>
								<td>{money(amount(row.result, "redemptionExtra"))}</td>
								<td>{money(amount(row.result, "charges"))}</td>
								<td>{money(amount(row.result, "net"))}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<details className="hbp-equity-formulas">
				<summary>Calculation formulas and live figures</summary>
				<p>All values use the same comparison period; the two mortgages have identical initial deposit, rate, term and requested extra repayments. Mortgage overpayments reduce principal and shorten the term. Their cash cost is not mistaken for interest savings.</p>
				<dl>
					<dt>Mortgage principal</dt>
					<dd><code>Normal = price − deposit (+ any financed fees); Equity = Normal − advance</code><div>{money(loan)} versus {money(loan - selected.advance)}; advance = {money(selected.advance)}.</div></dd>
					<dt>Regular mortgage instalment</dt>
					<dd><code>M = L × r / (1 − (1 + r)^(-n)); r = annual rate / 1200</code><div>Rate = {selected.effectiveRate.toFixed(2)}%; term = {term} months. Interest-only loans use <code>M = L × r</code>.</div></dd>
					<dt>Monthly interest and overpayments</dt>
					<dd><code>Interest(t) = outstanding balance(t−1) × r; new balance = previous balance + interest − regular payment − extra payment</code><div>Mortgage interest: {money(selected.baseInterest)} normal versus {money(selected.equityMortgageInterest)} equity. Total actual extra principal paid: {money(selected.baseExtraPayments)} normal versus {money(selected.equityExtraPayments)} equity.</div></dd>
					<dt>Future property value</dt>
					<dd><code>V = price × (1 + annual growth / 100)^(months / 12)</code><div>{money(price)} × (1 + {assumptions.growthPct / 100})^({assumptions.horizon}/12) = {money(selected.futureValue)}.</div></dd>
					<dt>Equity redemption</dt>
					<dd><code>Redemption = future property value × redemption share / 100</code><div>{money(selected.redemption)} − original advance {money(selected.advance)} = {money(extraRedemption)} additional redemption.</div></dd>
					<dt>Equity interest and fees</dt>
					<dd><code>Charges = upfront fee + Σ(monthly fees + annual equity rate × original advance / 12, after interest-free period)</code><div>{money(selected.equityCharges)} over {assumptions.horizon} months; interest-free for {assumptions.interestFreeMonths} months.</div></dd>
					<dt>Net saving and break-even</dt>
					<dd><code>Net = (normal mortgage interest − equity mortgage interest) − equity charges − (redemption − advance)</code><div>{money(interestSaved)} − {money(selected.equityCharges)} − {money(extraRedemption)} = {money(selected.costDifference)}.</div><code>Break-even growth = [(interest saved − charges + advance) / (price × redemption share / 100)]^(12 / months) − 1</code><div>{breakEven === null ? "No finite break-even with these inputs." : `${breakEven.toFixed(2)}% annual growth (multiply by 100 for percentage).`}</div></dd>
				</dl>
				<p>Excluded: lender overpayment caps/ERC penalties, time value of cash, possible refinancing, valuation and legal fees, deposit investment returns, differing mortgage products/rates and any unconfirmed scheme terms. Loan interest is paid separately and does not amortise the government equity share.</p>
			</details>
		</ChartPanel>
	);
}
