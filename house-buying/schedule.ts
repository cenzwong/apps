import { addDays } from "./domain";

export type ScheduleTask = { id: string; day: number | null; after: string[] };
export type TaskDates = {
	plannedStart?: string;
	plannedEnd?: string;
	contractualDue?: string;
	actualEnd?: string;
	overrideReason?: string;
};
export type Forecast = {
	start: string | null;
	end: string | null;
	relativeStart: number | null;
	relativeEnd: number | null;
};
const durations: Record<string, number> = {
	M1: 7,
	M2: 9,
	M3: 21,
	M4: 14,
	L1: 10,
	L2: 13,
	L3: 28,
	L4: 32,
	L5: 28,
	L6: 7,
	F1: 7,
	E1: 0,
	E2: 0,
	C1: 0,
	C2: 0,
	C3: 0,
	C4: 0,
	C5: 7,
	C6: 0,
	C7: 0,
	C8: 0,
	P1: 0,
	P2: 0,
	P3: 0,
	P4: 0,
};
const resaleOffsets: Record<string, number> = {
	E1: 56,
	E2: 56,
	C2: 56,
	C4: 63,
	C5: 63,
	C6: 67,
	C7: 70,
	C8: 70,
	P1: 84,
	P2: 84,
	P3: 84,
	P4: 84,
	I1: 63,
	I2: 56,
};
const dateDays = (a: string, b: string) =>
	Math.round(
		(Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86400000,
	);
/** Estimates only: explicit actual dates are evidence; contractual dates are never shifted. */
export function schedule(
	tasks: ScheduleTask[],
	anchor: string,
	type: string,
	status: Record<string, string>,
	dates: Record<string, TaskDates> = {},
): Record<string, Forecast> {
	const byId = new Map(tasks.map((t) => [t.id, t]));
	if (byId.size !== tasks.length) throw new Error("Duplicate task ID");
	const results: Record<string, Forecast> = Object.create(null);
	const visiting = new Set<string>();
	const offplanReady = Boolean(
		dates.C2?.actualEnd ||
			dates.C2?.plannedEnd ||
			dates.C2?.plannedStart ||
			dates.C7?.actualEnd ||
			dates.C7?.plannedStart,
	);
	const visit = (t: ScheduleTask): Forecast => {
		if (results[t.id]) return results[t.id];
		if (visiting.has(t.id)) throw new Error(`Dependency cycle at ${t.id}`);
		visiting.add(t.id);
		const prerequisites = t.after
			.filter((id) => byId.has(id) && status[id] !== "not-applicable")
			.map((id) => visit(byId.get(id)!));
		const entry = dates[t.id] || {};
		const unknownOffplan =
			type === "offplan" &&
			!offplanReady &&
			[
				"C2",
				"C3",
				"C4",
				"C5",
				"C6",
				"C7",
				"C8",
				"P1",
				"P2",
				"P3",
				"P4",
			].includes(t.id);
		let relativeStart =
			type === "resale" && t.day !== null
				? (resaleOffsets[t.id] ?? t.day)
				: t.day;
		if (
			relativeStart !== null &&
			prerequisites.some((p) => p.relativeEnd === null)
		)
			relativeStart = null;
		if (relativeStart !== null)
			for (const p of prerequisites)
				relativeStart = Math.max(relativeStart, p.relativeEnd!);
		if (unknownOffplan && !entry.plannedStart && !entry.actualEnd)
			relativeStart = null;
		if (anchor && entry.plannedStart && addDays(entry.plannedStart, 0))
			relativeStart = dateDays(entry.plannedStart, anchor);
		let start =
			anchor && relativeStart !== null ? addDays(anchor, relativeStart) : null;
		if (entry.plannedStart && addDays(entry.plannedStart, 0))
			start = entry.plannedStart;
		let relativeEnd =
			relativeStart === null ? null : relativeStart + (durations[t.id] || 0);
		let end = start ? addDays(start, durations[t.id] || 0) : null;
		if (entry.plannedEnd && addDays(entry.plannedEnd, 0)) {
			end = entry.plannedEnd;
			relativeEnd = anchor ? dateDays(end, anchor) : null;
		}
		if (entry.actualEnd && addDays(entry.actualEnd, 0)) {
			end = entry.actualEnd;
			relativeEnd = anchor ? dateDays(end, anchor) : null;
		}
		visiting.delete(t.id);
		const result = { start, end, relativeStart, relativeEnd };
		results[t.id] = result;
		return result;
	};
	for (const t of tasks) visit(t);
	return results;
}

/** Validates the complete graph before applicability filters remove optional tasks. */
export function validGraph(tasks: ScheduleTask[]): boolean {
	const byId = new Map(tasks.map((t) => [t.id, t]));
	if (byId.size !== tasks.length) return false;
	const visiting = new Set<string>(),
		visited = new Set<string>();
	const visit = (id: string): boolean => {
		if (visiting.has(id)) return false;
		if (visited.has(id)) return true;
		const task = byId.get(id);
		if (!task) return false;
		visiting.add(id);
		for (const dependency of task.after) if (!visit(dependency)) return false;
		visiting.delete(id);
		visited.add(id);
		return true;
	};
	return tasks.every((task) => visit(task.id));
}
