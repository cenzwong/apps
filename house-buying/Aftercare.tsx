import { Button } from "../src/components/ui/button";
import {
	emptyRecords,
	snagCsv,
	type Contact,
	type Maintenance,
	type Records,
	type Snag,
} from "./records";
const id = () =>
	globalThis.crypto?.randomUUID?.() ||
	`${Date.now()}-${Math.random().toString(36).slice(2)}`;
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
export function Aftercare({
	value,
	onChange,
}: {
	value?: Records;
	onChange: (records: Records) => void;
}) {
	const data = value || emptyRecords();
	const editContact = (index: number, patch: Partial<Contact>) =>
		onChange({
			...data,
			contacts: data.contacts.map((x, i) =>
				i === index ? { ...x, ...patch } : x,
			),
		});
	const editSnag = (index: number, patch: Partial<Snag>) =>
		onChange({
			...data,
			snags: data.snags.map((x, i) => (i === index ? { ...x, ...patch } : x)),
		});
	const editMaintenance = (index: number, patch: Partial<Maintenance>) =>
		onChange({
			...data,
			maintenance: data.maintenance.map((x, i) =>
				i === index ? { ...x, ...patch } : x,
			),
		});
	return (
		<>
			<section className="hbp-panel">
				<h3>Contacts</h3>
				<p>Stored only in this browser; no messages are sent.</p>
				{data.contacts.map((c, i) => (
					<fieldset className="hbp-fieldset" key={c.id}>
						<legend>Contact {i + 1}</legend>
						<div className="hbp-grid">
							{(["role", "name", "organisation", "details"] as const).map(
								(key) => (
									<label key={key}>
										{
											(
												{
													role: "Role",
													name: "Name",
													organisation: "Organisation",
													details: "Contact details",
												} as const
											)[key]
										}
										<input
											value={c[key]}
											onChange={(e) =>
												editContact(i, { [key]: e.target.value })
											}
										/>
									</label>
								),
							)}
						</div>
						<label>
							Notes
							<textarea
								value={c.notes}
								onChange={(e) => editContact(i, { notes: e.target.value })}
							/>
						</label>
						<Button
							onClick={() => {
								if (confirm("Delete this contact?"))
									onChange({
										...data,
										contacts: data.contacts.filter((_, n) => n !== i),
									});
							}}
						>
							Delete contact
						</Button>
					</fieldset>
				))}
				<Button
					onClick={() =>
						onChange({
							...data,
							contacts: [
								...data.contacts,
								{
									id: id(),
									role: "",
									name: "",
									organisation: "",
									details: "",
									notes: "",
								},
							],
						})
					}
				>
					Add contact
				</Button>
			</section>
			<section className="hbp-panel">
				<h3>Aftercare and snagging</h3>
				<p>
					Pre-completion inspection is separate from post-completion snagging.
					An issue does not automatically entitle a buyer to delay completion.
					Do not upload photos or sensitive documents.
				</p>
				<a
					href="https://www.nhqb.org.uk/resources/"
					target="_blank"
					rel="noopener noreferrer"
				>
					Official inspection resources ↗
				</a>
				{data.snags.map((snag, i) => (
					<fieldset className="hbp-fieldset" key={snag.id}>
						<legend>Issue {i + 1}</legend>
						<div className="hbp-grid">
							{(["room", "category"] as const).map((key) => (
								<label key={key}>
									{key === "room" ? "Room" : "Category"}
									<input
										value={snag[key]}
										onChange={(e) => editSnag(i, { [key]: e.target.value })}
									/>
								</label>
							))}
							<label>
								Severity
								<select
									value={snag.severity}
									onChange={(e) =>
										editSnag(i, {
											severity: e.target.value as Snag["severity"],
										})
									}
								>
									{["unknown", "low", "medium", "high"].map((x) => (
										<option key={x}>{x}</option>
									))}
								</select>
							</label>
							<label>
								Status
								<select
									value={snag.status}
									onChange={(e) =>
										editSnag(i, { status: e.target.value as Snag["status"] })
									}
								>
									{["open", "reported", "in-progress", "fixed"].map((x) => (
										<option key={x}>{x}</option>
									))}
								</select>
							</label>
							{(["found", "reported", "targetReply", "fixed"] as const).map(
								(key) => (
									<label key={key}>
										{
											(
												{
													found: "Date found",
													reported: "Date reported",
													targetReply: "Target reply",
													fixed: "Date fixed",
												} as const
											)[key]
										}
										<input
											type="date"
											value={snag[key]}
											onChange={(e) => editSnag(i, { [key]: e.target.value })}
										/>
									</label>
								),
							)}
						</div>
						<label>
							Description
							<textarea
								value={snag.description}
								onChange={(e) => editSnag(i, { description: e.target.value })}
							/>
						</label>
						<label>
							Evidence note
							<textarea
								value={snag.evidence}
								onChange={(e) => editSnag(i, { evidence: e.target.value })}
							/>
						</label>
						<Button
							onClick={() => {
								if (confirm("Delete this issue?"))
									onChange({
										...data,
										snags: data.snags.filter((_, n) => n !== i),
									});
							}}
						>
							Delete issue
						</Button>
					</fieldset>
				))}
				<div className="hbp-actions">
					<Button
						onClick={() =>
							onChange({
								...data,
								snags: [
									...data.snags,
									{
										id: id(),
										room: "",
										category: "",
										description: "",
										severity: "unknown",
										found: "",
										reported: "",
										targetReply: "",
										fixed: "",
										status: "open",
										evidence: "",
									},
								],
							})
						}
					>
						Add issue
					</Button>
					<Button
						onClick={() =>
							download("house-buying-snags.csv", snagCsv(data.snags))
						}
					>
						Export snag CSV
					</Button>
					<Button onClick={() => window.print()}>Print report</Button>
				</div>
			</section>
			<section className="hbp-panel">
				<h3>Maintenance and renewal</h3>
				{data.maintenance.map((item, i) => (
					<fieldset className="hbp-fieldset" key={item.id}>
						<legend>Maintenance item {i + 1}</legend>
						<div className="hbp-grid">
							{(
								[
									"component",
									"supplier",
									"intervalMonths",
									"estimatedCost",
								] as const
							).map((key) => (
								<label key={key}>
									{
										(
											{
												component: "Component / renewal",
												supplier: "Supplier",
												intervalMonths: "Service interval (months)",
												estimatedCost: "Estimated cost (£)",
											} as const
										)[key]
									}
									<input
										type={
											key === "intervalMonths" || key === "estimatedCost"
												? "number"
												: "text"
										}
										min={
											key === "intervalMonths" || key === "estimatedCost"
												? "0"
												: undefined
										}
										value={item[key]}
										onChange={(e) =>
											editMaintenance(i, { [key]: e.target.value })
										}
									/>
								</label>
							))}
							{(["installed", "warrantyEnd"] as const).map((key) => (
								<label key={key}>
									{key === "installed" ? "Installed date" : "Warranty end"}
									<input
										type="date"
										value={item[key]}
										onChange={(e) =>
											editMaintenance(i, { [key]: e.target.value })
										}
									/>
								</label>
							))}
						</div>
						<label>
							Notes
							<textarea
								value={item.notes}
								onChange={(e) => editMaintenance(i, { notes: e.target.value })}
							/>
						</label>
						<Button
							onClick={() => {
								if (confirm("Delete this maintenance item?"))
									onChange({
										...data,
										maintenance: data.maintenance.filter((_, n) => n !== i),
									});
							}}
						>
							Delete maintenance item
						</Button>
					</fieldset>
				))}
				<Button
					onClick={() =>
						onChange({
							...data,
							maintenance: [
								...data.maintenance,
								{
									id: id(),
									component: "",
									installed: "",
									warrantyEnd: "",
									intervalMonths: "",
									supplier: "",
									estimatedCost: "",
									notes: "",
								},
							],
						})
					}
				>
					Add maintenance item
				</Button>
			</section>
		</>
	);
}
