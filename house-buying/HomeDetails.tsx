import { Button } from "../src/components/ui/button";
import { csvCell } from "./records";
import { formatDate } from "./dateFormat";
import { addDays } from "./domain";
export const propertyFields = [
	"Address / area",
	"Listing URL",
	"Property type",
	"House type",
	"Build stage",
	"Expected completion / long stop",
	"Bedrooms",
	"Floor area / plot dimensions",
	"Orientation and daylight",
	"EPC / energy evidence",
	"Parking rights",
	"Garden and boundaries",
	"Estate / service / ground charges",
	"Warranty",
	"Incentives and conditions",
	"Broker requirement claim",
	"Broadband / fibre",
	"Commute cost and time",
	"Planning and flood risks",
	"Road and drainage adoption",
	"Restrictive covenants",
	"Solar PV / battery",
	"Heating and ventilation",
	"Glazing",
	"EV charging",
	"Certification evidence",
	"Equipment service / replacement costs",
	"Inspection and aftercare rights",
] as const;
export type EvidenceStatus =
	| "unknown"
	| "advertised"
	| "verbal"
	| "written plot-specific"
	| "solicitor-confirmed";
export type FieldEvidence = {
	status: EvidenceStatus;
	source: string;
	date: string;
	note: string;
};
export type EvidenceMap = Record<string, FieldEvidence>;
export type ViewingAnswer = {
	question: string;
	answer: string;
	evidence: EvidenceStatus;
	followUp: string;
};
export type ViewingMap = Record<string, ViewingAnswer>;
const statuses: EvidenceStatus[] = [
	"unknown",
	"advertised",
	"verbal",
	"written plot-specific",
	"solicitor-confirmed",
];
const isRecord = (v: unknown): v is Record<string, unknown> =>
	!!v && typeof v === "object" && !Array.isArray(v);
export function validEvidence(value: unknown): value is EvidenceMap {
	return (
		isRecord(value) &&
		Object.values(value).every(
			(e) =>
				isRecord(e) &&
				statuses.includes(e.status as EvidenceStatus) &&
				typeof e.source === "string" &&
				typeof e.date === "string" &&
				(e.date === "" || addDays(e.date, 0) !== null) &&
				typeof e.note === "string",
		)
	);
}
export function validViewing(value: unknown): value is ViewingMap {
	return (
		isRecord(value) &&
		Object.values(value).every(
			(q) =>
				isRecord(q) &&
				typeof q.question === "string" &&
				typeof q.answer === "string" &&
				statuses.includes(q.evidence as EvidenceStatus) &&
				typeof q.followUp === "string",
		)
	);
}
const viewingSeed: Record<string, string> = {
	dimensions:
		"What are the plot dimensions, boundaries, orientation and daylight?",
	location:
		"What roads, future phases, planning or flood risks affect this plot?",
	parking:
		"What parking is owned or available by right, and where is it shown on title?",
	drainage: "Who owns and maintains the roads, drainage and shared spaces?",
	fabric:
		"What insulation, ventilation, glazing and energy evidence apply to this plot?",
	equipment:
		"What are the equipment specifications, warranties and servicing costs?",
	utilities: "What utility connections and fibre broadband are available?",
	charges:
		"What management, service or ground charges apply and how can they change?",
	incentives: "Which plot-specific incentives and conditions are written down?",
	reservation: "What are the reservation fee, refund and credit terms?",
	dates:
		"What is the exchange deadline, completion target, notice and long-stop date?",
	aftercare: "What inspection rights, warranty and aftercare process apply?",
};
const safeUrl = (text: string) => {
	try {
		const url = new URL(text);
		return ["http:", "https:"].includes(url.protocol) ? url.href : null;
	} catch {
		return null;
	}
};
function download(name: string, text: string) {
	const url = URL.createObjectURL(
		new Blob(["\uFEFF", text], { type: "text/csv;charset=utf-8" }),
	);
	const a = document.createElement("a");
	a.href = url;
	a.download = name;
	a.click();
	URL.revokeObjectURL(url);
}
export function HomeDetails({
	value,
	evidence,
	onChange,
	onEvidence,
}: {
	value: Record<string, string>;
	evidence?: EvidenceMap;
	onChange: (details: Record<string, string>) => void;
	onEvidence: (evidence: EvidenceMap) => void;
}) {
	const entries = evidence || {};
	return (
		<details>
			<summary>Plot details and evidence</summary>
			<p>
				Leave unknown details blank. Development-wide marketing does not
				establish the specification of this plot.
			</p>
			<div className="hbp-grid">
				{propertyFields.map((field) => {
					const info = entries[field] || {
						status: "unknown" as const,
						source: "",
						date: "",
						note: "",
					};
					const change = (patch: Partial<FieldEvidence>) =>
						onEvidence({ ...entries, [field]: { ...info, ...patch } });
					const url = safeUrl(info.source);
					return (
						<div key={field}>
							<label>
								{field}
								<input
									value={value[field] || ""}
									onChange={(e) =>
										onChange({ ...value, [field]: e.target.value })
									}
								/>
							</label>
							{field === "Listing URL" && safeUrl(value[field] || "") && (
								<a
									href={safeUrl(value[field] || "") || undefined}
									target="_blank"
									rel="noopener noreferrer"
								>
									Open listing ↗
								</a>
							)}
							<details>
								<summary>Evidence: {info.status}</summary>
								<label>
									Evidence status for {field}
									<select
										value={info.status}
										onChange={(e) =>
											change({ status: e.target.value as EvidenceStatus })
										}
									>
										{statuses.map((status) => (
											<option key={status}>{status}</option>
										))}
									</select>
								</label>
								<label>
									Source URL for {field}
									<input
										type="url"
										value={info.source}
										onChange={(e) => change({ source: e.target.value })}
									/>
								</label>
								{url && (
									<a href={url} target="_blank" rel="noopener noreferrer">
										Open source ↗
									</a>
								)}
								<label>
									Source date for {field}
									<input
										type="date"
										value={info.date}
										onChange={(e) => change({ date: e.target.value })}
									/>
								</label>
								<label>
									Evidence note for {field}
									<input
										value={info.note}
										onChange={(e) => change({ note: e.target.value })}
									/>
								</label>
							</details>
						</div>
					);
				})}
			</div>
			<label>
				General source and evidence notes
				<textarea
					value={value["Source and evidence"] || ""}
					onChange={(e) =>
						onChange({ ...value, "Source and evidence": e.target.value })
					}
				/>
			</label>
		</details>
	);
}
export function ViewingChecklist({
	value,
	onChange,
	onFollowUp,
}: {
	value?: ViewingMap;
	onChange: (answers: ViewingMap) => void;
	onFollowUp: (question: string) => void;
}) {
	const answers = value || {};
	const keys = [
		...Object.keys(viewingSeed),
		...Object.keys(answers).filter((k) => !(k in viewingSeed)),
	];
	const get = (key: string): ViewingAnswer =>
		answers[key] || {
			question: viewingSeed[key] || "",
			answer: "",
			evidence: "unknown",
			followUp: "",
		};
	const change = (key: string, patch: Partial<ViewingAnswer>) =>
		onChange({ ...answers, [key]: { ...get(key), ...patch } });
	return (
		<details>
			<summary>Viewing checklist and questions</summary>
			<p>
				Keep answers and evidence separate from marketing claims. Add follow-up
				tasks to the active scenario when useful.
			</p>
			{keys.map((key) => {
				const entry = get(key);
				return (
					<fieldset className="hbp-fieldset" key={key}>
						<legend>{entry.question || "Custom question"}</legend>
						{!(key in viewingSeed) && (
							<label>
								Question
								<input
									value={entry.question}
									onChange={(e) => change(key, { question: e.target.value })}
								/>
							</label>
						)}
						<label>
							Answer / notes
							<textarea
								value={entry.answer}
								onChange={(e) => change(key, { answer: e.target.value })}
							/>
						</label>
						<label>
							Evidence
							<select
								value={entry.evidence}
								onChange={(e) =>
									change(key, { evidence: e.target.value as EvidenceStatus })
								}
							>
								{statuses.map((status) => (
									<option key={status}>{status}</option>
								))}
							</select>
						</label>
						<label>
							Follow-up
							<input
								value={entry.followUp}
								onChange={(e) => change(key, { followUp: e.target.value })}
							/>
						</label>
						<div className="hbp-actions">
							<Button
								disabled={!entry.followUp.trim()}
								onClick={() => onFollowUp(entry.followUp)}
							>
								Add follow-up task
							</Button>
							{!(key in viewingSeed) && (
								<Button
									onClick={() => {
										const next = { ...answers };
										delete next[key];
										onChange(next);
									}}
								>
									Delete question
								</Button>
							)}
						</div>
					</fieldset>
				);
			})}
			<div className="hbp-actions">
				<Button
					onClick={() => {
						const key = `custom-${globalThis.crypto?.randomUUID?.() || Date.now()}`;
						onChange({
							...answers,
							[key]: {
								question: "",
								answer: "",
								evidence: "unknown",
								followUp: "",
							},
						});
					}}
				>
					Add question
				</Button>
				<Button
					onClick={() => {
						const rows = [
							["Question", "Answer", "Evidence", "Follow-up"],
							...keys.map((key) => {
								const entry = get(key);
								return [
									entry.question,
									entry.answer,
									entry.evidence,
									entry.followUp,
								];
							}),
						];
						download(
							"viewing-sheet.csv",
							rows.map((row) => row.map(csvCell).join(",")).join("\r\n") +
								"\r\n",
						);
					}}
				>
					Export viewing sheet CSV
				</Button>
				<Button onClick={() => window.print()}>Print viewing sheet</Button>
			</div>
		</details>
	);
}
type ComparableHome = {
	id: string;
	name: string;
	price: number;
	agreedPrice?: number | null;
	status?: string;
	tenure: string;
	evidence: string;
	viewing: string;
	details?: Record<string, string>;
	evidenceByField?: EvidenceMap;
};
export function HomeComparison({ homes }: { homes: ComparableHome[] }) {
	if (homes.length < 2) return null;
	const get = (h: ComparableHome, field: string) =>
		field === "Price"
			? h.price
				? new Intl.NumberFormat("en-GB", {
						style: "currency",
						currency: "GBP",
					}).format(h.price / 100)
				: "Unknown"
			: field === "Agreed price"
				? h.agreedPrice == null
					? "Unknown"
					: new Intl.NumberFormat("en-GB", {
							style: "currency",
							currency: "GBP",
						}).format(h.agreedPrice / 100)
				: field === "Status"
					? h.status || "Unknown"
					: field === "Tenure"
						? h.tenure || "Unknown"
						: field === "Evidence"
							? h.evidence
							: field === "Viewing"
								? formatDate(h.viewing)
								: h.details?.[field] || "Unknown";
	return (
		<section className="hbp-panel">
			<h3>Compare saved homes</h3>
			<p>
				Differences between known values are highlighted. Unknown information
				does not count as a negative feature.
			</p>
			<div className="hbp-table-scroll">
				<table>
					<thead>
						<tr>
							<th>Feature</th>
							{homes.map((h) => (
								<th key={h.id}>
									{h.name}
									<small>
										{" "}
										·{" "}
										{
											propertyFields.filter((f) =>
												Boolean(h.details?.[f]?.trim()),
											).length
										}{" "}
										of {propertyFields.length} detail fields filled
									</small>
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{(
							[
								"Price",
								"Agreed price",
								"Status",
								"Tenure",
								"Evidence",
								"Viewing",
								...propertyFields,
							] as const
						).map((field) => {
							const distinct = new Set(
								homes.map((h) => get(h, field)).filter((v) => v !== "Unknown"),
							);
							return (
								<tr key={field}>
									<th>{field}</th>
									{homes.map((h) => (
										<td
											key={h.id}
											className={
												distinct.size > 1 && get(h, field) !== "Unknown"
													? "hbp-difference"
													: undefined
											}
										>
											{get(h, field)}
											{h.evidenceByField?.[field] && (
												<small> · {h.evidenceByField[field].status}</small>
											)}
										</td>
									))}
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</section>
	);
}
