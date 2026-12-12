import { formatDate } from "./dateFormat";
import {
	defaultOverpayment,
	simulateOverpayment,
	validOverpayment,
	type OverpaymentAssumptions,
} from "./overpayment";
const money = (n: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		n / 100,
	);
export function OverpaymentPanel({
	value,
	onChange,
	loan,
	rate,
	term,
	interestOnly,
}: {
	value?: OverpaymentAssumptions;
	onChange: (value: OverpaymentAssumptions) => void;
	loan: number;
	rate: number;
	term: number;
	interestOnly: boolean;
}) {
	const a = value || defaultOverpayment(rate, term);
	const result = simulateOverpayment(loan, rate, term, interestOnly, a);
	const baseline = simulateOverpayment(
		loan,
		rate,
		term,
		interestOnly,
		a,
		false,
	);
	const keep = simulateOverpayment(
		loan,
		rate,
		term,
		interestOnly,
		{ ...a, followRate: rate, switchFee: 0, switchFinanced: false },
		false,
	);
	const field = (
		label: string,
		key:
			| "monthlyExtra"
			| "lumpAmount"
			| "lumpMonth"
			| "dealMonths"
			| "followRate"
			| "switchFee"
			| "horizon",
		pence = false,
		step = "1",
	) => (
		<label>
			{label}
			<input
				type="number"
				min="0"
				step={step}
				value={a[key] / (pence ? 100 : 1)}
				onChange={(e) => {
					const n = Number(e.target.value) * (pence ? 100 : 1);
					const next = { ...a, [key]: pence ? Math.round(n) : n };
					if (validOverpayment(next)) onChange(next);
				}}
			/>
		</label>
	);
	const optional = (
		label: string,
		key: "allowance" | "firstPeriodAllowance" | "ercPct" | "switchValuation",
		pence = false,
	) => (
		<label>
			{label}
			<input
				type="number"
				min="0"
				step={pence ? "0.01" : "0.1"}
				value={a[key] === null ? "" : a[key]! / (pence ? 100 : 1)}
				onChange={(e) => {
					const n =
						e.target.value === ""
							? null
							: Number(e.target.value) * (pence ? 100 : 1);
					const next = {
						...a,
						[key]: n === null ? null : pence ? Math.round(n) : n,
					};
					if (validOverpayment(next)) onChange(next);
				}}
			/>
		</label>
	);
	return (
		<section className="hbp-panel">
			<h3>Overpayment and refix simulation</h3>
			<p>
				Uses the current scenario loan, rate and term. This is a hypothetical
				monthly-interest model; it is not an offer. Enter the lender’s own
				allowance and charge terms. No universal overpayment allowance is
				assumed.
			</p>
			<div className="hbp-grid">
				<label>
					Simulation start date
					<input
						type="date"
						value={a.startDate}
						onChange={(e) => onChange({ ...a, startDate: e.target.value })}
					/>
				</label>
				{field("Monthly overpayment (£)", "monthlyExtra", true, "0.01")}
				{field("One-off overpayment (£)", "lumpAmount", true, "0.01")}
				{field("One-off payment month (0 = none)", "lumpMonth")}
				<label>
					Overpayment effect
					<select
						value={a.mode}
						onChange={(e) =>
							onChange({
								...a,
								mode: e.target.value as OverpaymentAssumptions["mode"],
							})
						}
					>
						<option value="reduce-term">Keep payment; reduce term</option>
						<option value="reduce-payment">
							Recalculate payment; keep term
						</option>
					</select>
				</label>
				{optional(
					"Remaining allowance this period (£)",
					"firstPeriodAllowance",
					true,
				)}
				{optional("Allowance each later year (£)", "allowance", true)}
				<label>
					Allowance reset date
					<input
						type="date"
						value={a.resetDate}
						onChange={(e) => onChange({ ...a, resetDate: e.target.value })}
					/>
				</label>
				{optional("Charge on excess (%)", "ercPct")}
				{field("Initial deal months", "dealMonths")}
				{field("Assumed follow-on rate (%)", "followRate", false, "0.01")}
				{field("Switching fee (£)", "switchFee", true, "0.01")}
				<label className="hbp-check">
					<input
						type="checkbox"
						checked={a.switchFinanced}
						onChange={(e) =>
							onChange({ ...a, switchFinanced: e.target.checked })
						}
					/>{" "}
					Add switching fee to the loan
				</label>
				{field("Comparison horizon (months)", "horizon")}
				{optional("Lender valuation at switch (£)", "switchValuation", true)}
			</div>
			<p>
				The first allowance is the amount remaining at the start; each later
				year uses the stated fixed amount, resetting on the entered anniversary.
				The illustrative charge is applied only to excess over that allowance.
				Check the lender’s actual basis, limits and charges. Blank assumptions
				leave the charge unknown.
			</p>
			{result && baseline && keep ? (
				<>
					<p>
						After {a.horizon} months: balance {money(result.balance)}; interest{" "}
						{money(result.interest)}; total overpayments {money(result.extra)};{" "}
						{result.payoffDate
							? `illustrative payoff ${formatDate(result.payoffDate)}`
							: "loan not paid off within the selected horizon"}
						. Estimated charge:{" "}
						{result.erc === null ? "unknown" : money(result.erc)}.
					</p>
					<p>
						Compared with the same rate path without overpayments, interest
						difference: {money(baseline.interest - result.interest)}; balance
						difference: {money(baseline.balance - result.balance)}.{" "}
						{result.erc === null
							? "A charge may reduce or eliminate the saving."
							: `After the entered charge, interest saving less charge: ${money(baseline.interest - result.interest - result.erc)}.`}
					</p>
					<p>
						{baseline.balanceAtSwitch === null
							? "The selected horizon ends before the rate change."
							: `Balance before the assumed switch: ${money(baseline.balanceAtSwitch)}. ${a.switchValuation ? `Illustrative LTV after any financed fee: ${(((baseline.balanceAtSwitch + (a.switchFinanced ? a.switchFee : 0)) / a.switchValuation) * 100).toFixed(2)}%.` : "Enter a switch valuation to see LTV."} Compared over the same horizon with a hypothetical unchanged ${rate}% rate and no switching fee, financing cost difference: ${money(baseline.interest + baseline.switchFeePaid - keep.interest)}.`}
					</p>
					<p>
						For interest-only loans, scheduled payments cover interest and any
						remaining principal is a balloon; the lender’s actual repayment and
						refix terms may differ.
					</p>
				</>
			) : (
				<p>
					Enter a valid start date and a deal length and horizon within the
					remaining term to calculate.
				</p>
			)}
		</section>
	);
}
