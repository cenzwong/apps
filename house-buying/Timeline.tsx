import { useState } from "react";
import { formatDate } from "./dateFormat";
import { addDays } from "./domain";
import type { Forecast, TaskDates } from "./schedule";
type TimelineTask = {
	id: string;
	title: string;
	lane: string;
	stage: string;
	day: number | null;
};
type Scale = "fit" | "day" | "week" | "month";
const lanes = ["Buyer", "Seller", "Lender", "Legal", "Survey", "Funds"];
const difference = (a: string, b: string) =>
	Math.round(
		(Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86400000,
	);
export function Timeline({
	tasks,
	forecast,
	dates,
	status,
	anchor,
	today,
	selected,
	onSelect,
}: {
	tasks: TimelineTask[];
	forecast: Record<string, Forecast>;
	dates: Record<string, TaskDates>;
	status: Record<string, string>;
	anchor: string;
	today: string;
	selected: string;
	onSelect: (id: string) => void;
}) {
	const [scale, setScale] = useState<Scale>("fit");
	const [calendar, setCalendar] = useState(false);
	const maxDay = Math.max(
		0,
		...tasks.map((t) => forecast[t.id]?.relativeEnd ?? 0),
	);
	const days =
		scale === "fit"
			? maxDay <= 14
				? 1
				: maxDay <= 100
					? 7
					: 30
			: scale === "day"
				? 1
				: scale === "week"
					? 7
					: 30;
	const units = Math.max(8, Math.min(52, Math.ceil((maxDay + 1) / days)));
	const columns = `100px 112px repeat(${units}, minmax(100px, 1fr)) 130px 112px`;
	const gridColumns = `112px repeat(${units}, minmax(100px, 1fr)) 130px 112px`;
	const width = 100 + 112 + units * 100 + 130 + 112;
	const todayOffset = anchor ? difference(today, anchor) : null;
	return (
		<>
			<div className="hbp-actions">
				<label>
					Time scale
					<select
						value={scale}
						onChange={(e) => setScale(e.target.value as Scale)}
					>
						<option value="fit">Fit</option>
						<option value="day">Days</option>
						<option value="week">Weeks</option>
						<option value="month">30-day periods</option>
					</select>
				</label>
				<label>
					Axis
					<select
						value={calendar ? "calendar" : "relative"}
						onChange={(e) => setCalendar(e.target.value === "calendar")}
					>
						<option value="relative">Relative</option>
						<option value="calendar" disabled={!anchor}>
							Calendar dates
						</option>
					</select>
				</label>
			</div>
			<p>
				Research is unscaled before day 0. Later dates beyond the visible scale
				are grouped in an unscaled column; unknown dates are separate. Bars are
				estimates unless labelled actual. Press Tab to select a task, or use the
				agenda.
			</p>
			<section
				className="hbp-timeline"
				aria-label="Purchase timeline"
				tabIndex={0}
			>
				<div
					className="hbp-axis"
					style={{ gridTemplateColumns: columns, minWidth: width }}
				>
					<b>Owner</b>
					<span>Research</span>
					{Array.from({ length: units }, (_, i) => i * days).map((offset) => {
						const date = anchor ? addDays(anchor, offset) : null;
						const isToday =
							calendar &&
							todayOffset !== null &&
							todayOffset >= offset &&
							todayOffset < offset + days;
						return (
							<span key={offset}>
								{calendar && date
									? formatDate(date)
									: days === 1
										? `D${offset}`
										: days === 7
											? `W${offset / 7}`
											: `D${offset}`}
								{isToday && <strong> · Today</strong>}
							</span>
						);
					})}
					<span>Later / unscaled</span>
					<span>Unknown</span>
				</div>
				{lanes.map((lane) => (
					<div
						className={`hbp-lane hbp-lane-${lane.toLowerCase()}`}
						key={lane}
						style={{
							gridTemplateColumns: `100px ${width - 100}px`,
							minWidth: width,
						}}
					>
						<b>{lane}</b>
						<div
							className="hbp-track"
							style={{ gridTemplateColumns: gridColumns }}
						>
							{calendar &&
								todayOffset !== null &&
								todayOffset >= 0 &&
								todayOffset < units * days && (
									<span
										className="hbp-today-line"
										aria-hidden="true"
										style={{ left: 112 + (todayOffset / days) * 100 }}
									/>
								)}
							{tasks
								.filter((t) => t.lane === lane)
								.map((t) => {
									const f = forecast[t.id];
									const d = f?.relativeStart;
									const end = f?.relativeEnd;
									const first =
										d == null
											? t.day === null
												? 1
												: units + 3
											: d < 0
												? 1
												: d >= units * days
													? units + 2
													: 2 + Math.floor(d / days);
									const span =
										d == null || d < 0 || d >= units * days
											? 1
											: Math.max(
													1,
													Math.min(
														units + 2 - first,
														Math.ceil(((end ?? d) - d + 1) / days),
													),
												);
									const actual = Boolean(dates[t.id]?.actualEnd);
									const milestone = ["A1", "E2", "C7"].includes(t.id);
									return (
										<button
											type="button"
											key={t.id}
											className={`${selected === t.id ? "selected " : ""}${actual ? "actual" : ""}`}
											onClick={() => onSelect(t.id)}
											style={{ gridColumn: `${first} / span ${span}` }}
											aria-pressed={selected === t.id}
										>
											<span>
												{milestone ? "◆ " : ""}
												{t.title}
											</span>
											<small>
												{d == null
													? t.day === null
														? "Research"
														: "Unknown"
													: `D${d} · ${actual ? "actual" : "estimate"}`}{" "}
												· {status[t.id] || "not started"}
											</small>
										</button>
									);
								})}
						</div>
					</div>
				))}
			</section>
			<div className="hbp-print-only">
				<h3>Journey agenda</h3>
				<ol>
					{tasks.map((t) => (
						<li key={t.id}>
							{t.lane}: {t.title} — {formatDate(forecast[t.id]?.start)} —{" "}
							{status[t.id] || "not started"}
						</li>
					))}
				</ol>
			</div>
		</>
	);
}
