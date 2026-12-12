import {
	newBuildPremium,
	newBuildPremiumDefaults,
	type NewBuildPremiumInputs,
} from "./newBuildPremium";
import { ScenarioNumberField } from "./ScenarioNumberField";
const money = (pence: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		pence / 100,
	);
export function NewBuildPremiumPanel({
	price,
	value,
	onChange,
}: {
	price: number;
	value?: NewBuildPremiumInputs;
	onChange: (value: NewBuildPremiumInputs) => void;
}) {
	const v = value ?? newBuildPremiumDefaults;
	const edit = (patch: Partial<NewBuildPremiumInputs>) =>
		onChange({ ...v, ...patch });
	const result = newBuildPremium(price, v);
	return (
		<section className="hbp-panel">
			<h3>New build premium comparison</h3>
			<p>
				Scenario purchase price: <strong>{money(price)}</strong>. Change the
				purchase price in the scenario to update this comparison and the other
				calculators.
			</p>
			<div className="hbp-grid">
				<label>
					Comparable resale baseline (£; required)
					<input
						type="number"
						min="0"
						step="0.01"
						value={v.resalePrice === null ? "" : v.resalePrice / 100}
						onChange={(e) => {
							const n =
								e.target.value === ""
									? null
									: Math.round(Number(e.target.value) * 100);
							if (n === null || (Number.isSafeInteger(n) && n >= 0))
								edit({ resalePrice: n });
						}}
					/>
				</label>
				<ScenarioNumberField
					label="Extra equipment value to you (£)"
					value={v.equipmentValue}
					pennies
					step="0.01"
					accept={Number.isSafeInteger}
					onCommit={(equipmentValue) => edit({ equipmentValue })}
				/>
			</div>
			<label>
				Usable developer cash contribution:{" "}
				<strong>{v.contributionPct}%</strong>
				<input
					type="range"
					min="0"
					max="100"
					step="0.1"
					value={v.contributionPct}
					onChange={(e) => edit({ contributionPct: Number(e.target.value) })}
				/>
			</label>
			{result ? (
				<div aria-live="polite">
					<p>
						New build comparison price
						<br />
						<strong>{money(result.comparison)}</strong>
					</p>
					<div className="hbp-table-scroll">
						<table>
							<tbody>
								<tr>
									<th scope="row">Developer contribution</th>
									<td>{money(result.contribution)}</td>
								</tr>
								<tr>
									<th scope="row">Equipment value</th>
									<td>{money(v.equipmentValue)}</td>
								</tr>
								<tr>
									<th scope="row">Comparable resale price</th>
									<td>{money(v.resalePrice!)}</td>
								</tr>
								<tr>
									<th scope="row">Effective new build premium</th>
									<td>{money(result.premium)}</td>
								</tr>
								<tr>
									<th scope="row">Premium as percentage of resale baseline</th>
									<td>{result.premiumPct.toFixed(2)}%</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			) : (
				<p>
					Enter a positive comparable resale price to calculate the premium.
				</p>
			)}
			<p>
				This comparison price is not the contract price, mortgage valuation or
				tax basis. Include only incentives you can actually use, and avoid
				counting equipment already included in the resale home. A negative
				premium means the adjusted new build price is lower than the baseline.
				Confirm incentive terms with your conveyancer and lender.
			</p>
		</section>
	);
}
