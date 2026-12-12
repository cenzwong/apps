import { heatingCosts, heatingDefaults, type HeatingInputs } from "./heating";
const money = (n: number) =>
	new Intl.NumberFormat("en-GB", {
		style: "currency",
		currency: "GBP",
		maximumFractionDigits: 0,
	}).format(n);
export function HeatingPanel({
	value,
	onChange,
}: {
	value?: HeatingInputs;
	onChange: (value: HeatingInputs) => void;
}) {
	const v = value ?? heatingDefaults;
	const result = heatingCosts(v);
	const edit = (patch: Partial<HeatingInputs>) => onChange({ ...v, ...patch });
	return (
		<section className="hbp-panel">
			<h3>Gas boiler vs heat pump annual cost</h3>
			<p>
				Compare running costs for the same annual space-heating and hot-water
				demand. The starting values are illustrative, not current tariffs or a
				property survey.
			</p>
			<div className="hbp-grid">
				{(
					[
						[
							"Annual heating and hot water demand (kWh)",
							"demand",
							0,
							100000,
							100,
						],
						["Gas unit price (p/kWh)", "gasPrice", 0, 1000, 0.01],
						[
							"Electricity unit price (p/kWh)",
							"electricityPrice",
							0,
							1000,
							0.01,
						],
						["Gas boiler efficiency (%)", "boilerEfficiency", 0.01, 100, 0.1],
						[
							"Heat pump seasonal performance factor (SPF)",
							"heatPumpSpf",
							0.01,
							10,
							0.1,
						],
						["Annual gas standing charge (£)", "gasStanding", 0, 10000, 0.01],
					] as const
				).map(([label, key, min, max, step]) => (
					<label key={key}>
						{label}
						<input
							type="number"
							min={min}
							max={max}
							step={step}
							value={v[key]}
							onChange={(e) => {
								const n = Number(e.target.value);
								if (
									e.target.value !== "" &&
									Number.isFinite(n) &&
									n >= min &&
									n <= max
								)
									edit({ [key]: n });
							}}
						/>
					</label>
				))}
			</div>
			<label className="hbp-check">
				<input
					type="checkbox"
					checked={v.includeStanding}
					onChange={(e) => edit({ includeStanding: e.target.checked })}
				/>{" "}
				Include gas standing charge for the boiler only (assumes the heat-pump
				home has no gas supply)
			</label>
			{result && (
				<div aria-live="polite">
					<div className="hbp-grid">
						<p>
							Gas boiler / year
							<br />
							<strong>{money(result.gas)}</strong>
						</p>
						<p>
							Heat pump / year
							<br />
							<strong>{money(result.heatPump)}</strong>
						</p>
					</div>
					{result.difference === 0 ? (
						<p>Both systems have the same estimated annual cost.</p>
					) : (
						<p>
							{result.difference > 0 ? "Heat pump" : "Gas boiler"} is estimated
							to cost{" "}
							<strong>
								{money(Math.abs(result.difference))} less per year
							</strong>
							; {money(Math.abs(result.tenYears))} over 10 years.
						</p>
					)}
				</div>
			)}
			<p>
				Assumes demand, efficiency and prices stay constant. Excludes
				installation, equipment replacement, servicing, solar or battery
				effects, special tariffs, inflation and discounting. Electricity
				standing charges common to both homes are excluded. If a heat-pump home
				keeps gas for cooking or other uses, untick the gas standing-charge
				assumption.
			</p>
		</section>
	);
}
