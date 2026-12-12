import { addDays } from "./domain";
export type Contact = {
	id: string;
	role: string;
	name: string;
	organisation: string;
	details: string;
	notes: string;
};
export type Snag = {
	id: string;
	room: string;
	category: string;
	description: string;
	severity: "low" | "medium" | "high" | "unknown";
	found: string;
	reported: string;
	targetReply: string;
	fixed: string;
	status: "open" | "reported" | "in-progress" | "fixed";
	evidence: string;
};
export type Maintenance = {
	id: string;
	component: string;
	installed: string;
	warrantyEnd: string;
	intervalMonths: string;
	supplier: string;
	estimatedCost: string;
	notes: string;
};
export type Records = {
	contacts: Contact[];
	snags: Snag[];
	maintenance: Maintenance[];
};
export function emptyRecords(): Records {
	return { contacts: [], snags: [], maintenance: [] };
}
const record = (x: unknown): x is Record<string, unknown> =>
	!!x && typeof x === "object" && !Array.isArray(x);
const strings = (x: Record<string, unknown>, keys: string[]) =>
	keys.every((k) => typeof x[k] === "string");
const dates = (x: Record<string, unknown>, keys: string[]) =>
	keys.every(
		(k) =>
			typeof x[k] === "string" &&
			(x[k] === "" || addDays(x[k] as string, 0) !== null),
	);
export function validRecords(value: unknown): value is Records {
	if (
		!record(value) ||
		!Array.isArray(value.contacts) ||
		!Array.isArray(value.snags) ||
		!Array.isArray(value.maintenance)
	)
		return false;
	const ids = new Set<string>();
	const unique = (o: Record<string, unknown>) =>
		typeof o.id === "string" && !!o.id && !ids.has(o.id) && !!ids.add(o.id);
	return (
		value.contacts.every(
			(x) =>
				record(x) &&
				unique(x) &&
				strings(x, ["role", "name", "organisation", "details", "notes"]),
		) &&
		value.snags.every(
			(x) =>
				record(x) &&
				unique(x) &&
				strings(x, [
					"room",
					"category",
					"description",
					"found",
					"reported",
					"targetReply",
					"fixed",
					"evidence",
				]) &&
				dates(x, ["found", "reported", "targetReply", "fixed"]) &&
				["low", "medium", "high", "unknown"].includes(x.severity as string) &&
				["open", "reported", "in-progress", "fixed"].includes(
					x.status as string,
				),
		) &&
		value.maintenance.every(
			(x) =>
				record(x) &&
				unique(x) &&
				strings(x, [
					"component",
					"installed",
					"warrantyEnd",
					"intervalMonths",
					"supplier",
					"estimatedCost",
					"notes",
				]) &&
				dates(x, ["installed", "warrantyEnd"]),
		)
	);
}
/** Quote fields and neutralise spreadsheet formulas without altering stored data. */
export function csvCell(value: string): string {
	const safe = /^[\s]*[=+\-@\t\r]/.test(value) ? `'${value}` : value;
	return `"${safe.replace(/"/g, '""')}"`;
}
export function snagCsv(snags: Snag[]): string {
	const headings = [
		"Room",
		"Category",
		"Description",
		"Severity",
		"Found",
		"Reported",
		"Target reply",
		"Fixed",
		"Status",
		"Evidence note",
	];
	return (
		[
			headings,
			...snags.map((s) => [
				s.room,
				s.category,
				s.description,
				s.severity,
				s.found,
				s.reported,
				s.targetReply,
				s.fixed,
				s.status,
				s.evidence,
			]),
		]
			.map((row) => row.map(csvCell).join(","))
			.join("\r\n") + "\r\n"
	);
}
