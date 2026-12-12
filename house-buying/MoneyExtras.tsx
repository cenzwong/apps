import { compareProduct, type Product } from "./finance";
export type ExtraFinance = {
	cash: string;
	lisaNet: string;
	fees: string;
	tax: string;
	reserve: string;
	horizon: string;
	products: [Product, Product];
};
export const defaultFinance: ExtraFinance = {
	cash: "",
	lisaNet: "",
	fees: "",
	tax: "",
	reserve: "",
	horizon: "60",
	products: [
		{
			rate: 4,
			initialMonths: 60,
			followOnRate: 4,
			fee: 0,
			feeFinanced: false,
			cashback: 0,
			cashbackMonth: 0,
		},
		{
			rate: 5,
			initialMonths: 60,
			followOnRate: 5,
			fee: 0,
			feeFinanced: false,
			cashback: 0,
			cashbackMonth: 0,
		},
	],
};
const money = (n: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		n / 100,
	);
export function MoneyExtras({
	value,
	onChange,
	principal,
	term,
	interestOnly,
}: {
	value: ExtraFinance;
	onChange: (x: ExtraFinance) => void;
	principal: number;
	term: number;
	interestOnly: boolean;
}) {
	const horizon = Number(value.horizon);
	const results = value.products.map((p) => {
		try {
			return compareProduct(principal, term, horizon, p, interestOnly);
		} catch {
			return null;
		}
	});
	return (
		<>
			<section className="hbp-panel">
				<h3>Mortgage product comparison</h3>
				<p>
					Both products use this scenario’s loan and term. Follow-on rates are
					assumptions, not lender quotes. The comparison excludes principal from
					financing cost.{" "}
					{interestOnly
						? "Interest-only illustrations leave a balloon balance."
						: "Repayment illustrations reduce the loan balance."}
				</p>
				<label>
					Comparison horizon (months)
					<input
						type="number"
						min="1"
						max={term}
						value={value.horizon}
						onChange={(e) => onChange({ ...value, horizon: e.target.value })}
					/>
				</label>
				<div className="hbp-grid">
					{([0, 1] as const).map((i) => {
						const p = value.products[i];
						const edit = (patch: Partial<Product>) => {
							const products: [Product, Product] = [...value.products];
							products[i] = { ...p, ...patch };
							onChange({ ...value, products });
						};
						const n = (
							label: string,
							key:
								| "rate"
								| "initialMonths"
								| "followOnRate"
								| "fee"
								| "cashback"
								| "cashbackMonth",
							pence = false,
						) => (
							<label>
								{label}
								<input
									type="number"
									min="0"
									step={pence ? ".01" : "1"}
									value={p[key] / (pence ? 100 : 1)}
									onChange={(e) => {
										const n = Number(e.target.value) * (pence ? 100 : 1);
										if (Number.isFinite(n) && n >= 0)
											edit({ [key]: pence ? Math.round(n) : n });
									}}
								/>
							</label>
						);
						return (
							<div key={i} className="hbp-panel">
								<h4>Product {i + 1}</h4>
								{n("Initial annual rate (%)", "rate")}
								{n("Initial period (months)", "initialMonths")}
								{n("Assumed follow-on rate (%)", "followOnRate")}
								{n("Fee (£)", "fee", true)}
								<label>
									<input
										type="checkbox"
										checked={p.feeFinanced}
										onChange={(e) => edit({ feeFinanced: e.target.checked })}
									/>{" "}
									Add fee to loan
								</label>
								{n("Cashback (£)", "cashback", true)}
								{n("Cashback month (0 = none)", "cashbackMonth")}
								{results[i] ? (
									<p>
										Initial payment {money(results[i]!.initialPayment)}; balance
										at horizon {money(results[i]!.balance)}; interest{" "}
										{money(results[i]!.interest)}; payments{" "}
										{money(results[i]!.payments)}; principal repaid{" "}
										{money(results[i]!.principalRepaid)}; financing cost
										including fee and received cashback{" "}
										{money(results[i]!.financingCost)}.
									</p>
								) : (
									<p>Enter a valid whole-month horizon and initial period.</p>
								)}
							</div>
						);
					})}
				</div>
				{results[0] && results[1] && (
					<p>
						Financing cost difference:{" "}
						{money(
							Math.abs(results[0].financingCost - results[1].financingCost),
						)}{" "}
						over {horizon} months. Balance and total payments should also inform
						the decision.
					</p>
				)}
			</section>
		</>
	);
}
