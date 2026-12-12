import { addDays } from "./domain";
export const documentNames = [
	"Identity / share code if requested",
	"Payslips",
	"Bank statements",
	"Credit commitments",
	"Address / employment history",
	"Source of deposit",
	"Gift letter",
	"Mortgage offer",
	"Reservation agreement",
	"Contracts and searches",
	"Completion statement",
	"Warranty",
];
const oldNames: Record<string, string> = {
	"Identity / share code if requested": "Identity",
	"Address / employment history": "Address / employment history",
	"Credit commitments": "Credit commitments",
};
export type ReadinessEntry = {
	status:
		| "unknown"
		| "not needed"
		| "requested"
		| "ready"
		| "shared"
		| "verified";
	date: string;
	reference: string;
};
export type ReadinessMap = Record<string, ReadinessEntry>;
export function validReadiness(value: unknown): value is ReadinessMap {
	if (!value || typeof value !== "object" || Array.isArray(value)) return false;
	return Object.values(value).every(
		(item) =>
			item &&
			typeof item === "object" &&
			!Array.isArray(item) &&
			[
				"unknown",
				"not needed",
				"requested",
				"ready",
				"shared",
				"verified",
			].includes(item.status) &&
			typeof item.date === "string" &&
			(item.date === "" || addDays(item.date, 0) !== null) &&
			typeof item.reference === "string",
	);
}
export function Readiness({
	value,
	legacy,
	buyer,
	onChange,
}: {
	value?: ReadinessMap;
	legacy: Record<string, string>;
	buyer: string;
	onChange: (value: ReadinessMap) => void;
}) {
	const get = (name: string): ReadinessEntry => {
		const key = `${buyer}:${name}`;
		if (value?.[key]) return value[key];
		const oldKey =
			buyer === "Buyer 1"
				? oldNames[name] || name
				: `${buyer}:${oldNames[name] || name}`;
		const status = legacy[oldKey];
		return {
			status: [
				"not needed",
				"requested",
				"ready",
				"shared",
				"verified",
			].includes(status)
				? (status as ReadinessEntry["status"])
				: "unknown",
			date: "",
			reference: "",
		};
	};
	return (
		<>
			<p>
				Track readiness only. Never enter a passport, share code, account number
				or document contents. References should not contain sensitive details.
			</p>
			{documentNames.map((name) => {
				const current = get(name),
					key = `${buyer}:${name}`;
				const change = (patch: Partial<ReadinessEntry>) =>
					onChange({ ...value, [key]: { ...current, ...patch } });
				return (
					<fieldset className="hbp-fieldset" key={name}>
						<legend>{name}</legend>
						<div className="hbp-grid">
							<label>
								Status
								<select
									value={current.status}
									onChange={(e) =>
										change({
											status: e.target.value as ReadinessEntry["status"],
										})
									}
								>
									{[
										"unknown",
										"not needed",
										"requested",
										"ready",
										"shared",
										"verified",
									].map((x) => (
										<option key={x}>{x}</option>
									))}
								</select>
							</label>
							<label>
								Status date
								<input
									type="date"
									value={current.date}
									onChange={(e) => change({ date: e.target.value })}
								/>
							</label>
							<label>
								Non-sensitive reference
								<input
									value={current.reference}
									onChange={(e) => change({ reference: e.target.value })}
								/>
							</label>
						</div>
					</fieldset>
				);
			})}
		</>
	);
}
