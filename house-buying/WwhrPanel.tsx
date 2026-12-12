import {
	calculateWwhr,
	type WwhrInputs,
	wwhrDefaults,
	wwhrPresets,
} from "./wwhr";
const pounds = (value: number) =>
	new Intl.NumberFormat("en-GB", {
		style: "currency",
		currency: "GBP",
		maximumFractionDigits: 0,
	}).format(value);
export function WwhrPanel({
	value,
	onChange,
}: {
	value?: WwhrInputs;
	onChange: (value: WwhrInputs) => void;
}) {
	const input = value ?? wwhrDefaults;
	const result = calculateWwhr(input);
	const edit = (patch: Partial<WwhrInputs>) => onChange({ ...input, ...patch });
	return (
		<section className="hbp-panel">
			<h3>Wastewater heat recovery savings</h3>
			<p>
				Estimate heat recovered from shower wastewater. The recovery percentage
				is an effective whole-system assumption, not a guaranteed product
				rating.
			</p>
			<div className="hbp-grid">
				{(
					[
						["Household size", "people", 1, 10, 1, "people"],
						["Shower time per person per day", "minutes", 0, 60, 1, "minutes"],
						["Shower flow", "flow", 0, 30, 0.5, "L/min"],
						["Effective heat recovery", "recovery", 0, 100, 1, "%"],
					] as const
				).map(([label, key, min, max, step, unit]) => (
					<label key={key}>
						{label}:{" "}
						<strong>
							{input[key]} {unit}
						</strong>
						<input
							type="range"
							min={min}
							max={max}
							step={step}
							value={input[key]}
							onChange={(e) => edit({ [key]: Number(e.target.value) })}
						/>
					</label>
				))}
			</div>
			<fieldset className="hbp-fieldset">
				<legend>Hot water system</legend>
				{(
					[
						["gas", "Gas boiler"],
						["heat-pump", "Heat pump"],
						["electric", "Electric heater"],
					] as const
				).map(([key, label]) => (
					<label className="hbp-check" key={key}>
						<input
							type="radio"
							name="wwhr-system"
							checked={input.system === key}
							onChange={() => edit({ system: key, ...wwhrPresets[key] })}
						/>{" "}
						{label}
					</label>
				))}
			</fieldset>
			<div className="hbp-grid">
				{(
					[
						["Energy price (p/kWh)", "price", 0, 1000, 0.1],
						[
							"Heating efficiency or heat pump COP",
							"efficiency",
							0.01,
							10,
							0.01,
						],
						["Cold water temperature (°C)", "cold", 0, 30, 1],
						["Shower temperature (°C)", "shower", 25, 55, 1],
					] as const
				).map(([label, key, min, max, step]) => (
					<label key={key}>
						{label}
						<input
							type="number"
							min={min}
							max={max}
							step={step}
							value={input[key]}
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
			{result ? (
				<div className="hbp-grid" aria-live="polite">
					<p>
						Annual heat saved
						<br />
						<strong>
							{Math.round(result.heatKwh).toLocaleString("en-GB")} kWh
						</strong>
					</p>
					<p>
						Annual energy cost saved
						<br />
						<strong>{pounds(result.annualPounds)}</strong>
					</p>
					<p>
						20-year cumulative saving
						<br />
						<strong>{pounds(result.twentyYears)}</strong>
					</p>
					<p>
						30-year cumulative saving
						<br />
						<strong>{pounds(result.thirtyYears)}</strong>
					</p>
				</div>
			) : (
				<p role="status">
					Shower temperature must be higher than the cold water temperature.
				</p>
			)}
			<p>
				Assumes daily use and constant temperatures, price and efficiency.
				Cumulative savings exclude inflation, discounting, installation,
				maintenance and replacement costs. Actual recovery depends on the
				installation and use; do not add this estimate to another energy saving
				that already includes it.
			</p>
		</section>
	);
}
