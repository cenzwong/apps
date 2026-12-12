export type Source = {
	id: string;
	title: string;
	url: string;
	jurisdiction: string;
	checkedAt: string;
	effectiveFrom?: string;
	effectiveTo?: string;
	appliesTo: string;
	summary: string;
};
export const sources: Source[] = [
	{
		id: "buy",
		title: "GOV.UK: Buying a home",
		url: "https://www.gov.uk/buying-a-home/overview",
		jurisdiction: "England and Wales",
		checkedAt: "2026-12-11",
		appliesTo: "Home purchase",
		summary: "Overview of the home-buying process.",
	},
	{
		id: "how",
		title: "GOV.UK: How to buy a home",
		url: "https://www.gov.uk/government/publications/how-to-buy-a-home/how-to-buy",
		jurisdiction: "England",
		checkedAt: "2026-12-11",
		appliesTo: "Home purchase",
		summary: "Independent guidance for buyers.",
	},
	{
		id: "exchange",
		title: "MoneyHelper: Exchange and completion",
		url: "https://www.moneyhelper.org.uk/en/homes/buying-a-home/contract-exchange-completion-when-buying-a-home",
		jurisdiction: "England and Wales",
		checkedAt: "2026-12-11",
		appliesTo: "Home purchase",
		summary: "What exchange and completion mean.",
	},
	{
		id: "timeline",
		title: "MoneyHelper: Purchase cost timeline",
		url: "https://www.moneyhelper.org.uk/en/homes/buying-a-home/money-timeline-when-buying-property-england-wales-n-ireland",
		jurisdiction: "England, Wales and Northern Ireland",
		checkedAt: "2026-12-11",
		appliesTo: "Home purchase",
		summary: "Costs across the journey.",
	},
	{
		id: "nhqb",
		title: "New Homes Quality Code versions",
		url: "https://www.nhqb.org.uk/the-code/",
		jurisdiction: "UK",
		checkedAt: "2026-12-11",
		effectiveFrom: "2026-03-02",
		appliesTo: "Covered reservations with registered developers",
		summary: "Confirm the applicable code and developer registration.",
	},
	{
		id: "nhqb-legal",
		title: "NHQB: Legal documents and inspection",
		url: "https://www.nhqb.org.uk/the-code/part-2-legal-documents-information-inspection-completion/",
		jurisdiction: "UK",
		checkedAt: "2026-12-11",
		effectiveFrom: "2026-03-02",
		appliesTo: "Covered reservations with registered developers",
		summary: "Code provisions on inspection and completion.",
	},
	{
		id: "nhqb-register",
		title: "NHQB developer register",
		url: "https://www.nhqb.org.uk/the-code/the-register-of-developers/",
		jurisdiction: "UK",
		checkedAt: "2026-12-11",
		appliesTo: "Registered developers",
		summary: "Check whether a developer is registered.",
	},
	{
		id: "inspection",
		title: "NHQB inspection resources",
		url: "https://www.nhqb.org.uk/resources/",
		jurisdiction: "UK",
		checkedAt: "2026-12-11",
		appliesTo: "New homes",
		summary: "Official resources, including inspection guidance.",
	},
	{
		id: "advice",
		title: "NHQB: Selling a new home",
		url: "https://www.nhqb.org.uk/the-code/selling-a-new-home/",
		jurisdiction: "UK",
		checkedAt: "2026-12-11",
		appliesTo: "Covered new homes",
		summary: "Code information on selling and independent advice.",
	},
	{
		id: "sdlt",
		title: "HMRC: Residential SDLT rates",
		url: "https://www.gov.uk/stamp-duty-land-tax/residential-property-rates",
		jurisdiction: "England and Northern Ireland",
		checkedAt: "2026-12-11",
		effectiveFrom: "2025-04-01",
		appliesTo: "Residential purchase",
		summary: "Rates, first-time buyer relief and higher-rate information.",
	},
	{
		id: "sdlt-pay",
		title: "HMRC: Pay SDLT",
		url: "https://www.gov.uk/guidance/pay-stamp-duty-land-tax",
		jurisdiction: "England and Northern Ireland",
		checkedAt: "2026-12-11",
		appliesTo: "SDLT returns",
		summary: "Payment and filing guidance.",
	},
	{
		id: "lisa",
		title: "GOV.UK: Lifetime ISA withdrawals",
		url: "https://www.gov.uk/lifetime-isa/withdrawing-money-from-your-lifetime-isa",
		jurisdiction: "UK",
		checkedAt: "2026-12-11",
		appliesTo: "Lifetime ISA withdrawals",
		summary: "Conditions and withdrawal charges.",
	},
	{
		id: "lisa-conveyancer",
		title: "HMRC: LISA conveyancer guidance",
		url: "https://www.gov.uk/guidance/conveyancers-first-time-residential-purchase-with-a-lifetime-isa",
		jurisdiction: "UK",
		checkedAt: "2026-12-11",
		appliesTo: "First-time residential purchase",
		summary: "Conveyancer procedure and completion windows.",
	},
	{
		id: "lisa-change",
		title: "HMRC: Lifetime ISA charge change",
		url: "https://www.gov.uk/government/publications/lifetime-isa-withdrawal-charge",
		jurisdiction: "UK",
		checkedAt: "2026-12-11",
		effectiveFrom: "2026-10-29",
		appliesTo: "Qualifying first-home withdrawals above the price cap",
		summary: "Reduced charge for the specified type of withdrawal.",
	},
	{
		id: "lisa-overview",
		title: "GOV.UK: Lifetime ISA",
		url: "https://www.gov.uk/lifetime-isa",
		jurisdiction: "UK",
		checkedAt: "2026-12-11",
		appliesTo: "Lifetime ISA savers",
		summary: "Contribution and bonus overview.",
	},
];
type Term = {
	term: string;
	definition: string;
	example: string;
	task: string;
	calculator: string;
	source: string;
	synonyms?: string;
};
const glossary: Term[] = [
	{
		term: "APRC",
		definition:
			"A lender’s annualised total cost measure using its prescribed assumptions.",
		example:
			"Compare lender-supplied APRCs alongside actual payments and fees.",
		task: "M1",
		calculator: "Mortgage products",
		source: "how",
	},
	{
		term: "Base Rate",
		definition:
			"The Bank of England policy rate; some mortgage rates track it.",
		example: "A tracker may move when its reference rate changes.",
		task: "M1",
		calculator: "Mortgage",
		source: "how",
	},
	{
		term: "Equity / negative equity",
		definition:
			"Property value minus secured debt; negative equity means debt exceeds value.",
		example:
			"A £300,000 value and £320,000 debt imply negative £20,000 equity.",
		task: "R1",
		calculator: "Mortgage",
		source: "how",
	},
	{
		term: "LTV / LTI",
		definition:
			"Loan-to-value compares debt with lender valuation; loan-to-income compares borrowing with income.",
		example: "A £180,000 loan against a £200,000 valuation is 90% LTV.",
		task: "M1",
		calculator: "LTV",
		source: "how",
	},
	{
		term: "AIP / DIP / MIP",
		definition:
			"An initial agreement or decision in principle is an indication, not a mortgage offer.",
		example: "Ask whether the lender will use a soft or hard credit search.",
		task: "R5",
		calculator: "Mortgage",
		source: "how",
		synonyms: "agreement decision mortgage in principle",
	},
	{
		term: "Mortgage offer",
		definition: "A lender’s written offer with conditions and an expiry date.",
		example: "An off-plan delay can require an extension.",
		task: "M4",
		calculator: "Mortgage",
		source: "how",
	},
	{
		term: "Fixed / tracker / variable / discount / capped",
		definition:
			"Different methods by which a mortgage interest rate is set or changes.",
		example:
			"A tracker follows its stated reference rate; a fixed rate is fixed for its deal period.",
		task: "M1",
		calculator: "Mortgage products",
		source: "how",
	},
	{
		term: "SVR",
		definition:
			"The lender’s standard variable rate, which can change under its terms.",
		example: "A fixed deal may revert to an SVR after it ends.",
		task: "M1",
		calculator: "Mortgage products",
		source: "how",
	},
	{
		term: "Repayment / interest-only",
		definition:
			"Repayment pays interest and reduces principal; interest-only generally leaves the principal to repay.",
		example: "An interest-only illustration shows a remaining balloon.",
		task: "M2",
		calculator: "Mortgage",
		source: "how",
	},
	{
		term: "ERC / overpayment",
		definition:
			"An early repayment charge may apply when you repay or overpay outside your mortgage terms.",
		example: "Ask the lender for its allowance, reset date and any charge.",
		task: "M1",
		calculator: "Mortgage products",
		source: "how",
	},
	{
		term: "Remortgage / product transfer / porting",
		definition:
			"Moving to another lender, changing product with the same lender, or applying to carry a product to another home.",
		example: "Porting is subject to the lender’s approval and terms.",
		task: "P4",
		calculator: "Mortgage products",
		source: "how",
	},
	{
		term: "Conveyancing",
		definition:
			"Legal work to transfer property ownership and check the transaction.",
		example:
			"Your conveyancer checks title and prepares the completion statement.",
		task: "A3",
		calculator: "Cash ledger",
		source: "buy",
	},
	{
		term: "Searches",
		definition: "Checks on matters affecting the property and location.",
		example:
			"A conveyancer may obtain local authority, water and environmental searches.",
		task: "L3",
		calculator: "Cash ledger",
		source: "how",
	},
	{
		term: "Freehold / leasehold",
		definition:
			"Freehold concerns ownership of land; leasehold gives rights under a lease for a stated term.",
		example: "A lease may impose service charges and restrictions.",
		task: "L3",
		calculator: "Cash ledger",
		source: "how",
	},
	{
		term: "Reservation",
		definition:
			"An agreement to reserve a new home on stated terms; it does not itself complete a sale.",
		example: "Check the fee, credit and refund conditions in writing.",
		task: "A2",
		calculator: "Cash ledger",
		source: "nhqb",
	},
	{
		term: "Exchange",
		definition:
			"The point when contracts are exchanged and the purchase normally becomes legally binding in England.",
		example:
			"Withdrawal afterwards can lead to deposit loss or damages; ask your conveyancer.",
		task: "E2",
		calculator: "Cash ledger",
		source: "exchange",
	},
	{
		term: "Completion",
		definition:
			"The transfer completes when funds are received; keys and possession normally follow.",
		example: "Land Registry work continues after completion.",
		task: "C7",
		calculator: "Cash ledger",
		source: "exchange",
	},
	{
		term: "Long stop",
		definition:
			"A contractual date that can provide remedies if completion is delayed, depending on the contract.",
		example: "Ask your conveyancer what notice or refund rights apply.",
		task: "C1",
		calculator: "Cash ledger",
		source: "nhqb-legal",
	},
	{
		term: "Notice to complete",
		definition:
			"A notice under contract that may set a completion period and consequences.",
		example: "The notice period depends on the agreement and applicable code.",
		task: "C2",
		calculator: "Cash ledger",
		source: "nhqb-legal",
	},
	{
		term: "PCI / snagging",
		definition:
			"A pre-completion inspection occurs before completion; snagging records defects for follow-up.",
		example: "A snag does not itself establish a right to delay completion.",
		task: "C3",
		calculator: "Cash ledger",
		source: "inspection",
	},
	{
		term: "SDLT",
		definition:
			"Stamp Duty Land Tax can be payable on a property purchase in England.",
		example: "First-time buyer relief depends on all qualifying conditions.",
		task: "P1",
		calculator: "SDLT",
		source: "sdlt",
	},
	{
		term: "LISA",
		definition:
			"A Lifetime ISA can help fund a qualifying first home subject to rules and charges.",
		example: "Check each buyer’s first-payment date and conveyancer process.",
		task: "F1",
		calculator: "Lifetime ISA",
		source: "lisa",
	},
	{
		term: "Estate charge",
		definition: "A payment for shared estate services or maintenance.",
		example:
			"Ask for the current amount, escalation terms and management arrangements.",
		task: "L4",
		calculator: "Monthly budget",
		source: "how",
	},
	{
		term: "NHQB",
		definition:
			"The New Homes Quality Board administers a code for registered developers and covered transactions.",
		example:
			"Check the register and applicable code version before assuming protection.",
		task: "A2",
		calculator: "Cash ledger",
		source: "nhqb",
	},
	{
		term: "Warranty",
		definition:
			"A policy or promise covering defined defects or losses under its own terms.",
		example:
			"Builder responsibility and insurer cover may differ by period and defect.",
		task: "P3",
		calculator: "Monthly budget",
		source: "nhqb-legal",
	},
	{
		term: "AML / source of funds",
		definition:
			"Identity and funding checks used to meet anti-money-laundering obligations.",
		example:
			"Your conveyancer may ask for evidence of where the deposit came from.",
		task: "L1",
		calculator: "Cash ledger",
		source: "how",
	},
];
const lessons = [
	[
		"Research",
		"Clarify budget and resilience, research locations and view homes. Ask for plot-specific evidence. Viewing and calculations do not reserve a property.",
	],
	[
		"Agree",
		"Decide whether to offer or reserve, record written terms and instruct an independent conveyancer. Ask about refund conditions and incentives.",
	],
	[
		"Due diligence",
		"Lender, seller and conveyancer work in parallel. Review title, searches, surveys and funding; a valuation is not a condition survey.",
	],
	[
		"Exchange",
		"Review the report, contract and cleared deposit with your conveyancer. Exchange normally makes the transaction binding and can expose a withdrawing buyer to losses.",
	],
	[
		"Pre-completion",
		"Confirm readiness, insurance, statement and funds. Off-plan dates and notice periods depend on the contract and build.",
	],
	[
		"Completion",
		"The conveyancer transfers funds and keys are released. Registration is a separate later step.",
	],
	[
		"Aftercare",
		"Report issues, track repairs and warranty terms, and plan maintenance and mortgage renewal.",
	],
];
export function Reference({ search }: { search: string }) {
	const query = search.toLowerCase();
	const shown = glossary.filter((item) =>
		`${item.term} ${item.definition} ${item.synonyms || ""}`
			.toLowerCase()
			.includes(query),
	);
	return (
		<>
			<div className="hbp-glossary">
				{shown.map((item) => (
					<section className="hbp-panel" key={item.term}>
						<h3>{item.term}</h3>
						<p>{item.definition}</p>
						<p>
							<strong>Example:</strong> {item.example}
						</p>
						<p>
							<a href={`#journey?task=${item.task}`}>Related task</a> ·{" "}
							<a
								href={`#money?tool=${item.calculator === "LTV" ? "ltv" : item.calculator === "SDLT" ? "sdlt" : item.calculator === "Lifetime ISA" ? "lisa" : "mortgage"}`}
							>
								{item.calculator}
							</a>{" "}
							·{" "}
							<a
								href={sources.find((x) => x.id === item.source)!.url}
								target="_blank"
								rel="noopener noreferrer"
							>
								Source ↗
							</a>
						</p>
					</section>
				))}
			</div>
			{shown.length === 0 && <p>No matching glossary terms.</p>}
			<section className="hbp-panel">
				<h3>Stage guide</h3>
				{lessons.map(([stage, lesson]) => (
					<div key={stage}>
						<h4>{stage}</h4>
						<p>{lesson}</p>
					</div>
				))}
			</section>
			<section className="hbp-panel">
				<h3>Sources and rule dates</h3>
				<p>
					Sources are independently written summaries and links; the app does
					not fetch them automatically. Confirm current rules before acting.
				</p>
				<ul>
					{sources.map((source) => (
						<li key={source.id}>
							<a href={source.url} target="_blank" rel="noopener noreferrer">
								{source.title} ↗
							</a>{" "}
							— {source.summary} {source.jurisdiction}; {source.appliesTo}
							{source.effectiveFrom
								? `; effective from ${source.effectiveFrom}`
								: ""}
							; checked {source.checkedAt}.
						</li>
					))}
				</ul>
			</section>
		</>
	);
}
