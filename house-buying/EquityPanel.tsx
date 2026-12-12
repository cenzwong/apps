import {
	defaultEquity,
	projectEquity,
	validEquity,
	type EquityAssumptions,
} from "./equity";
const money = (n: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		n / 100,
	);
export function EquityPanel({
	value,
	onChange,
	price,
	loan,
	rate,
	term,
	interestOnly,
}: {
	value?: EquityAssumptions;
	onChange: (x: EquityAssumptions) => void;
	price: number;
	loan: number;
	rate: number;
	term: number;
	interestOnly: boolean;
}) {
	const a = value || defaultEquity;
	const result = projectEquity(price, loan, rate, term, interestOnly, a);
	const field = (
		label: string,
		key: keyof EquityAssumptions,
		pence = false,
		min = 0,
		max?: number,
		step = "1",
	) => (
		<label>
			{label}
			<input
				type="number"
				min={min}
				max={max}
				step={step}
				value={a[key] / (pence ? 100 : 1)}
				onChange={(e) => {
					const n = Number(e.target.value) * (pence ? 100 : 1);
					const next = { ...a, [key]: pence ? Math.round(n) : n };
					if (validEquity(next)) onChange(next);
				}}
			/>
		</label>
	);
	return (
		<section className="hbp-panel">
			<h3>Illustrative equity and sale proceeds</h3>
			<p>
				These are user-controlled scenarios, not a prediction of property
				values. Mortgage balance assumes the current rate remains constant and
				no additional repayments; fees and other debt are your estimates.
			</p>
			<div className="hbp-grid">
				{field("Years", "years", false, 0, 50)}
				{field(
					"Annual property value change (%)",
					"growthPct",
					false,
					-99.9,
					100,
					"0.1",
				)}
				{field(
					"Other secured debt (£)",
					"otherDebt",
					true,
					0,
					undefined,
					"0.01",
				)}
				{field("Selling cost (%)", "sellingPct", false, 0, 100, "0.1")}
				{field(
					"Fixed selling cost (£)",
					"sellingFixed",
					true,
					0,
					undefined,
					"0.01",
				)}
				{field(
					"Early repayment charge (£)",
					"earlyRepaymentCharge",
					true,
					0,
					undefined,
					"0.01",
				)}
			</div>
			{result ? (
				<p>
					Illustrative value: {money(result.value)}; mortgage balance:{" "}
					{money(result.balance)}; equity after other secured debt:{" "}
					{money(result.equity)}
					{result.equity < 0 ? " (negative equity)" : ""}. Estimated net sale
					proceeds after selling costs and entered charge:{" "}
					{money(result.netSale)}.
				</p>
			) : (
				<p>
					The estimate is unavailable: an interest-only loan beyond its term
					requires an explicit repayment plan, or the growth assumption exceeds
					the supported range.
				</p>
			)}
		</section>
	);
}
