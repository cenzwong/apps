import { sources } from "./reference";
type Guide = {
	meaning: string;
	documents: string;
	cost: string;
	ask: string;
	source: string;
};
const guidance: Record<string, Guide> = {
	R1: {
		meaning:
			"Work out a comfortable budget and protect an emergency reserve before looking at maximum borrowing.",
		documents:
			"Income, spending and savings totals; keep private statements outside this app.",
		cost: "No purchase cost is assumed.",
		ask: "How much remains after bills, maintenance and a rate or income shock?",
		source: "timeline",
	},
	R2: {
		meaning:
			"Research the area and shortlist homes using practical criteria and plot-specific evidence.",
		documents: "Listing details, tenure and local planning information.",
		cost: "Viewing and travel costs depend on your plans.",
		ask: "What is known about flood risk, planning, transport and tenure?",
		source: "how",
	},
	R3: {
		meaning:
			"View the property and request the exact plot specification, incentives and price in writing.",
		documents: "Plot plan, specification, price list and written answers.",
		cost: "Travel costs vary.",
		ask: "Which details are specific to this plot and which are development marketing?",
		source: "how",
	},
	R4: {
		meaning:
			"Consider independent advice and compare banks or brokers without committing to an application.",
		documents: "Approximate income, expenses and deposit.",
		cost: "Ask about any broker fee before agreeing.",
		ask: "Is the adviser independent, and what lenders and fees are involved?",
		source: "advice",
	},
	R5: {
		meaning:
			"An agreement in principle gives an initial indication; it is not a mortgage offer.",
		documents: "Information the lender requests.",
		cost: "Ask whether a fee applies.",
		ask: "Is the credit search soft or hard, and when does the indication expire?",
		source: "how",
	},
	R6: {
		meaning:
			"Check each buyer’s funding source and LISA first-payment date and conditions.",
		documents: "Savings balances and deposit-source evidence.",
		cost: "A LISA withdrawal charge may apply.",
		ask: "When can the provider send qualifying funds to the conveyancer?",
		source: "lisa",
	},
	A1: {
		meaning:
			"Decide whether to make an offer or reserve. This local record makes no external commitment.",
		documents: "Written price, extras and conditions.",
		cost: "Reservation costs depend on the agreement.",
		ask: "Can the seller confirm price, incentives and any deadlines in writing?",
		source: "how",
	},
	A2: {
		meaning:
			"Review the reservation agreement or accepted-offer memorandum and record its terms.",
		documents: "Reservation agreement or memorandum of sale.",
		cost: "Check the amount, credit and refund of any fee.",
		ask: "Which code applies, and what happens if either side withdraws?",
		source: "nhqb",
	},
	A3: {
		meaning:
			"Choose and instruct your own conveyancer to advise on the transaction.",
		documents: "Terms of engagement and itemised quote.",
		cost: "Legal fees and disbursements vary.",
		ask: "Is the firm independent, on the lender panel and experienced in this tenure?",
		source: "how",
	},
	A4: {
		meaning:
			"Record the reservation fee and whether the agreement credits it against exchange or completion.",
		documents: "Receipt and reservation agreement.",
		cost: "Enter the actual agreed fee in Money.",
		ask: "When is it refundable and where is it credited?",
		source: "nhqb",
	},
	A5: {
		meaning:
			"Record the actual contractual deadline separately from a planning forecast.",
		documents: "Signed reservation agreement and any written changes.",
		cost: "Consequences depend on the agreement and applicable code.",
		ask: "Does the applicable code provide cooling-off or minimum exchange-deadline protections?",
		source: "nhqb",
	},
	M1: {
		meaning:
			"Collect the evidence needed to compare lender products and advice.",
		documents: "Income, spending, employment and deposit-source evidence.",
		cost: "Product, advice and valuation fees vary.",
		ask: "What are the fee, APRC, follow-on assumption, overpayment terms and expiry?",
		source: "how",
	},
	M2: {
		meaning:
			"Submit a full application only when you decide to proceed; this app does not submit one.",
		documents: "Lender-specific identity, income and funding evidence.",
		cost: "Application and broker fees may apply.",
		ask: "What evidence, valuation and conditions are required?",
		source: "how",
	},
	M3: {
		meaning:
			"The lender values the property and assesses the application. A valuation is not a condition survey.",
		documents: "Lender correspondence and any valuation report.",
		cost: "Valuation charges vary.",
		ask: "Does a lower valuation change the maximum advance?",
		source: "how",
	},
	M4: {
		meaning:
			"Review the written offer, conditions and expiry with your adviser and conveyancer.",
		documents: "Mortgage offer and conditions.",
		cost: "Fees depend on the selected product.",
		ask: "Will the offer remain valid through completion?",
		source: "how",
	},
	L1: {
		meaning:
			"Complete identity, anti-money-laundering and source-of-funds checks.",
		documents:
			"Only provide requested evidence to the professional, outside this app.",
		cost: "Check the conveyancer quote for verification charges.",
		ask: "What evidence is needed for savings or a gift?",
		source: "how",
	},
	L2: {
		meaning:
			"The seller supplies contract and title information for the conveyancer to review.",
		documents: "Draft contract, title, plans and incentives.",
		cost: "Legal costs are set out in your quote.",
		ask: "Are plot plans, parking, boundaries and incentives included?",
		source: "how",
	},
	L3: {
		meaning: "Your conveyancer reviews title and obtains appropriate searches.",
		documents: "Title, lease if applicable, and search reports.",
		cost: "Search and legal disbursements vary.",
		ask: "What do the searches and title say about restrictions, roads, drainage and risk?",
		source: "how",
	},
	L4: {
		meaning:
			"The conveyancer raises enquiries about issues not resolved by the contract pack and searches.",
		documents:
			"Replies to enquiries, plans, warranty and management information.",
		cost: "Additional enquiries can affect the legal quote.",
		ask: "Who maintains roads, drains and common areas, and how can charges change?",
		source: "how",
	},
	L5: {
		meaning:
			"Consider an independent survey of the property’s condition; it differs from the lender valuation.",
		documents: "Survey report and any specialist estimates.",
		cost: "Survey costs depend on scope and property.",
		ask: "What defects need investigation, repair or renegotiation?",
		source: "how",
	},
	L6: {
		meaning:
			"Review the report on title, contract and lender conditions with the conveyancer before exchange.",
		documents: "Report on title, contract, mortgage offer and replies.",
		cost: "Confirm outstanding legal and search costs.",
		ask: "Are any issues unresolved, and what are the consequences of exchange?",
		source: "exchange",
	},
	F1: {
		meaning:
			"Arrange any qualifying LISA withdrawal through the conveyancer and ensure funds clear in time.",
		documents: "Provider and conveyancer declarations; funding evidence.",
		cost: "A withdrawal charge can apply.",
		ask: "What are the provider lead time, completion window and extension process?",
		source: "lisa-conveyancer",
	},
	E1: {
		meaning:
			"Review the final terms, risks and cleared deposit before authorising your conveyancer.",
		documents:
			"Final contract, report, funding evidence and completion arrangements.",
		cost: "Exchange deposit and any unpaid fees.",
		ask: "Are all conditions and funds in place, and what happens if plans change?",
		source: "exchange",
	},
	E2: {
		meaning:
			"Exchange of contracts normally creates a legally binding agreement in England.",
		documents: "Signed contracts and conveyancer confirmation.",
		cost: "The contract deposit is normally paid at exchange.",
		ask: "What are the contractual consequences of withdrawal or delay?",
		source: "exchange",
	},
	C1: {
		meaning:
			"For an off-plan home, track build progress, changes and the contractual long-stop date.",
		documents: "Build updates, specification changes and contract.",
		cost: "Costs depend on agreed variations.",
		ask: "How are deposit protection, delays and long-stop rights handled?",
		source: "nhqb-legal",
	},
	C2: {
		meaning: "Confirm the completion date or notice under the contract.",
		documents: "Written notice and contract.",
		cost: "Check any completion and moving costs.",
		ask: "What notice period applies and what remains outstanding?",
		source: "nhqb-legal",
	},
	C3: {
		meaning:
			"Arrange a pre-completion inspection where available and record any issues.",
		documents: "Inspection appointment and checklist.",
		cost: "Independent inspector fees vary.",
		ask: "Who may inspect, when, and how will issues be handled?",
		source: "inspection",
	},
	C4: {
		meaning:
			"Check that the mortgage offer and conditions remain valid through completion.",
		documents: "Offer and lender correspondence.",
		cost: "Extension or product changes may have costs.",
		ask: "What happens if the offer expires before completion?",
		source: "how",
	},
	C5: {
		meaning:
			"The conveyancer prepares the final statement, searches and request for lender funds.",
		documents: "Completion statement and lender conditions.",
		cost: "Final legal costs, tax and disbursements appear on the statement.",
		ask: "When are cleared funds and insurance required?",
		source: "exchange",
	},
	C6: {
		meaning:
			"Send the remaining contribution and fees using independently verified bank details.",
		documents:
			"Final completion statement and independently verified instructions.",
		cost: "Enter cash due and fees in the ledger.",
		ask: "Have I verified the destination through a trusted telephone number?",
		source: "exchange",
	},
	C7: {
		meaning:
			"Completion occurs when the funds are received and keys can be released.",
		documents: "Conveyancer confirmation and completion statement.",
		cost: "Remaining funds and fees are transferred.",
		ask: "Who confirms receipt and when can keys be collected?",
		source: "exchange",
	},
	C8: {
		meaning: "Collect keys, record meters and arrange utilities and moving.",
		documents: "Key handover and meter readings.",
		cost: "Moving and connection costs vary.",
		ask: "Who supplies each utility and when should council tax begin?",
		source: "how",
	},
	P1: {
		meaning:
			"The conveyancer normally submits the SDLT return and applies to register title and any mortgage.",
		documents: "Return, payment confirmation and registration application.",
		cost: "Tax and registration fees depend on the transaction.",
		ask: "When is tax due and how will registration progress be confirmed?",
		source: "sdlt-pay",
	},
	P2: {
		meaning:
			"Record post-completion defects and follow up with the responsible party.",
		documents: "Written defect list and evidence notes.",
		cost: "Independent inspection costs vary.",
		ask: "How and by when should issues be reported?",
		source: "inspection",
	},
	P3: {
		meaning:
			"Track after-sales repairs and understand the separate builder and insurer obligations.",
		documents: "Warranty policy and complaints procedure.",
		cost: "Check policy exclusions and excess.",
		ask: "What is covered, who handles it and how do I escalate?",
		source: "nhqb-legal",
	},
	P4: {
		meaning:
			"Plan maintenance, servicing and review of the mortgage product before expiry.",
		documents: "Warranty, service records and mortgage offer.",
		cost: "Enter realistic maintenance and renewal costs.",
		ask: "What servicing is required to maintain warranties?",
		source: "how",
	},
};
const fallback: Guide = {
	meaning:
		"Review this step with the relevant professional and keep a record of what has been agreed.",
	documents: "Record the documents and evidence you need.",
	cost: "Enter any known cost in the cash ledger; unknown does not mean free.",
	ask: "What needs confirmation, who owns the next step and when is it needed?",
	source: "how",
};
export function TaskGuidance({ id }: { id: string }) {
	const g = guidance[id] || fallback;
	const source = sources.find((x) => x.id === g.source)!;
	return (
		<div>
			<h4>What this means</h4>
			<p>{g.meaning}</p>
			<h4>Documents and evidence</h4>
			<p>{g.documents}</p>
			<h4>Cost</h4>
			<p>{g.cost}</p>
			<h4>Ask</h4>
			<p>{g.ask}</p>
			<p>
				<a href={source.url} target="_blank" rel="noopener noreferrer">
					{source.title} ↗
				</a>{" "}
				· source date {source.checkedAt}
			</p>
		</div>
	);
}
