import { addDays } from "./domain";
export type CalendarEvent = {
	key: string;
	date: string;
	kind:
		| "exchange-deadline"
		| "completion-deadline"
		| "long-stop"
		| "offer-expiry"
		| "task-deadline"
		| "actual-exchange"
		| "actual-completion";
};
const titles: Record<CalendarEvent["kind"], string> = {
	"exchange-deadline": "Exchange deadline",
	"completion-deadline": "Completion deadline",
	"long-stop": "Long-stop date",
	"offer-expiry": "Mortgage offer expiry",
	"task-deadline": "Recorded task deadline",
	"actual-exchange": "Recorded exchange",
	"actual-completion": "Recorded completion",
};
function hash(text: string) {
	let n = 2166136261;
	for (const ch of text) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
	return (n >>> 0).toString(16);
}
/** All-day events include only generic titles and dates, never names or notes. */
export function calendarFile(events: CalendarEvent[], now: Date): string {
	if (!Number.isFinite(now.valueOf())) throw new Error("Invalid timestamp");
	const stamp = now
		.toISOString()
		.replace(/[-:]/g, "")
		.replace(/\.\d{3}/, "");
	const lines = [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//House Buying Planner//EN",
		"CALSCALE:GREGORIAN",
		"METHOD:PUBLISH",
	];
	for (const event of events) {
		const next = addDays(event.date, 1);
		if (!next || !titles[event.kind]) continue;
		const uid = hash(`${event.key}|${event.kind}|${event.date}`);
		lines.push(
			"BEGIN:VEVENT",
			`UID:${uid}@house-buying.local`,
			`DTSTAMP:${stamp}`,
			`DTSTART;VALUE=DATE:${event.date.replace(/-/g, "")}`,
			`DTEND;VALUE=DATE:${next.replace(/-/g, "")}`,
			`SUMMARY:${titles[event.kind]}`,
			"END:VEVENT",
		);
	}
	return [...lines, "END:VCALENDAR", ""].join("\r\n");
}
