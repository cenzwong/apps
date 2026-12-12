import { Button } from "../src/components/ui/button";
import {
	defaultOwnership,
	ownershipCost,
	validOwnership,
	type OwnershipAssumptions,
	type Replacement,
} from "./ownership";
import type { Budget } from "./budget";
import { defaultEquity, type EquityAssumptions } from "./equity";
const money = (n: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		n / 100,
	);
const id = () =>
	globalThis.crypto?.randomUUID?.() ||
	`${Date.now()}-${Math.random().toString(36).slice(2)}`;
export function OwnershipPanel({
	value,
	onChange,
	price,
	deposit,
	loan,
	rate,
	term,
	interestOnly,
	financedProductFee,
	totalCash,
	hasOtherFinancedCosts,
	budget,
	equity,
}: {
	value?: OwnershipAssumptions;
	onChange: (x: OwnershipAssumptions) => void;
	price: number;
	deposit: number;
	loan: number;
	rate: number;
	term: number;
	interestOnly: boolean;
	financedProductFee: number;
	totalCash: number | null;
	hasOtherFinancedCosts: boolean;
	budget?: Budget;
	equity?: EquityAssumptions;
}) {
	const a = value || defaultOwnership;
	const assumption = equity || defaultEquity;
	const result = ownershipCost({
		price,
		deposit,
		loan,
		rate,
		term,
		interestOnly,
		financedProductFee,
		totalCash,
		hasOtherFinancedCosts,
		budget,
		equity: assumption,
		assumptions: a,
	});
	const edit = (index: number, patch: Partial<Replacement>) => {
		const next = {
			...a,
			replacements: a.replacements.map((r, i) =>
				i === index ? { ...r, ...patch } : r,
			),
		};
		if (validOwnership(next)) onChange(next);
	};
	return (
		<section className="hbp-panel">
			<h3>Total cost of ownership</h3>
			<p>
				Uses the equity scenario’s {assumption.years}-year horizon and sale
				assumptions, the scenario mortgage, the cash ledger and monthly housing
				budget. It is a scenario, not an investment recommendation. All purchase
				costs are treated as paid at the start; monthly mortgage and annual
				ownership costs are discounted at their respective times.
			</p>
			<div className="hbp-grid">
				<label>
					Annual cost inflation (%)
					<input
						type="number"
						min="-99.9"
						max="100"
						step="0.1"
						value={a.inflationPct}
						onChange={(e) => {
							const next = { ...a, inflationPct: Number(e.target.value) };
							if (validOwnership(next)) onChange(next);
						}}
					/>
				</label>
				<label>
					Annual discount rate (%)
					<input
						type="number"
						min="-99.9"
						max="100"
						step="0.1"
						value={a.discountPct}
						onChange={(e) => {
							const next = { ...a, discountPct: Number(e.target.value) };
							if (validOwnership(next)) onChange(next);
						}}
					/>
				</label>
				<label className="hbp-check">
					<input
						type="checkbox"
						checked={a.costsComplete}
						onChange={(e) =>
							onChange({ ...a, costsComplete: e.target.checked })
						}
					/>{" "}
					All purchase costs are entered in the ledger
				</label>
			</div>
			<p>
				Recurring ownership costs include council tax, estate charges,
				insurance, utilities, broadband, maintenance and other housing costs
				from the budget. Non-housing expenses and commute are excluded. Add
				component replacements separately only if they are not already included
				in the maintenance reserve.
			</p>
			{a.replacements.map((r, i) => (
				<fieldset className="hbp-fieldset" key={r.id}>
					<legend>Replacement {i + 1}</legend>
					<div className="hbp-grid">
						<label>
							Component
							<input
								value={r.name}
								onChange={(e) => edit(i, { name: e.target.value })}
							/>
						</label>
						<label>
							Current estimated cost (£)
							<input
								type="number"
								min="0"
								step="0.01"
								value={r.amount === null ? "" : r.amount / 100}
								onChange={(e) => {
									const n =
										e.target.value === ""
											? null
											: Math.round(Number(e.target.value) * 100);
									edit(i, { amount: n });
								}}
							/>
						</label>
						<label>
							First replacement year
							<input
								type="number"
								min="1"
								max="50"
								value={r.firstYear}
								onChange={(e) => edit(i, { firstYear: Number(e.target.value) })}
							/>
						</label>
						<label>
							Repeat every years (0 = once)
							<input
								type="number"
								min="0"
								max="50"
								value={r.intervalYears}
								onChange={(e) =>
									edit(i, { intervalYears: Number(e.target.value) })
								}
							/>
						</label>
					</div>
					<Button
						onClick={() =>
							onChange({
								...a,
								replacements: a.replacements.filter((_, n) => n !== i),
							})
						}
					>
						Remove replacement
					</Button>
				</fieldset>
			))}
			<Button
				disabled={a.replacements.length >= 100}
				onClick={() =>
					onChange({
						...a,
						replacements: [
							...a.replacements,
							{
								id: id(),
								name: "",
								amount: null,
								firstYear: 1,
								intervalYears: 0,
							},
						],
					})
				}
			>
				Add component replacement
			</Button>
			{result ? (
				<div className="hbp-table-scroll">
					<table>
						<caption>Illustrative totals</caption>
						<thead>
							<tr>
								<th>Measure</th>
								<th>Nominal</th>
								<th>Discounted</th>
							</tr>
						</thead>
						<tbody>
							<tr>
								<th>
									Gross cash outflows including deposit and mortgage principal
								</th>
								<td>{money(result.nominalCash)}</td>
								<td>{money(result.discountedCash)}</td>
							</tr>
							<tr>
								<th>Economic cost excluding mortgage principal</th>
								<td>{money(result.nominalEconomic)}</td>
								<td>{money(result.discountedEconomic)}</td>
							</tr>
						</tbody>
					</table>
					<p>
						Mortgage interest {money(result.totalInterest)}; recurring housing{" "}
						{money(result.recurringTotal)}; component replacements{" "}
						{money(result.replacementTotal)}; initial tax and fees{" "}
						{money(result.initialCosts)}; selling costs and entered early
						repayment charge {money(result.sale.sellingCost)}. Mortgage
						principal is a cash outflow, not an economic cost in this model.
						Estimated net sale proceeds, shown separately:{" "}
						{money(result.sale.netSale)}.
					</p>
				</div>
			) : (
				<p>
					Enter a supported tax estimate, all purchase costs and housing budget
					fields, confirm costs are complete, and complete any replacement
					assumptions. Other financed costs are not supported by this
					calculation. An interest-only projection beyond its term also requires
					a repayment plan.
				</p>
			)}
		</section>
	);
}
