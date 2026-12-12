import { mortgage } from "./domain";
const money = (n: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		n / 100,
	);
export function Sensitivity({
	loan,
	rate,
	term,
	interestOnly,
}: {
	loan: number;
	rate: number;
	term: number;
	interestOnly: boolean;
}) {
	const rates = [
		...new Set([
			Math.max(0, rate - 2),
			Math.max(0, rate - 1),
			rate,
			Math.min(1000, rate + 1),
			Math.min(1000, rate + 2),
		]),
	];
	const terms = [
		...new Set([Math.max(1, term - 60), term, Math.min(1200, term + 60)]),
	];
	return (
		<details>
			<summary>Rate and term sensitivity</summary>
			<p>
				Constant-rate illustrations using the same scenario loan. These are not
				quotes or forecasts; rates after a fixed period are unknown.
			</p>
			<div className="hbp-table-scroll">
				<table>
					<thead>
						<tr>
							<th>Annual rate</th>
							{terms.map((n) => (
								<th key={n}>{n} months</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rates.map((r) => (
							<tr key={r}>
								<th>{r.toFixed(2)}%</th>
								{terms.map((n) => (
									<td key={n}>
										{money(mortgage(loan, r, n, interestOnly).payment)} / month
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			{interestOnly && (
				<p>These interest-only amounts do not repay the loan principal.</p>
			)}
		</details>
	);
}
