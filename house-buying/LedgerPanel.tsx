import {
	makeLedger,
	purchaseLedger,
	type FundingSource,
	type LedgerInputs,
	type PurchaseCost,
	type Stage,
} from "./ledger";
import { formatDate } from "./dateFormat";
import { Button } from "../src/components/ui/button";

const formatMoney = (value: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		value / 100,
	);
const id = () =>
	globalThis.crypto?.randomUUID?.() ||
	`${Date.now()}-${Math.random().toString(36).slice(2)}`;
const stages: Stage[] = [
	"reservation",
	"exchange",
	"completion",
	"after-completion",
];
const readMoney = (text: string): number | null => {
	if (text.trim() === "") return null;
	const num = Number(text);
	return Number.isFinite(num) &&
		num >= 0 &&
		Number.isSafeInteger(Math.round(num * 100))
		? Math.round(num * 100)
		: null;
};
const moneyInput = (
	value: number | null,
	change: (value: number | null) => void,
	id: string,
) => (
	<input
		id={id}
		type="number"
		min="0"
		step="0.01"
		value={value === null ? "" : value / 100}
		onChange={(event) => change(readMoney(event.target.value))}
	/>
);
export function Ledger({
	value,
	onChange,
	price,
	deposit,
	reservationFee,
	credit,
	exchangePct,
	tax,
	lisaNets,
	lisaDates,
	productFee,
	feeFinanced,
	actualExchange,
	actualCompletion,
	effectiveDate,
}: {
	value?: LedgerInputs;
	onChange: (x: LedgerInputs) => void;
	price: number;
	deposit: number;
	reservationFee: number;
	credit: "exchange" | "completion" | "none" | "unknown";
	exchangePct: number;
	tax: number | null;
	lisaNets: Record<string, number | null>;
	lisaDates: Record<string, string>;
	productFee: number;
	feeFinanced: boolean;
	actualExchange: string;
	actualCompletion: string;
	effectiveDate: string;
}) {
	const data = value || makeLedger();
	const result = purchaseLedger({
		price,
		deposit,
		reservationFee,
		credit,
		exchangePct,
		ledger: data,
		tax,
		lisaNets,
		lisaDates,
		productFee,
		feeFinanced,
		actualExchange,
		actualCompletion,
		effectiveDate,
	});
	const updateFund = (index: number, patch: Partial<FundingSource>) =>
		onChange({
			...data,
			funds: data.funds.map((f, i) => (i === index ? { ...f, ...patch } : f)),
		});
	const updateCost = (index: number, patch: Partial<PurchaseCost>) =>
		onChange({
			...data,
			costs: data.costs.map((c, i) => (i === index ? { ...c, ...patch } : c)),
		});
	return (
		<section className="hbp-panel">
			<h3>Purchase cash ledger</h3>
			<p>
				Amounts are separate from the property price unless described as a
				reservation credit. Enter dates and confirmed funding to compare cash
				available with payments still due. Reduce source balances as money is
				spent and mark paid items to avoid counting them again. Unconfirmed
				sources are excluded; empty amounts and dates are unknown.
			</p>
			<div className="hbp-grid">
				{(["reservationDate", "exchangeDate", "completionDate"] as const).map(
					(key, index) => (
						<label key={key}>
							{
								[
									"Reservation date",
									"Target exchange date",
									"Target completion date",
								][index]
							}
							<input
								type="date"
								value={data[key]}
								onChange={(e) => onChange({ ...data, [key]: e.target.value })}
							/>
						</label>
					),
				)}
				<label htmlFor="ledger-reserve">
					Emergency cash to retain (£)
					{moneyInput(
						data.reserve,
						(reserve) => onChange({ ...data, reserve }),
						"ledger-reserve",
					)}
				</label>
			</div>
			{productFee > 0 && !feeFinanced && (
				<div className="hbp-grid">
					<label>
						Product fee due date
						<input
							type="date"
							value={data.productFeeDate || ""}
							onChange={(e) =>
								onChange({ ...data, productFeeDate: e.target.value })
							}
						/>
					</label>
					<label className="hbp-check">
						<input
							type="checkbox"
							checked={data.productFeePaid || false}
							onChange={(e) =>
								onChange({ ...data, productFeePaid: e.target.checked })
							}
						/>{" "}
						Product fee already paid
					</label>
				</div>
			)}
			<h4>Payment status</h4>
			<div className="hbp-grid">
				{(["reservation", "exchange", "completion", "tax"] as const).map(
					(stage) => (
						<label key={stage}>
							{stage} payment
							<select
								value={data.paymentStatus?.[stage] || "estimated"}
								onChange={(e) =>
									onChange({
										...data,
										paymentStatus: {
											reservation: "estimated",
											exchange: "estimated",
											completion: "estimated",
											tax: "estimated",
											...data.paymentStatus,
											[stage]: e.target.value as
												| "estimated"
												| "confirmed"
												| "paid",
										},
									})
								}
							>
								<option>estimated</option>
								<option>confirmed</option>
								<option>paid</option>
							</select>
						</label>
					),
				)}
			</div>
			<h4>Funding sources</h4>
			<p>
				List each source once. Cash balances should exclude LISA savings. A LISA
				entry uses the current buyer calculation and actual conveyancer receipt
				date if recorded; it is excluded until eligibility and amount are known.
				LISA funds are applied only to price payments, not fees or tax.
			</p>
			{data.funds.map((f, i) => (
				<fieldset className="hbp-fieldset" key={f.id}>
					<legend>Funding source {i + 1}</legend>
					<div className="hbp-grid">
						<label>
							Name
							<input
								value={f.name}
								onChange={(e) => updateFund(i, { name: e.target.value })}
							/>
						</label>
						<label>
							Kind
							<select
								value={
									f.kind === "lisa" ? `lisa:${f.buyerId || "buyer-1"}` : f.kind
								}
								onChange={(e) => {
									const selection = e.target.value;
									if (selection.startsWith("lisa:"))
										updateFund(i, {
											kind: "lisa",
											buyerId: selection.slice(5),
										});
									else
										updateFund(i, {
											kind: selection as FundingSource["kind"],
											buyerId: undefined,
										});
								}}
							>
								<option value="cash">Cash</option>
								{["buyer-1", "buyer-2"].map((buyer, n) => (
									<option
										key={buyer}
										value={`lisa:${buyer}`}
										disabled={data.funds.some(
											(other, j) =>
												j !== i &&
												other.kind === "lisa" &&
												(other.buyerId || "buyer-1") === buyer,
										)}
									>
										LISA: buyer {n + 1}
									</option>
								))}
								<option value="gift">Gift</option>
								<option value="other">Other</option>
							</select>
						</label>
						{f.kind === "lisa" ? (
							<p>
								Current LISA estimate:{" "}
								{lisaNets[f.buyerId || "buyer-1"] == null
									? "unknown"
									: formatMoney(lisaNets[f.buyerId || "buyer-1"]!)}
								{lisaDates[f.buyerId || "buyer-1"]
									? ` · actual conveyancer receipt ${formatDate(lisaDates[f.buyerId || "buyer-1"])} overrides the date below`
									: ""}
							</p>
						) : (
							<label htmlFor={`fund-${f.id}`}>
								Amount (£)
								{moneyInput(
									f.amount,
									(amount) => updateFund(i, { amount }),
									`fund-${f.id}`,
								)}
							</label>
						)}
						<label>
							Available date
							<input
								type="date"
								value={f.availableDate}
								onChange={(e) =>
									updateFund(i, { availableDate: e.target.value })
								}
							/>
						</label>
						<label className="hbp-check">
							<input
								type="checkbox"
								checked={f.confirmed}
								onChange={(e) => updateFund(i, { confirmed: e.target.checked })}
							/>{" "}
							Confirmed source
						</label>
					</div>
					<Button
						onClick={() =>
							onChange({ ...data, funds: data.funds.filter((_, n) => i !== n) })
						}
					>
						Remove source
					</Button>
				</fieldset>
			))}
			<Button
				onClick={() =>
					onChange({
						...data,
						funds: [
							...data.funds,
							{
								id: id(),
								name: "",
								kind: "cash",
								amount: null,
								availableDate: "",
								confirmed: false,
							},
						],
					})
				}
			>
				Add funding source
			</Button>
			<h4>Other costs</h4>
			<label className="hbp-check">
				<input
					type="checkbox"
					checked={data.costsComplete || false}
					onChange={(e) =>
						onChange({ ...data, costsComplete: e.target.checked })
					}
				/>{" "}
				I have listed all purchase and moving costs, including unknown amounts
			</label>
			<p>
				Include legal work, searches, survey, moving and other costs. SDLT and
				reservation are already included below. Do not add them a second time.
				Financed fees are shown separately from cash due.
			</p>
			{data.costs.map((c, i) => (
				<fieldset className="hbp-fieldset" key={c.id}>
					<legend>Cost {i + 1}</legend>
					<div className="hbp-grid">
						<label>
							Name
							<input
								value={c.name}
								onChange={(e) => updateCost(i, { name: e.target.value })}
							/>
						</label>
						<label htmlFor={`cost-${c.id}`}>
							Amount (£)
							{moneyInput(
								c.amount,
								(amount) => updateCost(i, { amount }),
								`cost-${c.id}`,
							)}
						</label>
						<label>
							Stage
							<select
								value={c.stage}
								onChange={(e) =>
									updateCost(i, { stage: e.target.value as Stage })
								}
							>
								{stages.map((stage) => (
									<option key={stage}>{stage}</option>
								))}
							</select>
						</label>
						<label>
							Due date
							<input
								type="date"
								value={c.dueDate}
								onChange={(e) => updateCost(i, { dueDate: e.target.value })}
							/>
						</label>
						<label>
							Status
							<select
								value={c.status}
								onChange={(e) =>
									updateCost(i, {
										status: e.target.value as PurchaseCost["status"],
									})
								}
							>
								<option>estimated</option>
								<option>confirmed</option>
								<option>paid</option>
							</select>
						</label>
						<label>
							Financing
							<select
								value={c.financing}
								onChange={(e) =>
									updateCost(i, {
										financing: e.target.value as PurchaseCost["financing"],
									})
								}
							>
								<option value="cash">Cash</option>
								<option value="loan">Financed separately</option>
							</select>
						</label>
					</div>
					<Button
						onClick={() =>
							onChange({ ...data, costs: data.costs.filter((_, n) => i !== n) })
						}
					>
						Remove cost
					</Button>
				</fieldset>
			))}
			<Button
				onClick={() =>
					onChange({
						...data,
						costs: [
							...data.costs,
							{
								id: id(),
								name: "",
								amount: null,
								stage: "completion",
								dueDate: "",
								status: "estimated",
								financing: "cash",
							},
						],
					})
				}
			>
				Add cost
			</Button>
			{result.warnings.map((w) => (
				<p role="alert" key={w}>
					{w}
				</p>
			))}
			<div className="hbp-table-scroll">
				<table>
					<caption>Cash payments and estimates</caption>
					<thead>
						<tr>
							<th>Item</th>
							<th>Stage</th>
							<th>Due date</th>
							<th>Amount</th>
							<th>Status / note</th>
						</tr>
					</thead>
					<tbody>
						{result.rows.map((row) => (
							<tr key={row.id}>
								<td>{row.label}</td>
								<td>{row.stage}</td>
								<td>{formatDate(row.date)}</td>
								<td>
									{row.amount === null ? "Unknown" : formatMoney(row.amount)}
								</td>
								<td>
									{row.status}
									{row.note ? ` · ${row.note}` : ""}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<p>
				Mortgage advance for the price: {formatMoney(price - deposit)}. Purchase
				payments including the advance:{" "}
				{result.purchasePayments === null
					? "unknown or not feasible"
					: formatMoney(result.purchasePayments)}
				. Cash required including listed costs and SDLT:{" "}
				{result.totalCash === null
					? "unknown — confirm the list is complete and enter all amounts"
					: formatMoney(result.totalCash)}
				.
			</p>
			<div className="hbp-table-scroll">
				<table>
					<caption>Funding at milestones</caption>
					<thead>
						<tr>
							<th>Milestone</th>
							<th>Date</th>
							<th>Remaining cash due by date</th>
							<th>Usable confirmed funds after reserve</th>
							<th>Surplus / gap</th>
						</tr>
					</thead>
					<tbody>
						{result.milestones.map((m) => (
							<tr key={m.stage}>
								<td>{m.stage}</td>
								<td>{formatDate(m.date)}</td>
								<td>
									{m.cumulativeDue === null
										? "Unknown"
										: formatMoney(m.cumulativeDue)}
								</td>
								<td>
									{m.confirmedAvailable === null
										? "Unknown"
										: formatMoney(m.confirmedAvailable)}
								</td>
								<td>
									{m.gap === null
										? "Unknown"
										: m.gap < 0
											? `Gap ${formatMoney(-m.gap)}`
											: formatMoney(m.gap)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<p>
				Funding availability is a planning estimate, not a bank balance or proof
				of cleared funds. Dates and status must be confirmed with your
				conveyancer.
			</p>
		</section>
	);
}
