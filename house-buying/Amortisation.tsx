import { Button } from "../src/components/ui/button";
import type { mortgage } from "./domain";
type Result = ReturnType<typeof mortgage>;
const money = (n: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		n / 100,
	);
function download(schedule: Result["schedule"]) {
	const rows = [
		"Month,Payment GBP,Interest GBP,Principal GBP,Balance GBP",
		...schedule.map((r) =>
			[
				r.month,
				(r.payment / 100).toFixed(2),
				(r.interest / 100).toFixed(2),
				(r.principal / 100).toFixed(2),
				(r.balance / 100).toFixed(2),
			].join(","),
		),
	];
	const url = URL.createObjectURL(
		new Blob([rows.join("\r\n") + "\r\n"], { type: "text/csv;charset=utf-8" }),
	);
	const a = document.createElement("a");
	a.href = url;
	a.download = "mortgage-amortisation.csv";
	a.click();
	URL.revokeObjectURL(url);
}
export function Amortisation({
	result,
	loan,
	price,
}: {
	result: Result;
	loan: number;
	price: number;
}) {
	const yearly = result.annual.map((a, i) => {
		const rows = result.schedule.slice(i * 12, a.month);
		return {
			month: a.month,
			interest: rows.reduce((sum, r) => sum + r.interest, 0),
			principal: rows.reduce((sum, r) => sum + r.principal, 0),
		};
	});
	const maxAnnual = Math.max(1, ...yearly.map((a) => a.interest + a.principal));
	const max = Math.max(1, loan);
	const points = [{ month: 0, balance: loan }, ...result.annual];
	const x = (month: number) =>
		20 + (month / (result.schedule.length || 1)) * 560;
	const y = (balance: number) => 180 - (balance / max) * 160;
	return (
		<details>
			<summary>Amortisation, balance chart and CSV</summary>
			<p>
				The graph holds the scenario’s current rate and price constant for
				illustration. Future rates, value and lender rounding may differ.
				Negative equity is possible; this is not a property-value forecast.
			</p>
			<svg
				viewBox="0 0 600 210"
				className="hbp-chart"
				role="img"
				aria-label="Illustrative mortgage balance over the term, with a detailed annual table below"
			>
				<line x1="20" y1="180" x2="580" y2="180" stroke="var(--border)" />
				<polyline
					fill="none"
					stroke="var(--chart-1)"
					strokeWidth="3"
					points={points.map((p) => `${x(p.month)},${y(p.balance)}`).join(" ")}
				/>
				<text x="20" y="204" fill="var(--foreground)">
					Start
				</text>
				<text x="520" y="204" fill="var(--foreground)">
					Term
				</text>
			</svg>
			<p>
				<span className="hbp-key-interest">■</span> Interest &nbsp;{" "}
				<span className="hbp-key-principal">■</span> Principal
			</p>
			<svg
				viewBox="0 0 600 160"
				className="hbp-chart"
				role="img"
				aria-label="Annual interest and principal payments, with exact values in the table below"
			>
				{yearly.map((row, i) => {
					const width = 560 / Math.max(1, yearly.length),
						heightInterest = (row.interest / maxAnnual) * 130,
						heightPrincipal = (row.principal / maxAnnual) * 130;
					return (
						<g key={row.month}>
							<rect
								x={20 + i * width}
								y={140 - heightInterest}
								width={Math.max(1, width - 2)}
								height={heightInterest}
								fill="var(--chart-1)"
							/>
							<rect
								x={20 + i * width}
								y={140 - heightInterest - heightPrincipal}
								width={Math.max(1, width - 2)}
								height={heightPrincipal}
								fill="var(--chart-2)"
							/>
						</g>
					);
				})}
			</svg>
			<div className="hbp-table-scroll">
				<table>
					<caption>Annual mortgage amounts</caption>
					<thead>
						<tr>
							<th>Month</th>
							<th>Payment total in year</th>
							<th>Interest in year</th>
							<th>Principal in year</th>
							<th>Balance</th>
							<th>Equity at unchanged price</th>
						</tr>
					</thead>
					<tbody>
						{result.annual.map((a, i) => {
							const year = result.schedule.slice(i * 12, a.month);
							const sum = (key: "payment" | "interest" | "principal") =>
								year.reduce((total, row) => total + row[key], 0);
							return (
								<tr key={a.month}>
									<td>{a.month}</td>
									<td>{money(sum("payment"))}</td>
									<td>{money(sum("interest"))}</td>
									<td>{money(sum("principal"))}</td>
									<td>{money(a.balance)}</td>
									<td>{money(price - a.balance)}</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
			<Button onClick={() => download(result.schedule)}>
				Export monthly amortisation CSV
			</Button>
		</details>
	);
}
