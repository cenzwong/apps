import { formatDate } from "./dateFormat";
import { availableSavings, savingsTarget, tierAmounts } from "./ltv";
import type { LedgerInputs } from "./ledger";
const money = (n: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		n / 100,
	);
export function LtvPanel({
	price,
	valuation,
	deposit,
	financedFee,
	ledger,
	lisaNets,
	lisaDates,
	today,
	monthly,
	onMonthly,
}: {
	price: number;
	valuation: number;
	deposit: number;
	financedFee: number;
	ledger?: LedgerInputs;
	lisaNets: Record<string, number | null>;
	lisaDates: Record<string, string>;
	today: string;
	monthly?: number | null;
	onMonthly: (amount: number | null) => void;
}) {
	const rows = tierAmounts(price, valuation, deposit, financedFee);
	const funds = availableSavings(ledger, today, lisaNets, lisaDates);
	return (
		<section className="hbp-panel" id="money-ltv">
			<h3>Deposit and valuation thresholds</h3>
			<p>
				LTV uses the lender’s assumed valuation and includes any financed
				product fee. Tiers are illustrations, not a statement that a lender
				offers a particular deal or accepts a new build at that LTV.
			</p>
			<div className="hbp-table-scroll">
				<table>
					<caption>Illustrative LTV tiers</caption>
					<thead>
						<tr>
							<th>Maximum LTV</th>
							<th>Maximum loan</th>
							<th>Minimum buyer cash</th>
							<th>Above planned deposit</th>
						</tr>
					</thead>
					<tbody>
						{rows.map((r) => (
							<tr key={r.tier}>
								<td>{r.tier}%</td>
								<td>{money(r.maxLoan)}</td>
								<td>{money(r.cash)}</td>
								<td>{money(r.additional)}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<label>
				Monthly saving contribution (£)
				<input
					type="number"
					min="0"
					step="0.01"
					value={monthly == null ? "" : monthly / 100}
					onChange={(e) => {
						const n =
							e.target.value === ""
								? null
								: Math.round(Number(e.target.value) * 100);
						if (n === null || (Number.isSafeInteger(n) && n >= 0)) onMonthly(n);
					}}
				/>
			</label>
			<p>
				Confirmed available funds after the emergency reserve:{" "}
				{funds === null
					? "unknown — enter dated confirmed sources and cover the reserve with non-LISA cash in the ledger"
					: money(funds)}
				. Savings targets ignore interest and do not include fees or tax.
			</p>
			<ul>
				{rows.map((r) => {
					const estimate = savingsTarget(r.cash, funds, monthly ?? null, today);
					return (
						<li key={r.tier}>
							{r.tier}% tier:{" "}
							{estimate.shortfall === null
								? "funds unknown"
								: estimate.shortfall === 0
									? "target already reached"
									: `${money(estimate.shortfall)} still needed; ${estimate.date ? `approximately ${estimate.months} months (${formatDate(estimate.date)})` : "no date with the current contribution"}`}
							.
						</li>
					);
				})}
			</ul>
		</section>
	);
}
