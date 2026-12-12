import { householdBudget, makeBudget, type Budget } from "./budget";
const format = (n: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		n / 100,
	);
const amount = (text: string): number | null => {
	if (text === "") return null;
	const x = Number(text);
	return Number.isFinite(x) &&
		x >= 0 &&
		Number.isSafeInteger(Math.round(x * 100))
		? Math.round(x * 100)
		: null;
};
type AmountField = Exclude<
	keyof Budget,
	"secondBuyer" | "rateIncrease" | "incomeReduction"
>;
export function BudgetPanel({
	value,
	onChange,
	legacyIncome,
	legacyExpenses,
	legacyHousing,
	loan,
	rate,
	term,
	interestOnly,
}: {
	value?: Budget;
	onChange: (value: Budget) => void;
	legacyIncome: number;
	legacyExpenses: number;
	legacyHousing: number;
	loan: number;
	rate: number;
	term: number;
	interestOnly: boolean;
}) {
	const b = value || makeBudget(legacyIncome, legacyExpenses, legacyHousing);
	const result = householdBudget(b, loan, rate, term, interestOnly);
	const field = (name: string, key: AmountField) => (
		<label>
			{name}
			<input
				type="number"
				min="0"
				step="0.01"
				value={b[key] === null ? "" : b[key]! / 100}
				onChange={(e) => onChange({ ...b, [key]: amount(e.target.value) })}
			/>
		</label>
	);
	return (
		<section className="hbp-panel">
			<h3>Monthly household budget</h3>
			<p>
				Enter net income and expenses in pounds per month. Leave unknown values
				empty; enter zero only when known. Do not include the new mortgage in
				other expenses.
			</p>
			<div className="hbp-grid">
				{field("Buyer 1 net income", "buyer1")}
				<label className="hbp-check">
					<input
						type="checkbox"
						checked={b.secondBuyer}
						onChange={(e) => onChange({ ...b, secondBuyer: e.target.checked })}
					/>{" "}
					Include buyer 2 income
				</label>
				{b.secondBuyer && field("Buyer 2 net income", "buyer2")}
				{field("Non-housing expenses", "nonHousing")}
				{field("Council tax", "council")}
				{field("Estate / service charges", "estate")}
				{field("Insurance", "insurance")}
				{field("Utilities", "utilities")}
				{field("Broadband", "broadband")}
				{field("Commute", "commute")}
				{field("Maintenance reserve", "maintenance")}
				{field("Other housing costs", "otherHousing")}
				{field("Emergency cash available", "emergencyCash")}
				<label>
					Rate stress increase (percentage points)
					<input
						type="number"
						min="0"
						max={1000 - rate}
						step="0.1"
						value={b.rateIncrease}
						onChange={(e) => {
							const n = Number(e.target.value);
							if (Number.isFinite(n) && n >= 0 && n <= 1000)
								onChange({ ...b, rateIncrease: n });
						}}
					/>
				</label>
				<label>
					Income stress reduction (%)
					<input
						type="number"
						min="0"
						max="100"
						step="1"
						value={b.incomeReduction}
						onChange={(e) => {
							const n = Number(e.target.value);
							if (Number.isFinite(n) && n >= 0 && n <= 100)
								onChange({ ...b, incomeReduction: n });
						}}
					/>
				</label>
			</div>
			<p>
				Scenario mortgage: {format(result.monthly)} per month.{" "}
				{result.surplus === null
					? "Enter all applicable values to calculate the remainder."
					: `Estimated monthly remainder: ${format(result.surplus)}.`}{" "}
				{result.housingRatio === null
					? ""
					: `Housing cost ratio: ${result.housingRatio.toFixed(1)}% of net income.`}{" "}
				{result.months === null
					? ""
					: `Emergency cash covers approximately ${result.months.toFixed(1)} months at these costs.`}
			</p>
			<p>
				{result.stressedSurplus === null
					? "Stress result requires the same inputs."
					: `At ${result.stressedRate.toFixed(2)}% and ${b.incomeReduction}% lower income, illustrative remainder: ${format(result.stressedSurplus)} per month.`}{" "}
				This is not a lender affordability assessment. Include moving overlap
				separately as a purchase cost.
			</p>
		</section>
	);
}
