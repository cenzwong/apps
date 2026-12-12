import { Button } from "../src/components/ui/button";
import { energyScenario, type EnergyOption } from "./energy";
const money = (n: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		n / 100,
	);
const id = () =>
	globalThis.crypto?.randomUUID?.() ||
	`${Date.now()}-${Math.random().toString(36).slice(2)}`;
export function EnergyPanel({
	value,
	onChange,
	years,
	inflation,
	discount,
}: {
	value?: EnergyOption[];
	onChange: (value: EnergyOption[]) => void;
	years: number;
	inflation: number;
	discount: number;
}) {
	const items = value || [];
	const edit = (index: number, patch: Partial<EnergyOption>) =>
		onChange(
			items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
		);
	return (
		<section className="hbp-panel">
			<h3>Energy and fabric comparison</h3>
			<p>
				Consider insulation and ventilation alongside equipment such as solar
				PV, heat pumps, batteries, MVHR or EV charging. Enter your own quotes
				and annual estimates. These are hypothetical sensitivities, not
				guaranteed savings. Results are separate from the ownership total to
				avoid double counting.
			</p>
			<p>
				Shared horizon: {years} years; annual inflation {inflation}% and
				discount rate {discount}% from the ownership assumptions.
			</p>
			{items.map((item, index) => {
				const result = energyScenario(item, years, inflation, discount);
				return (
					<fieldset className="hbp-fieldset" key={item.id}>
						<legend>Option {index + 1}</legend>
						<div className="hbp-grid">
							<label>
								Option / fabric measure
								<input
									value={item.name}
									onChange={(e) => edit(index, { name: e.target.value })}
								/>
							</label>
							{(
								[
									["Initial cost (£)", "initialCost"],
									["First-year saving (£)", "annualSaving"],
									["First-year servicing (£)", "annualService"],
									["Replacement cost (£)", "replacementCost"],
								] as const
							).map(([label, key]) => (
								<label key={key}>
									{label}
									<input
										type="number"
										min="0"
										step="0.01"
										value={item[key] === null ? "" : item[key] / 100}
										onChange={(e) => {
											const n =
												e.target.value === ""
													? null
													: Math.round(Number(e.target.value) * 100);
											if (n === null || (Number.isSafeInteger(n) && n >= 0))
												edit(index, { [key]: n });
										}}
									/>
								</label>
							))}
							<label>
								Replacement interval in years (0 = none)
								<input
									type="number"
									min="0"
									max="50"
									value={
										item.replacementInterval === null
											? ""
											: item.replacementInterval
									}
									onChange={(e) => {
										const n =
											e.target.value === "" ? null : Number(e.target.value);
										if (
											n === null ||
											(Number.isInteger(n) && n >= 0 && n <= 50)
										)
											edit(index, { replacementInterval: n });
									}}
								/>
							</label>
						</div>
						<label>
							Assumptions / evidence
							<textarea
								value={item.notes}
								onChange={(e) => edit(index, { notes: e.target.value })}
							/>
						</label>
						{result ? (
							<>
								<p>
									Net savings after capital, servicing and replacement costs:{" "}
									{money(result.nominal)} nominal; {money(result.discounted)}{" "}
									discounted.{" "}
									{result.payback === null
										? "No simple payback within the horizon."
										: `Simple nominal payback: year ${result.payback}.`}
								</p>
								<div className="hbp-table-scroll">
									<table>
										<caption>Annual saving sensitivity</caption>
										<thead>
											<tr>
												<th>Saving assumption</th>
												<th>Nominal net savings</th>
												<th>Discounted net savings</th>
											</tr>
										</thead>
										<tbody>
											{[0.5, 1, 1.5].map((multiplier) => {
												const r = energyScenario(
													item,
													years,
													inflation,
													discount,
													multiplier,
												);
												return (
													<tr key={multiplier}>
														<td>{multiplier * 100}% of entered saving</td>
														<td>{r ? money(r.nominal) : "Unknown"}</td>
														<td>{r ? money(r.discounted) : "Unknown"}</td>
													</tr>
												);
											})}
										</tbody>
									</table>
								</div>
							</>
						) : (
							<p>
								Enter all cost and saving estimates, including known zeros, to
								calculate.
							</p>
						)}
						<Button
							onClick={() => onChange(items.filter((_, i) => i !== index))}
						>
							Remove option
						</Button>
					</fieldset>
				);
			})}
			<Button
				disabled={items.length >= 40}
				onClick={() =>
					onChange([
						...items,
						{
							id: id(),
							name: "",
							initialCost: null,
							annualSaving: null,
							annualService: null,
							replacementCost: null,
							replacementInterval: null,
							notes: "",
						},
					])
				}
			>
				Add energy option
			</Button>
		</section>
	);
}
