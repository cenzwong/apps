import { addDays } from "./domain";
/** Date-only values are formatted in UTC to avoid a timezone shifting the day. */
export function formatDate(value: string | null | undefined): string {
	if (!value || !addDays(value, 0)) return "Unknown";
	return new Intl.DateTimeFormat("en-GB", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(`${value}T00:00:00Z`));
}
