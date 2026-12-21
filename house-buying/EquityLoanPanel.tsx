import { Button } from "../src/components/ui/button";
import { EquityLoanChart } from "./EquityLoanChart";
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
	return (
		<section className="hbp-panel">
			<h3>Generic equity-loan comparison</h3>
			<p>
				Compare the same property financed by a standard mortgage or a smaller
				mortgage plus a shared-equity advance. The combined chart includes mortgage
				interest savings, house-price-linked extra redemption, loan charges and
				net advantage. Mortgage overpayments reduce principal in both options.
				All figures are illustrations, not an eligibility assessment.
			</p>
			<Button
				variant="outline"
				onClick={() =>
					change({
						enabled: true,
						fractionPct: 20,
						redemptionPct: 20,
						interestFreeMonths: 60,
						horizon: Math.min(60, term),
						growthPct: 3,
						upfrontFee: 0,
						segments: [
							{ id: "yf-initial", startMonth: 1, annualRate: 0, monthlyFee: 0 },
							{ id: "yf-sixth", startMonth: 61, annualRate: 1.5, monthlyFee: 0 },
							{ id: "yf-seventh", startMonth: 73, annualRate: 3, monthlyFee: 0 },
						],
					})
				}
			>
				Use Your First Home illustration (20% / 5 years)
			</Button>
			<p><small>Based on the published November 2026 outline for the forthcoming Your First Home scheme, not an approved offer. The official terms, participating properties and eligibility may change. <a href="https://www.gov.uk/government/publications/your-first-home/your-first-home" target="_blank" rel="noopener noreferrer">Government information</a>.</small></p>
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
					<div className="hbp-grid">
						<label>
							Mortgage rate for this comparison (%)
							<input
								type="number" min="0" max="100" step="0.25"
								value={a.comparisonRatePct ?? rate}
								onChange={(e) => change({ comparisonRatePct: Number(e.target.value) })}
							/>
							<input
								aria-label="Adjust mortgage rate" type="range" min="0" max="10" step="0.25"
								value={a.comparisonRatePct ?? rate}
								onChange={(e) => change({ comparisonRatePct: Number(e.target.value) })}
							/>
						</label>
						<label>
							Adjust annual property growth (%)
							<input
								aria-label="Adjust annual property growth" type="range" min="-5" max="10" step="0.25"
								value={a.growthPct}
								onChange={(e) => change({ growthPct: Number(e.target.value) })}
							/>
						</label>
						<label>
							Monthly mortgage overpayment (£)
							<input
								type="number" min="0" step="25" value={(a.monthlyOverpayment ?? 0) / 100}
								onChange={(e) => change({ monthlyOverpayment: Math.round(Number(e.target.value) * 100) })}
							/>
						</label>
						<label>
							One-off mortgage overpayment (£)
							<input
								type="number" min="0" step="100" value={(a.lumpOverpayment ?? 0) / 100}
								onChange={(e) => change({ lumpOverpayment: Math.round(Number(e.target.value) * 100) })}
							/>
						</label>
						<label>
							One-off payment in month
							<input
								type="number" min="1" max="1200" step="1" value={a.lumpMonth ?? a.horizon}
								onChange={(e) => change({ lumpMonth: Number(e.target.value) })}
							/>
						</label>
					</div>
					<p><small>Mortgage rate override applies to this comparison only. Both routes use the same requested extra repayments; if a mortgage is paid off early, payments are capped to its outstanding balance. Overpayment penalties and lender limits are excluded. Equity-loan redemption at the selected horizon is a separate payment, not a mortgage overpayment.</small></p>
					<EquityLoanChart
						price={price}
						deposit={deposit}
						loan={loan}
						rate={rate}
						term={term}
						interestOnly={interestOnly}
						assumptions={a}
					/>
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
											<th>Actual mortgage overpayments</th>
											<td>{money(result.baseExtraPayments)}</td>
											<td>{money(result.equityExtraPayments)}</td>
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
