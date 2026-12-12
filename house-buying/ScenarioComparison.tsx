import { mortgage, lisa } from "./domain";
import { policyRules, taxEstimate } from "./policy";
type Comparable = {
	id: string;
	name: string;
	price: number;
	deposit: number;
	valuation: number;
	rate: number;
	term: number;
	interestOnly: boolean;
	ftb: string;
	taxDate?: string;
	surcharge?: string;
	complexTax?: boolean;
	ruleVersion?: string;
	mainHome?: string;
	lisaRuleVersion?: string;
	lisaFirst: string;
	lisaWithdrawal: string;
	lisaEligible: string;
	lisaBalance: number;
	lisaBalanceKnown?: boolean;
	lisaWithdrawalAmount?: number | null;
	mortgageFee?: number;
	feeFinanced?: boolean;
};
const money = (n: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		n / 100,
	);
export function ScenarioComparison({ scenarios }: { scenarios: Comparable[] }) {
	if (scenarios.length < 2) return null;
	return (
		<section className="hbp-panel">
			<h3>Compare scenarios</h3>
			<p>
				Each column uses that scenario’s saved assumptions. Tax and LISA stay
				unknown when their conditions are not confirmed.
			</p>
			<div className="hbp-table-scroll">
				<table>
					<thead>
						<tr>
							<th>Measure</th>
							{scenarios.map((s) => (
								<th key={s.id}>{s.name}</th>
							))}
						</tr>
					</thead>
					<tbody>
						{[
							"Price",
							"Deposit",
							"Mortgage balance",
							"LTV",
							"Monthly mortgage",
							"SDLT estimate",
							"Buyer 1 LISA net",
						].map((label) => (
							<tr key={label}>
								<th>{label}</th>
								{scenarios.map((s) => {
									const purchase = s.price - s.deposit,
										loan = purchase + (s.feeFinanced ? s.mortgageFee || 0 : 0);
									const tax = taxEstimate(
										s.price,
										s.ftb,
										s.taxDate || "",
										s.surcharge || "unknown",
										s.complexTax || false,
										s.ruleVersion || policyRules.sdlt.id,
										s.mainHome || "unknown",
									);
									const withdrawal = s.lisaWithdrawalAmount ?? s.lisaBalance;
									const isa =
										(s.lisaBalanceKnown ?? s.lisaBalance > 0) &&
										withdrawal <= s.lisaBalance
											? lisa(
													s.lisaFirst,
													s.lisaWithdrawal,
													s.price,
													purchase === 0
														? false
														: s.lisaEligible === "unknown"
															? null
															: s.lisaEligible === "yes",
													withdrawal,
													s.lisaRuleVersion || policyRules.lisa.id,
												)
											: { net: null };
									const result =
										label === "Price"
											? money(s.price)
											: label === "Deposit"
												? money(s.deposit)
												: label === "Mortgage balance"
													? money(loan)
													: label === "LTV"
														? `${((loan / s.valuation) * 100).toFixed(2)}%`
														: label === "Monthly mortgage"
															? money(
																	mortgage(loan, s.rate, s.term, s.interestOnly)
																		.payment,
																)
															: label === "SDLT estimate"
																? tax.value === null
																	? "Unknown"
																	: money(tax.value)
																: isa.net === null
																	? "Unknown"
																	: money(isa.net);
									return <td key={s.id}>{result}</td>;
								})}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	);
}
