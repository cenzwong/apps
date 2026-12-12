import { formatDate } from "./dateFormat";
type SummaryTask = { id: string; stage: string };
type Deadline = { label: string; date: string; actual?: string; task?: string };
export function OverviewExtras({
	tasks,
	status,
	deadlines,
	today,
	gap,
}: {
	tasks: SummaryTask[];
	status: Record<string, string>;
	deadlines: Deadline[];
	today: string;
	gap: number | null;
}) {
	const stages = [
		"Research",
		"Agree",
		"Due diligence",
		"Exchange",
		"Pre-completion",
		"Completion",
		"Aftercare",
	];
	const known = deadlines
		.filter((d) => d.date)
		.sort((a, b) => a.date.localeCompare(b.date));
	const cash = (n: number) =>
		new Intl.NumberFormat("en-GB", {
			style: "currency",
			currency: "GBP",
		}).format(n / 100);
	return (
		<>
			<section className="hbp-panel">
				<h3>Stage readiness</h3>
				<p>
					Counts include applicable tasks only. Time passing does not complete a
					stage.
				</p>
				<div className="hbp-stage-strip">
					{stages.map((stage) => {
						const included = tasks.filter(
							(t) =>
								t.stage === stage &&
								!["not-applicable", "cancelled"].includes(status[t.id] || ""),
						);
						const complete = included.filter(
							(t) => status[t.id] === "done",
						).length;
						return (
							<a href="#journey" key={stage}>
								<strong>{stage}</strong>
								<small>
									{included.length
										? `${complete} of ${included.length} tasks complete`
										: "No applicable tasks"}
								</small>
							</a>
						);
					})}
				</div>
			</section>
			<section className="hbp-panel">
				<h3>Confirmed dates and funding</h3>
				<p>
					{gap === null
						? "Funding gap is unknown until dates, costs, tax, reserve and confirmed sources are entered in Money."
						: gap < 0
							? `Estimated completion funding gap: ${cash(-gap)}.`
							: `Estimated completion surplus after reserve: ${cash(gap)}.`}
				</p>
				{known.length ? (
					<ul>
						{known.map((d) => {
							const outcome = d.actual
								? d.actual > d.date
									? "actual date after deadline"
									: "actual date on or before deadline"
								: d.date < today
									? "date has passed"
									: "upcoming";
							return (
								<li key={`${d.label}:${d.date}`}>
									<a href={d.task ? `#journey?task=${d.task}` : "#journey"}>
										{d.label}
									</a>
									: {formatDate(d.date)} · {outcome}
									{d.actual ? ` (${formatDate(d.actual)})` : ""}
								</li>
							);
						})}
					</ul>
				) : (
					<p>No contractual dates recorded. Estimates are not deadlines.</p>
				)}
				<p>
					Review dates with your conveyancer; no background reminders are sent.
				</p>
			</section>
		</>
	);
}
