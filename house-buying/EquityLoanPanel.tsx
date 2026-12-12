import { Button } from "../src/components/ui/button";
import {
	compareEquityLoan,
	defaultEquityLoan,
	validEquityLoan,
	type EquityLoanAssumptions,
	type EquityLoanSegment,
} from "./equityLoan";
const money = (n: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		n / 100,
	);
const id = () =>
	globalThis.crypto?.randomUUID?.() ||
	`${Date.now()}-${Math.random().toString(36).slice(2)}`;
export function EquityLoanPanel({
	value,
	onChange,
	price,
	deposit,
	loan,
	rate,
	term,
	interestOnly,
}: {
	value?: EquityLoanAssumptions;
	onChange: (v: EquityLoanAssumptions) => void;
	price: number;
	deposit: number;
	loan: number;
	rate: number;
	term: number;
	interestOnly: boolean;
}) {
	const a = value || { ...defaultEquityLoan, horizon: Math.min(60, term) };
	const result = compareEquityLoan(
		price,
		deposit,
		loan,
		rate,
		term,
		interestOnly,
		a,
	);
	const change = (patch: Partial<EquityLoanAssumptions>) => {
		const next = { ...a, ...patch };
		if (validEquityLoan(next)) onChange(next);
	};
	const field = (
		label: string,
		key:
			| "fractionPct"
			| "redemptionPct"
			| "interestFreeMonths"
			| "horizon"
			| "growthPct"
			| "upfrontFee",
		pence = false,
		step = "1",
	) => (
		<label>
			{label}
			<input
				type="number"
				step={step}
				value={a[key] / (pence ? 100 : 1)}
				onChange={(e) => {
					const n = Number(e.target.value) * (pence ? 100 : 1);
					change({ [key]: pence ? Math.round(n) : n });
				}}
			/>
		</label>
	);
	const editSegment = (index: number, patch: Partial<EquityLoanSegment>) =>
		change({
			segments: a.segments.map((segment, i) =>
				i === index ? { ...segment, ...patch } : segment,
			),
		});
	const growths = [...new Set([-5, 0, 5, 10, a.growthPct])].sort(
		(x, y) => x - y,
	);
	const sensitivity = growths
		.map((growth) => ({
			growth,
			result: compareEquityLoan(
				price,
				deposit,
				loan,
				rate,
				term,
				interestOnly,
				{ ...a, growthPct: growth },
			),
		}))
		.filter((x) => x.result !== null);
	const values = sensitivity.map((x) => x.result!.costDifference);
	const lo = Math.min(0, ...values),
		hi = Math.max(1, ...values),
		range = hi - lo || 1;
	return (
		<section className="hbp-panel">
			<h3>Generic equity-loan comparison</h3>
			<p>
				This is a user-defined illustration, not a statement that any government
				or other scheme is open or that you qualify. It assumes the equity
				advance reduces the mortgage, interest is charged on the original
				advance, fees are paid monthly, and redemption is a user-entered share
				of the property’s future value. It does not model scheme-specific rules
				or changing mortgage rates.
			</p>
			<label className="hbp-check">
				<input
					type="checkbox"
					checked={a.enabled}
					onChange={(e) => change({ enabled: e.target.checked })}
				/>{" "}
				Enable generic comparison
			</label>
			{a.enabled && (
				<>
					<div className="hbp-grid">
						{field("Equity advance (% of price)", "fractionPct", false, "0.1")}
						{field(
							"Redemption share of value (%)",
							"redemptionPct",
							false,
							"0.1",
						)}
						{field("Interest-free months", "interestFreeMonths")}
						{field("Comparison horizon (months)", "horizon")}
						{field(
							"Annual property value change (%)",
							"growthPct",
							false,
							"0.1",
						)}
						{field("Upfront equity-loan fee (£)", "upfrontFee", true, "0.01")}
					</div>
					<h4>Interest and fee schedule</h4>
					<p>
						Rate segments apply from their start month until the next segment.
						The first segment must start in month 1. Interest is suppressed
						during the stated interest-free period; monthly fees still apply.
					</p>
					{a.segments.map((segment, index) => (
						<fieldset className="hbp-fieldset" key={segment.id}>
							<legend>Schedule segment {index + 1}</legend>
							<div className="hbp-grid">
								<label>
									Start month
									<input
										type="number"
										min="1"
										max="1200"
										value={segment.startMonth}
										disabled={segment.startMonth === 1}
										onChange={(e) =>
											editSegment(index, { startMonth: Number(e.target.value) })
										}
									/>
								</label>
								<label>
									Annual interest rate (%)
									<input
										type="number"
										min="0"
										max="1000"
										step="0.01"
										value={segment.annualRate}
										onChange={(e) =>
											editSegment(index, { annualRate: Number(e.target.value) })
										}
									/>
								</label>
								<label>
									Monthly fee (£)
									<input
										type="number"
										min="0"
										step="0.01"
										value={segment.monthlyFee / 100}
										onChange={(e) =>
											editSegment(index, {
												monthlyFee: Math.round(Number(e.target.value) * 100),
											})
										}
									/>
								</label>
							</div>
							{segment.startMonth !== 1 && (
								<Button
									onClick={() =>
										change({
											segments: a.segments.filter((_, i) => i !== index),
										})
									}
								>
									Remove segment
								</Button>
							)}
						</fieldset>
					))}
					<Button
						onClick={() => {
							const used = new Set(a.segments.map((s) => s.startMonth));
							let month = 2;
							while (used.has(month) && month < 1200) month++;
							if (!used.has(month))
								change({
									segments: [
										...a.segments,
										{
											id: id(),
											startMonth: month,
											annualRate: 0,
											monthlyFee: 0,
										},
									],
								});
						}}
					>
						Add rate segment
					</Button>
					{result ? (
						<>
							<div className="hbp-table-scroll">
								<table>
									<caption>Same-horizon comparison</caption>
									<thead>
										<tr>
											<th>Measure</th>
											<th>Mortgage only</th>
											<th>Mortgage plus equity loan</th>
										</tr>
									</thead>
									<tbody>
										<tr>
											<th>Mortgage payments</th>
											<td>{money(result.basePayments)}</td>
											<td>{money(result.equityPayments)}</td>
										</tr>
										<tr>
											<th>Mortgage interest</th>
											<td>{money(result.baseInterest)}</td>
											<td>{money(result.equityMortgageInterest)}</td>
										</tr>
										<tr>
											<th>Mortgage balance</th>
											<td>{money(result.baseBalance)}</td>
											<td>{money(result.equityBalance)}</td>
										</tr>
										<tr>
											<th>Equity-loan fees and interest</th>
											<td>Not applicable</td>
											<td>{money(result.equityCharges)}</td>
										</tr>
										<tr>
											<th>Equity redemption at horizon</th>
											<td>Not applicable</td>
											<td>{money(result.redemption)}</td>
										</tr>
									</tbody>
								</table>
							</div>
							<p>
								Initial equity advance: {money(result.advance)}; assumed
								property value: {money(result.futureValue)}. Mortgage-only
								interest minus the equity-loan financing cost is{" "}
								{money(result.costDifference)}; a positive figure favours the
								equity-loan assumptions. The cost includes redemption above or
								below the original advance and the entered fees.
							</p>
							<p>
								{result.breakEvenGrowth === null
									? "No finite break-even growth is available for these assumptions."
									: `Illustrative break-even annual growth: ${result.breakEvenGrowth.toFixed(2)}%.`}{" "}
								Future values, charges and terms are uncertain.
							</p>
							{sensitivity.length > 1 && (
								<>
									<svg
										viewBox="0 0 600 180"
										className="hbp-chart"
										role="img"
										aria-label="Financing cost difference at several assumed annual property growth rates; values are in the table below"
									>
										<line
											x1="30"
											y1={150 - ((0 - lo) / range) * 120}
											x2="570"
											y2={150 - ((0 - lo) / range) * 120}
											stroke="var(--border)"
										/>
										<polyline
											fill="none"
											stroke="var(--chart-1)"
											strokeWidth="3"
											points={sensitivity
												.map(
													(row, i) =>
														`${30 + (i * 540) / (sensitivity.length - 1)},${150 - ((row.result!.costDifference - lo) / range) * 120}`,
												)
												.join(" ")}
										/>
									</svg>
									<div className="hbp-table-scroll">
										<table>
											<caption>Growth sensitivity, not a forecast</caption>
											<thead>
												<tr>
													<th>Annual value change</th>
													<th>Cost difference</th>
												</tr>
											</thead>
											<tbody>
												{sensitivity.map((row) => (
													<tr key={row.growth}>
														<td>{row.growth}%</td>
														<td>{money(row.result!.costDifference)}</td>
													</tr>
												))}
											</tbody>
										</table>
									</div>
								</>
							)}
						</>
					) : (
						<p>
							Enter a valid horizon within the mortgage term and an equity
							advance no greater than the purchase borrowing.
						</p>
					)}
				</>
			)}
		</section>
	);
}
