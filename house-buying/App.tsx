import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../src/components/ui/button";
import { mortgage, sdlt, addDays, lisa } from "./domain";
import { schedule, validGraph, type TaskDates } from "./schedule";
import { MoneyExtras, defaultFinance, type ExtraFinance } from "./MoneyExtras";
import {
	HomeDetails,
	HomeComparison,
	ViewingChecklist,
	validEvidence,
	validViewing,
	type EvidenceMap,
	type ViewingMap,
} from "./HomeDetails";
import { taxEstimate, policyRules } from "./policy";
import { Ledger } from "./LedgerPanel";
import {
	validLedger,
	purchaseLedger,
	makeLedger,
	type LedgerInputs,
} from "./ledger";
import { Aftercare } from "./Aftercare";
import { validRecords, type Records } from "./records";
import { Readiness, validReadiness, type ReadinessMap } from "./Readiness";
import { Reference } from "./reference";
import { TaskGuidance } from "./TaskGuidance";
import { mergePlans, migratePlan } from "./merge";
import { Timeline } from "./Timeline";
import { BudgetPanel } from "./BudgetPanel";
import { validBudget, type Budget } from "./budget";
import { LtvPanel } from "./LtvPanel";
import { OverviewExtras } from "./OverviewExtras";
import { Amortisation } from "./Amortisation";
import { ScenarioComparison } from "./ScenarioComparison";
import { Sensitivity } from "./Sensitivity";
import { ScenarioNumberField } from "./ScenarioNumberField";
import { EquityPanel } from "./EquityPanel";
import { validEquity, type EquityAssumptions } from "./equity";
import { OverpaymentPanel } from "./OverpaymentPanel";
import { validOverpayment, type OverpaymentAssumptions } from "./overpayment";
import { OwnershipPanel } from "./OwnershipPanel";
import { validOwnership, type OwnershipAssumptions } from "./ownership";
import { EquityLoanPanel } from "./EquityLoanPanel";
import { validEquityLoan, type EquityLoanAssumptions } from "./equityLoan";
import { EnergyPanel } from "./EnergyPanel";
import { WwhrPanel } from "./WwhrPanel";
import { HeatingPanel } from "./HeatingPanel";
import { NewBuildPremiumPanel } from "./NewBuildPremiumPanel";
import {
	validNewBuildPremium,
	type NewBuildPremiumInputs,
} from "./newBuildPremium";
import { validHeating, type HeatingInputs } from "./heating";
import { validWwhr, type WwhrInputs } from "./wwhr";
import { validEnergyOptions, type EnergyOption } from "./energy";
import { defaultEquity } from "./equity";
import { defaultOwnership } from "./ownership";
import { formatDate } from "./dateFormat";
import { OfflineStatus } from "./OfflineStatus";
import { calendarFile, type CalendarEvent } from "./calendar";
import "./styles.css";

type Task = {
	id: string;
	title: string;
	lane: string;
	stage: string;
	day: number | null;
	after: string[];
	types?: string[];
};
type Scenario = {
	id: string;
	name: string;
	type: string;
	mode: string;
	price: number;
	deposit: number;
	valuation: number;
	rate: number;
	term: number;
	interestOnly: boolean;
	ftb: string;
	anchor: string;
	exchangeDeadline: string;
	actualExchange: string;
	actualCompletion: string;
	fee: number;
	credit: "exchange" | "completion" | "none" | "unknown";
	exchangePct: number;
	income: number;
	expenses: number;
	housing: number;
	lisaFirst: string;
	lisaWithdrawal: string;
	lisaBalance: number;
	lisaEligible: string;
	status: Record<string, string>;
	notes: Record<string, string>;
	taskDates?: Record<string, TaskDates>;
	extraFinance?: ExtraFinance;
	propertySnapshot?: {
		id: string;
		name: string;
		price: number;
		tenure: string;
		details?: Record<string, string>;
		evidenceByField?: EvidenceMap;
	};
	customTasks?: Task[];
	taxDate?: string;
	surcharge?: string;
	complexTax?: boolean;
	ledger?: LedgerInputs;
	secondLisa?: {
		first: string;
		withdrawal: string;
		balance: number;
		eligible: string;
		balanceKnown?: boolean;
		withdrawalAmount?: number | null;
		received?: string;
		contributions?: number | null;
		type?: "unknown" | "cash" | "stocks-shares";
	};
	transactionState?:
		| "research"
		| "active"
		| "reserved"
		| "exchanged"
		| "completed"
		| "withdrawn";
	targetExchange?: string;
	targetCompletion?: string;
	contractCompletion?: string;
	longStop?: string;
	offerExpiry?: string;
	noticeDate?: string;
	records?: Records;
	readiness?: ReadinessMap;
	usingLisa?: boolean;
	codeCoverage?: "unknown" | "nhqb-v2" | "other";
	earlierRequested?: boolean;
	shorterNoticeAgreed?: boolean;
	includeSurvey?: boolean;
	mortgageFee?: number;
	feeFinanced?: boolean;
	budget?: Budget;
	monthlySavings?: number | null;
	ruleVersion?: string;
	lisaRuleVersion?: string;
	lisaBalanceKnown?: boolean;
	lisaWithdrawalAmount?: number | null;
	lisaReceived?: string;
	lisaContributions?: number | null;
	lisaType?: "unknown" | "cash" | "stocks-shares";
	equity?: EquityAssumptions;
	overpayment?: OverpaymentAssumptions;
	ownership?: OwnershipAssumptions;
	equityLoan?: EquityLoanAssumptions;
	energyOptions?: EnergyOption[];
	wwhr?: WwhrInputs;
	heating?: HeatingInputs;
	newBuildPremium?: NewBuildPremiumInputs;
	mainHome?: "unknown" | "yes" | "no";
	chainStatus?: "unknown" | "chain-free" | "chain";
};
type Home = {
	id: string;
	name: string;
	price: number;
	agreedPrice?: number | null;
	status?: "unknown" | "shortlisted" | "viewed" | "offer" | "rejected";
	tenure: string;
	notes: string;
	evidence: string;
	viewing: string;
	details?: Record<string, string>;
	evidenceByField?: EvidenceMap;
	viewingAnswers?: ViewingMap;
};
export type State = {
	schemaVersion: 1 | 2;
	active: string;
	scenarios: Scenario[];
	homes: Home[];
	documents: Record<string, string>;
	contacts: string;
	snags: string;
};
const workflow: Task[] = [
	["R1", "Budget and emergency savings", "Buyer", "Research", null, []],
	["R2", "Shortlist and research the area", "Buyer", "Research", null, []],
	[
		"R3",
		"View property and request plot details",
		"Seller",
		"Research",
		null,
		[],
	],
	["R4", "Compare independent broker or bank", "Lender", "Research", null, []],
	["R5", "Consider an agreement in principle", "Lender", "Research", null, []],
	["R6", "Check LISA and source of funds", "Funds", "Research", null, []],
	["A1", "Decide offer or reservation", "Buyer", "Agree", 0, []],
	["A2", "Record agreement or accepted offer", "Seller", "Agree", 0, ["A1"]],
	["A3", "Instruct an independent conveyancer", "Buyer", "Agree", 0, []],
	[
		"A4",
		"Record reservation fee and terms",
		"Funds",
		"Agree",
		0,
		["A2"],
		["ready", "offplan"],
	],
	[
		"A5",
		"Record contractual exchange deadline",
		"Buyer",
		"Agree",
		0,
		["A2"],
		["ready", "offplan"],
	],
	[
		"M1",
		"Gather evidence and compare mortgage products",
		"Lender",
		"Due diligence",
		0,
		[],
	],
	["M2", "Mortgage application", "Lender", "Due diligence", 1, ["A2", "M1"]],
	["M3", "Valuation and underwriting", "Lender", "Due diligence", 7, ["M2"]],
	[
		"M4",
		"Written mortgage offer and expiry",
		"Lender",
		"Due diligence",
		14,
		["M3"],
	],
	[
		"L1",
		"Identity and source of funds checks",
		"Legal",
		"Due diligence",
		0,
		["A3"],
	],
	["L2", "Contract and title pack", "Seller", "Due diligence", 1, ["A2"]],
	["L3", "Title and searches", "Legal", "Due diligence", 7, ["A3"]],
	[
		"L4",
		"Legal enquiries and restrictions",
		"Legal",
		"Due diligence",
		10,
		["L2"],
	],
	[
		"L5",
		"Independent condition survey",
		"Survey",
		"Due diligence",
		7,
		["A2"],
		["resale"],
	],
	[
		"L6",
		"Review report on title and mortgage conditions",
		"Legal",
		"Due diligence",
		28,
		["L1", "L3", "L4", "M4", "L5"],
	],
	[
		"F1",
		"Arrange cleared deposit and LISA",
		"Funds",
		"Due diligence",
		14,
		["L1"],
	],
	[
		"J1",
		"Discuss joint ownership structure",
		"Buyer",
		"Due diligence",
		14,
		["A3"],
	],
	["J2", "Review EPC and fixtures", "Buyer", "Due diligence", 14, ["A2"]],
	[
		"E1",
		"Approve terms and authorise exchange",
		"Buyer",
		"Exchange",
		42,
		["L6", "F1"],
	],
	["E2", "Exchange contracts and pay deposit", "Legal", "Exchange", 42, ["E1"]],
	[
		"C1",
		"Track construction and long-stop date",
		"Seller",
		"Pre-completion",
		0,
		["A2"],
		["offplan"],
	],
	[
		"C2",
		"Confirm completion date or notice",
		"Seller",
		"Pre-completion",
		42,
		["A2"],
	],
	[
		"C3",
		"Arrange pre-completion inspection",
		"Survey",
		"Pre-completion",
		49,
		["C2"],
		["ready", "offplan"],
	],
	[
		"C4",
		"Confirm mortgage offer remains valid",
		"Lender",
		"Pre-completion",
		49,
		["M4"],
	],
	[
		"C5",
		"Final searches and completion statement",
		"Legal",
		"Pre-completion",
		49,
		["E2"],
	],
	[
		"C6",
		"Transfer remaining funds securely",
		"Funds",
		"Pre-completion",
		52,
		["C5"],
	],
	[
		"C7",
		"Complete purchase and release keys",
		"Legal",
		"Completion",
		56,
		["E2", "C2", "C4", "C5", "C6"],
	],
	[
		"C8",
		"Collect keys, meter readings and move",
		"Buyer",
		"Completion",
		56,
		["C7"],
	],
	[
		"I1",
		"Confirm buildings insurance start",
		"Buyer",
		"Pre-completion",
		49,
		["E2"],
	],
	["I2", "Arrange moving notice", "Buyer", "Pre-completion", 49, ["E2"]],
	[
		"P1",
		"Submit SDLT return and register title",
		"Legal",
		"Aftercare",
		70,
		["C7"],
	],
	[
		"P2",
		"Record and follow up snags",
		"Survey",
		"Aftercare",
		70,
		["C7"],
		["ready", "offplan"],
	],
	[
		"P3",
		"After-sales and warranty follow-up",
		"Seller",
		"Aftercare",
		70,
		["C7"],
		["ready", "offplan"],
	],
	[
		"P4",
		"Plan maintenance and mortgage renewal",
		"Buyer",
		"Aftercare",
		70,
		["C7"],
	],
].map(
	([id, title, lane, stage, day, after, types]) =>
		({ id, title, lane, stage, day, after, types }) as Task,
);
const demo: Scenario = {
	id: "demo",
	name: "Fictional example",
	type: "ready",
	mode: "research",
	price: 44999500,
	deposit: 5000000,
	valuation: 44999500,
	rate: 4,
	term: 360,
	interestOnly: false,
	ftb: "unknown",
	anchor: "",
	exchangeDeadline: "",
	actualExchange: "",
	actualCompletion: "",
	fee: 0,
	credit: "unknown",
	exchangePct: 10,
	income: 0,
	expenses: 0,
	housing: 0,
	lisaFirst: "",
	lisaWithdrawal: "",
	lisaBalance: 0,
	lisaEligible: "unknown",
	status: {},
	notes: {},
	ruleVersion: policyRules.sdlt.id,
	lisaRuleVersion: policyRules.lisa.id,
};
const initial: State = {
	schemaVersion: 2,
	active: "demo",
	scenarios: [demo],
	homes: [],
	documents: {},
	contacts: "",
	snags: "",
};
const key = "house-buying-planner-v1";
const money = (v: number) =>
	new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
		v / 100,
	);
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export function valid(x: unknown): x is State {
	if (!x || typeof x !== "object") return false;
	const a = x as State;
	const strings = (o: object, fields: string[]) =>
		fields.every((k) => typeof (o as Record<string, unknown>)[k] === "string");
	const amounts = (o: object, fields: string[]) =>
		fields.every(
			(k) =>
				Number.isSafeInteger((o as Record<string, unknown>)[k]) &&
				Number((o as Record<string, unknown>)[k]) >= 0,
		);
	const dateString = (v: unknown) =>
		typeof v === "string" && (v === "" || addDays(v, 0) !== null);
	const record = (v: unknown) =>
		!!v &&
		typeof v === "object" &&
		!Array.isArray(v) &&
		Object.values(v).every((x) => typeof x === "string");
	return (
		(a.schemaVersion === 1 || a.schemaVersion === 2) &&
		Array.isArray(a.scenarios) &&
		a.scenarios.length > 0 &&
		Array.isArray(a.homes) &&
		new Set(a.scenarios.map((s) => s?.id)).size === a.scenarios.length &&
		new Set(a.homes.map((h) => h?.id)).size === a.homes.length &&
		typeof a.active === "string" &&
		a.scenarios.some((s) => s && s.id === a.active) &&
		a.scenarios.every(
			(s) =>
				s &&
				typeof s === "object" &&
				strings(s, [
					"id",
					"name",
					"type",
					"mode",
					"ftb",
					"anchor",
					"exchangeDeadline",
					"actualExchange",
					"actualCompletion",
					"credit",
					"lisaFirst",
					"lisaWithdrawal",
					"lisaEligible",
				]) &&
				[
					"anchor",
					"exchangeDeadline",
					"actualExchange",
					"actualCompletion",
					"lisaFirst",
					"lisaWithdrawal",
				].every((k) =>
					dateString((s as unknown as Record<string, unknown>)[k]),
				) &&
				["ready", "offplan", "resale"].includes(s.type) &&
				["research", "active"].includes(s.mode) &&
				["unknown", "yes", "no"].includes(s.ftb) &&
				["unknown", "yes", "no"].includes(s.lisaEligible) &&
				amounts(s, [
					"price",
					"deposit",
					"valuation",
					"fee",
					"income",
					"expenses",
					"housing",
					"lisaBalance",
				]) &&
				s.deposit <= s.price &&
				Number.isSafeInteger(
					s.price - s.deposit + (s.feeFinanced ? s.mortgageFee || 0 : 0),
				) &&
				s.valuation > 0 &&
				Number.isFinite(s.rate) &&
				s.rate >= 0 &&
				s.rate <= 1000 &&
				Number.isFinite(s.exchangePct) &&
				s.exchangePct >= 0 &&
				s.exchangePct <= 100 &&
				Number.isInteger(s.term) &&
				s.term > 0 &&
				s.term <= 1200 &&
				typeof s.interestOnly === "boolean" &&
				["exchange", "completion", "none", "unknown"].includes(s.credit) &&
				record(s.status) &&
				record(s.notes) &&
				(s.taskDates === undefined ||
					(s.taskDates &&
						typeof s.taskDates === "object" &&
						!Array.isArray(s.taskDates) &&
						Object.values(s.taskDates).every(
							(v) =>
								record(v) &&
								(
									[
										"plannedStart",
										"plannedEnd",
										"contractualDue",
										"actualEnd",
									] as const
								).every((k) => v[k] === undefined || dateString(v[k])),
						))) &&
				(s.extraFinance === undefined ||
					(s.extraFinance &&
						typeof s.extraFinance === "object" &&
						["cash", "lisaNet", "fees", "tax", "reserve", "horizon"].every(
							(k) =>
								typeof (s.extraFinance as unknown as Record<string, unknown>)[
									k
								] === "string",
						) &&
						Array.isArray(s.extraFinance.products) &&
						s.extraFinance.products.length === 2 &&
						s.extraFinance.products.every(
							(p) =>
								p &&
								typeof p === "object" &&
								[
									"rate",
									"initialMonths",
									"followOnRate",
									"fee",
									"cashback",
									"cashbackMonth",
								].every(
									(k) =>
										typeof (p as unknown as Record<string, unknown>)[k] ===
											"number" &&
										Number.isFinite(
											(p as unknown as Record<string, number>)[k],
										),
								) &&
								typeof p.feeFinanced === "boolean",
						))) &&
				(s.propertySnapshot === undefined ||
					(s.propertySnapshot &&
						strings(s.propertySnapshot, ["id", "name", "tenure"]) &&
						amounts(s.propertySnapshot, ["price"]) &&
						(s.propertySnapshot.details === undefined ||
							record(s.propertySnapshot.details)) &&
						(s.propertySnapshot.evidenceByField === undefined ||
							validEvidence(s.propertySnapshot.evidenceByField)))) &&
				(s.transactionState === undefined ||
					[
						"research",
						"active",
						"reserved",
						"exchanged",
						"completed",
						"withdrawn",
					].includes(s.transactionState)) &&
				[
					"targetExchange",
					"targetCompletion",
					"contractCompletion",
					"longStop",
					"offerExpiry",
					"noticeDate",
				].every(
					(k) =>
						(s as unknown as Record<string, unknown>)[k] === undefined ||
						dateString((s as unknown as Record<string, unknown>)[k]),
				) &&
				(s.chainStatus === undefined ||
					["unknown", "chain-free", "chain"].includes(s.chainStatus)) &&
				(s.mainHome === undefined ||
					["unknown", "yes", "no"].includes(s.mainHome)) &&
				(s.newBuildPremium === undefined ||
					validNewBuildPremium(s.newBuildPremium)) &&
				(s.heating === undefined || validHeating(s.heating)) &&
				(s.wwhr === undefined || validWwhr(s.wwhr)) &&
				(s.energyOptions === undefined ||
					validEnergyOptions(s.energyOptions)) &&
				(s.equityLoan === undefined || validEquityLoan(s.equityLoan)) &&
				(s.ownership === undefined || validOwnership(s.ownership)) &&
				(s.overpayment === undefined || validOverpayment(s.overpayment)) &&
				(s.equity === undefined || validEquity(s.equity)) &&
				(s.lisaWithdrawalAmount === undefined ||
					s.lisaWithdrawalAmount === null ||
					(Number.isSafeInteger(s.lisaWithdrawalAmount) &&
						s.lisaWithdrawalAmount >= 0)) &&
				(s.lisaReceived === undefined || dateString(s.lisaReceived)) &&
				(s.lisaBalanceKnown === undefined ||
					typeof s.lisaBalanceKnown === "boolean") &&
				(s.lisaContributions === undefined ||
					s.lisaContributions === null ||
					(Number.isSafeInteger(s.lisaContributions) &&
						s.lisaContributions >= 0)) &&
				(s.lisaType === undefined ||
					["unknown", "cash", "stocks-shares"].includes(s.lisaType)) &&
				(s.ruleVersion === undefined || typeof s.ruleVersion === "string") &&
				(s.lisaRuleVersion === undefined ||
					typeof s.lisaRuleVersion === "string") &&
				(s.monthlySavings === undefined ||
					s.monthlySavings === null ||
					(Number.isSafeInteger(s.monthlySavings) && s.monthlySavings >= 0)) &&
				(s.budget === undefined || validBudget(s.budget)) &&
				(s.mortgageFee === undefined ||
					(Number.isSafeInteger(s.mortgageFee) && s.mortgageFee >= 0)) &&
				(s.feeFinanced === undefined || typeof s.feeFinanced === "boolean") &&
				(s.includeSurvey === undefined ||
					typeof s.includeSurvey === "boolean") &&
				(s.usingLisa === undefined || typeof s.usingLisa === "boolean") &&
				(s.codeCoverage === undefined ||
					["unknown", "nhqb-v2", "other"].includes(s.codeCoverage)) &&
				(s.earlierRequested === undefined ||
					typeof s.earlierRequested === "boolean") &&
				(s.shorterNoticeAgreed === undefined ||
					typeof s.shorterNoticeAgreed === "boolean") &&
				(s.records === undefined || validRecords(s.records)) &&
				(s.readiness === undefined || validReadiness(s.readiness)) &&
				(s.ledger === undefined || validLedger(s.ledger)) &&
				(s.secondLisa === undefined ||
					(s.secondLisa &&
						strings(s.secondLisa, ["first", "withdrawal", "eligible"]) &&
						dateString(s.secondLisa.first) &&
						dateString(s.secondLisa.withdrawal) &&
						amounts(s.secondLisa, ["balance"]) &&
						(s.secondLisa.balanceKnown === undefined ||
							typeof s.secondLisa.balanceKnown === "boolean") &&
						(s.secondLisa.withdrawalAmount === undefined ||
							s.secondLisa.withdrawalAmount === null ||
							(Number.isSafeInteger(s.secondLisa.withdrawalAmount) &&
								s.secondLisa.withdrawalAmount >= 0)) &&
						(s.secondLisa.received === undefined ||
							dateString(s.secondLisa.received)) &&
						(s.secondLisa.contributions === undefined ||
							s.secondLisa.contributions === null ||
							(Number.isSafeInteger(s.secondLisa.contributions) &&
								s.secondLisa.contributions >= 0)) &&
						(s.secondLisa.type === undefined ||
							["unknown", "cash", "stocks-shares"].includes(
								s.secondLisa.type,
							)) &&
						["unknown", "yes", "no"].includes(s.secondLisa.eligible))) &&
				(s.taxDate === undefined || dateString(s.taxDate)) &&
				(s.surcharge === undefined ||
					["unknown", "none", "additional", "nonresident", "both"].includes(
						s.surcharge,
					)) &&
				(s.complexTax === undefined || typeof s.complexTax === "boolean") &&
				(s.customTasks === undefined ||
					(Array.isArray(s.customTasks) &&
						s.customTasks.length <= 500 &&
						s.customTasks.every(
							(t) =>
								t &&
								typeof t === "object" &&
								strings(t, ["id", "title", "lane", "stage"]) &&
								/^custom-[a-zA-Z0-9-]+$/.test(t.id) &&
								(t.day === null ||
									(Number.isInteger(t.day) && t.day >= 0 && t.day <= 36500)) &&
								Array.isArray(t.after) &&
								t.after.every((x) => typeof x === "string") &&
								(t.types === undefined ||
									(Array.isArray(t.types) &&
										t.types.every((x) =>
											["ready", "offplan", "resale"].includes(x),
										))),
						) &&
						validGraph([...workflow, ...s.customTasks]))),
		) &&
		a.homes.every(
			(h) =>
				h &&
				typeof h === "object" &&
				strings(h, ["id", "name", "tenure", "notes", "evidence", "viewing"]) &&
				dateString(h.viewing) &&
				amounts(h, ["price"]) &&
				(h.agreedPrice === undefined ||
					h.agreedPrice === null ||
					(Number.isSafeInteger(h.agreedPrice) && h.agreedPrice >= 0)) &&
				(h.status === undefined ||
					["unknown", "shortlisted", "viewed", "offer", "rejected"].includes(
						h.status,
					)) &&
				(h.details === undefined || record(h.details)) &&
				(h.evidenceByField === undefined || validEvidence(h.evidenceByField)) &&
				(h.viewingAnswers === undefined || validViewing(h.viewingAnswers)),
		) &&
		record(a.documents) &&
		typeof a.contacts === "string" &&
		typeof a.snags === "string"
	);
}
let loadProblem = false;
function load(): State {
	loadProblem = false;
	try {
		const raw = localStorage.getItem(key);
		if (raw !== null) {
			const parsed: unknown = JSON.parse(raw);
			if (valid(parsed)) return migratePlan(parsed);
			loadProblem = true;
		}
	} catch {
		loadProblem = true;
	}
	return structuredClone(initial);
}
function saveFile(name: string, data: string, type: string) {
	const url = URL.createObjectURL(new Blob([data], { type }));
	const a = document.createElement("a");
	a.href = url;
	a.download = name;
	a.click();
	URL.revokeObjectURL(url);
}
const links = [
	["Buying a home", "https://www.gov.uk/buying-a-home/overview"],
	[
		"SDLT rates",
		"https://www.gov.uk/stamp-duty-land-tax/residential-property-rates",
	],
	[
		"LISA withdrawals",
		"https://www.gov.uk/lifetime-isa/withdrawing-money-from-your-lifetime-isa",
	],
	[
		"Exchange and completion",
		"https://www.moneyhelper.org.uk/en/homes/buying-a-home/contract-exchange-completion-when-buying-a-home",
	],
	["New Homes Quality Code", "https://www.nhqb.org.uk/the-code/"],
	["Pre-completion inspection resources", "https://www.nhqb.org.uk/resources/"],
];

export default function App() {
	const [state, setState] = useState<State>(load);
	const [storageBlocked, setStorageBlocked] = useState(loadProblem);
	const [persistError, setPersistError] = useState(false);
	const [page, setPage] = useState(
		() => location.hash.slice(1).split("?")[0] || "overview",
	);
	const [tool, setTool] = useState(
		() =>
			new URLSearchParams(location.hash.split("?")[1] || "").get("tool") || "",
	);
	const [selected, setSelected] = useState(() => {
		const id = new URLSearchParams(location.hash.split("?")[1] || "").get(
			"task",
		);
		return id === "exchange" ? "E2" : id || "R1";
	});
	const [detailMode, setDetailMode] = useState<"learn" | "plan">("learn");
	const [journeyView, setJourneyView] = useState<"agenda" | "timeline">(
		"agenda",
	);
	const [journeySearch, setJourneySearch] = useState("");
	const [journeyOwner, setJourneyOwner] = useState("all");
	const [journeyStage, setJourneyStage] = useState("all");
	const [journeyStatus, setJourneyStatus] = useState("all");
	const [journeyKind, setJourneyKind] = useState("all");
	const [blockersOnly, setBlockersOnly] = useState(false);
	const [search, setSearch] = useState("");
	const [ownerFilter, setOwnerFilter] = useState("all");
	const [stageFilter, setStageFilter] = useState("all");
	const [statusFilter, setStatusFilter] = useState("all");
	const [buyer, setBuyer] = useState("Buyer 1");
	const [deletedTask, setDeletedTask] = useState<Task | null>(null);
	const [importText, setImportText] = useState("");
	const [message, setMessage] = useState("");
	const latestState = useRef(state);
	const latestBlocked = useRef(storageBlocked);
	useLayoutEffect(() => {
		latestState.current = state;
		latestBlocked.current = storageBlocked;
	}, [state, storageBlocked]);
	useEffect(() => {
		const flush = () => {
			if (!latestBlocked.current) {
				try {
					localStorage.setItem(key, JSON.stringify(latestState.current));
				} catch {
					/* The on-screen storage warning handles failed writes. */
				}
			}
		};
		window.addEventListener("pagehide", flush);
		return () => window.removeEventListener("pagehide", flush);
	}, []);
	useEffect(() => {
		if (storageBlocked) return;
		try {
			localStorage.setItem(key, JSON.stringify(state));
			setPersistError(false);
		} catch {
			setPersistError(true);
		}
	}, [state, storageBlocked]);
	useEffect(() => {
		const f = () => {
			setPage(location.hash.slice(1).split("?")[0] || "overview");
			const id = new URLSearchParams(location.hash.split("?")[1] || "").get(
				"task",
			);
			setSelected(id === "exchange" ? "E2" : id || "R1");
			setTool(
				new URLSearchParams(location.hash.split("?")[1] || "").get("tool") ||
					"",
			);
		};
		window.addEventListener("hashchange", f);
		return () => window.removeEventListener("hashchange", f);
	}, []);
	useEffect(() => {
		const taskId = new URLSearchParams(location.hash.split("?")[1] || "").get(
			"task",
		);
		if (
			page === "journey" &&
			taskId &&
			selected === (taskId === "exchange" ? "E2" : taskId) &&
			window.matchMedia("(max-width: 700px)").matches
		)
			requestAnimationFrame(() =>
				document.getElementById("journey-detail")?.focus(),
			);
	}, [page, selected]);
	useEffect(() => {
		if (page === "money" && ["ltv", "mortgage", "sdlt", "lisa"].includes(tool))
			document.getElementById(`money-${tool}`)?.scrollIntoView();
	}, [page, tool]);
	const selectTask = (id: string) => {
		setDetailMode("learn");
		setSelected(id);
		location.hash = `journey?task=${encodeURIComponent(id)}`;
		if (window.matchMedia("(max-width: 700px)").matches)
			requestAnimationFrame(() =>
				document.getElementById("journey-detail")?.focus(),
			);
	};
	const s =
		state.scenarios.find((x) => x.id === state.active) || state.scenarios[0];
	const update = (patch: Partial<Scenario>) =>
		setState((a) => ({
			...a,
			scenarios: a.scenarios.map((x) =>
				x.id === s.id
					? {
							...x,
							ruleVersion: x.ruleVersion || policyRules.sdlt.id,
							lisaRuleVersion: x.lisaRuleVersion || policyRules.lisa.id,
							...patch,
						}
					: x,
			),
		}));
	const purchaseLoan = Math.max(0, s.price - s.deposit),
		loan = purchaseLoan + (s.feeFinanced ? s.mortgageFee || 0 : 0),
		calc = mortgage(loan, s.rate, s.term, s.interestOnly),
		applicable = [...workflow, ...(s.customTasks || [])].filter(
			(t) =>
				(!t.types || t.types.includes(s.type)) &&
				(purchaseLoan > 0 || !["M1", "M2", "M3", "M4", "C4"].includes(t.id)) &&
				(t.id !== "L5" ||
					(s.includeSurvey ??
						Boolean(s.status.L5 && s.status.L5 !== "not-applicable"))) &&
				(s.usingLisa ||
					s.ledger?.funds.some((f) => f.kind === "lisa") ||
					t.id !== "F1"),
		),
		task = applicable.find((t) => t.id === selected) || workflow[0];
	const today = new Date();
	const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
	const secondLisa = s.secondLisa || {
		first: "",
		withdrawal: "",
		balance: 0,
		eligible: "unknown",
	};
	const firstBalanceKnown = s.lisaBalanceKnown ?? s.lisaBalance > 0;
	const secondBalanceKnown = secondLisa.balanceKnown ?? secondLisa.balance > 0;
	const tax = taxEstimate(
		s.price,
		s.ftb,
		s.taxDate || "",
		s.surcharge || "unknown",
		s.complexTax || false,
		s.ruleVersion || policyRules.sdlt.id,
		s.mainHome || "unknown",
	);
	const mergedDates = {
		...s.taskDates,
		C2: {
			...s.taskDates?.C2,
			...(s.noticeDate ? { actualEnd: s.noticeDate } : {}),
		},
		E2: {
			...s.taskDates?.E2,
			...(s.targetExchange
				? { plannedStart: s.targetExchange, plannedEnd: s.targetExchange }
				: {}),
			...(s.actualExchange ? { actualEnd: s.actualExchange } : {}),
		},
		C7: {
			...s.taskDates?.C7,
			...(s.targetCompletion
				? { plannedStart: s.targetCompletion, plannedEnd: s.targetCompletion }
				: {}),
			...(s.actualCompletion ? { actualEnd: s.actualCompletion } : {}),
		},
	};
	const forecast = schedule(
		applicable,
		s.anchor,
		s.type,
		s.status,
		mergedDates,
	);
	const taskDate = s.taskDates?.[task.id] || {};
	const firstWithdrawal = s.lisaWithdrawalAmount ?? s.lisaBalance,
		secondWithdrawal = secondLisa.withdrawalAmount ?? secondLisa.balance;
	const lisaNets = {
		"buyer-1":
			firstBalanceKnown && firstWithdrawal <= s.lisaBalance
				? lisa(
						s.lisaFirst,
						s.lisaWithdrawal,
						s.price,
						purchaseLoan === 0
							? false
							: s.lisaEligible === "unknown"
								? null
								: s.lisaEligible === "yes",
						firstWithdrawal,
						s.lisaRuleVersion || policyRules.lisa.id,
					).net
				: null,
		"buyer-2":
			secondBalanceKnown && secondWithdrawal <= secondLisa.balance
				? lisa(
						secondLisa.first,
						secondLisa.withdrawal,
						s.price,
						purchaseLoan === 0
							? false
							: secondLisa.eligible === "unknown"
								? null
								: secondLisa.eligible === "yes",
						secondWithdrawal,
						s.lisaRuleVersion || policyRules.lisa.id,
					).net
				: null,
	};
	const ledgerResult = purchaseLedger({
		price: s.price,
		deposit: s.deposit,
		reservationFee: s.fee,
		credit: s.credit,
		exchangePct: s.exchangePct,
		ledger: s.ledger || makeLedger(),
		tax: tax.value,
		lisaNets,
		lisaDates: {
			"buyer-1": s.lisaReceived || "",
			"buyer-2": secondLisa.received || "",
		},
		productFee: s.mortgageFee || 0,
		feeFinanced: s.feeFinanced || false,
		actualExchange: s.actualExchange,
		actualCompletion: s.actualCompletion,
		effectiveDate: s.taxDate || "",
	});
	const flow = {
		exchange: Math.round((s.price * s.exchangePct) / 100),
		shortfall: ledgerResult.exchangeShortfall,
		exchangeDue:
			ledgerResult.rows.find((row) => row.id === "exchange")?.amount ?? null,
		completionDue:
			ledgerResult.rows.find((row) => row.id === "completion")?.amount ?? null,
	};
	const calendarEvents = (
		[
			{ key: "exchange", date: s.exchangeDeadline, kind: "exchange-deadline" },
			{
				key: "completion",
				date: s.contractCompletion || "",
				kind: "completion-deadline",
			},
			{ key: "long-stop", date: s.longStop || "", kind: "long-stop" },
			{ key: "offer", date: s.offerExpiry || "", kind: "offer-expiry" },
			{
				key: "actual-exchange",
				date: s.actualExchange,
				kind: "actual-exchange",
			},
			{
				key: "actual-completion",
				date: s.actualCompletion,
				kind: "actual-completion",
			},
			...Object.entries(s.taskDates || {})
				.filter(
					([id, d]) =>
						d.contractualDue &&
						!["not-applicable", "cancelled"].includes(s.status[id] || ""),
				)
				.map(([id, d]) => ({
					key: id,
					date: d.contractualDue || "",
					kind: "task-deadline" as const,
				})),
		] satisfies CalendarEvent[]
	).filter((event) => Boolean(event.date));
	const num = (
		label: string,
		field: keyof Scenario,
		pennies = false,
		step = "1",
	) => (
		<ScenarioNumberField
			key={`${s.id}:${field}`}
			label={label}
			value={Number(s[field] ?? 0)}
			pennies={pennies}
			step={step}
			accept={(value) => {
				if (
					pennies &&
					(!Number.isSafeInteger(value) ||
						!Number.isSafeInteger(
							(field === "price" ? value : s.price) -
								(field === "deposit" ? value : s.deposit) +
								(s.feeFinanced
									? field === "mortgageFee"
										? value
										: s.mortgageFee || 0
									: 0),
						))
				)
					return false;
				return !(
					(field === "deposit" && value > s.price) ||
					(field === "price" && value < s.deposit) ||
					(field === "valuation" && value === 0) ||
					(field === "rate" && value > 1000) ||
					(field === "exchangePct" && value > 100) ||
					(field === "term" &&
						(!Number.isInteger(value) || value < 1 || value > 1200))
				);
			}}
			onCommit={(value) => update({ [field]: value })}
		/>
	);
	const date = (label: string, field: keyof Scenario) => (
		<label>
			{label}
			<input
				type="date"
				value={String(s[field] ?? "")}
				onChange={(e) => {
					if (
						(field === "actualExchange" || field === "actualCompletion") &&
						e.target.value &&
						s.mode === "research"
					) {
						alert(
							"Activate the purchase plan before recording a transaction date.",
						);
						return;
					}
					if (
						(field === "actualExchange" || field === "actualCompletion") &&
						e.target.value &&
						!confirm(
							`Record ${label.toLowerCase()}? This records a date locally and does not perform a transaction.`,
						)
					)
						return;
					update({ [field]: e.target.value });
				}}
			/>
		</label>
	);
	const nav = [
		"overview",
		"journey",
		"money",
		"homes",
		"tasks",
		"learn",
		"settings",
	];
	const blockers = (t: Task) =>
		t.after.filter(
			(id) =>
				applicable.some((x) => x.id === id) &&
				!["done", "not-applicable"].includes(s.status[id] || ""),
		);
	const optionalTasks = new Set(["R4", "R5", "L5", "C3"]);
	const journeyTasks = applicable
		.filter(
			(t) =>
				`${t.title} ${t.id}`
					.toLowerCase()
					.includes(journeySearch.toLowerCase()) &&
				(journeyOwner === "all" || t.lane === journeyOwner) &&
				(journeyStage === "all" || t.stage === journeyStage) &&
				(journeyStatus === "all" ||
					(s.status[t.id] || "not-started") === journeyStatus) &&
				(journeyKind === "all" ||
					(journeyKind === "optional") === optionalTasks.has(t.id)) &&
				(!blockersOnly ||
					blockers(t).length > 0 ||
					s.status[t.id] === "blocked"),
		)
		.sort((a, b) => {
			const key = (t: Task) =>
				t.day === null ? -1 : (forecast[t.id]?.relativeStart ?? Infinity);
			return key(a) - key(b);
		});
	const editCustom = (id: string, patch: Partial<Task>) => {
		const tasks = (s.customTasks || []).map((t) =>
			t.id === id ? { ...t, ...patch } : t,
		);
		if (!validGraph([...workflow, ...tasks])) {
			alert(
				"This dependency would create a cycle or references a missing task.",
			);
			return;
		}
		update({ customTasks: tasks });
	};
	const setStatus = (t: Task, status: string) => {
		const blocked = blockers(t);
		if (
			status === "done" &&
			["E2", "C7"].includes(t.id) &&
			!confirm(
				`Record ${t.id === "E2" ? "exchange" : "completion"} as done? This records your information locally and does not perform a transaction.`,
			)
		)
			return;
		if ((status === "done" && blocked.length) || status === "not-applicable") {
			const reason = prompt(
				status === "not-applicable"
					? "Why is this task not applicable?"
					: `Prerequisites ${blocked.join(", ")} are incomplete. Record a reason for this exception:`,
			);
			if (!reason?.trim()) return;
			update({
				status: { ...s.status, [t.id]: status },
				taskDates: {
					...s.taskDates,
					[t.id]: { ...s.taskDates?.[t.id], overrideReason: reason.trim() },
				},
			});
			return;
		}
		update({ status: { ...s.status, [t.id]: status } });
	};
	return (
		<div className="hbp">
			<header className="hbp-header">
				<div>
					<p className="eyebrow">LOCAL WORKSPACE · ENGLAND</p>
					<h1>House Buying Planner</h1>
				</div>
				<label>
					Scenario{" "}
					<select
						value={s.id}
						onChange={(e) => setState({ ...state, active: e.target.value })}
					>
						{state.scenarios.map((x) => (
							<option key={x.id} value={x.id}>
								{x.name}
							</option>
						))}
					</select>
				</label>
				<span className="hbp-chip">
					{s.mode === "research" ? "Research mode" : "Active purchase"}
				</span>
				<Button
					onClick={() =>
						saveFile(
							"house-buying-backup.json",
							JSON.stringify(
								{
									...state,
									exportedAt: new Date().toISOString(),
									ruleVersion: policyRules.sdlt.id,
								},
								null,
								2,
							),
							"application/json",
						)
					}
				>
					Export backup
				</Button>
			</header>
			{storageBlocked && (
				<p role="alert">
					Saved data could not be read or uses an unsupported format. Automatic
					saving is paused to protect it. Export your browser data or restore a
					valid backup before resetting.
				</p>
			)}
			{persistError && (
				<p role="alert">
					Changes could not be saved in this browser. Export a backup before
					leaving.
				</p>
			)}
			<p className="hbp-notice">
				Experimental planning workspace: estimates depend on the information you
				enter and do not cover every cost or circumstance. Not financial, tax or
				legal advice. Confirm decisions with qualified professionals. No
				purchase or application is made by this tool.
			</p>
			<div className="hbp-layout">
				<nav aria-label="Planner sections">
					{nav.map((n) => (
						<a key={n} className={page === n ? "current" : ""} href={`#${n}`}>
							{n[0].toUpperCase() + n.slice(1)}
						</a>
					))}
				</nav>
				<main>
					{page === "overview" && (
						<>
							<div className="hbp-title">
								<div>
									<p className="eyebrow">YOUR PLAN</p>
									<h2>Overview</h2>
									<p>
										Take your time. Research does not commit you to a purchase.
									</p>
								</div>
							</div>
							<div className="hbp-cards">
								<div>
									<small>Purchase price</small>
									<strong>{money(s.price)}</strong>
								</div>
								<div>
									<small>Estimated monthly mortgage</small>
									<strong>{money(calc.payment)}</strong>
								</div>
								<div>
									<small>Loan to value</small>
									<strong>{((loan / s.valuation) * 100).toFixed(1)}%</strong>
								</div>
								<div>
									<small>Homes saved</small>
									<strong>{state.homes.length}</strong>
								</div>
								<div>
									<small>Recorded questions needing answers</small>
									<strong>
										{state.homes.reduce(
											(count, home) =>
												count +
												Object.values(home.viewingAnswers || {}).filter(
													(answer) =>
														answer.question.trim() && !answer.answer.trim(),
												).length,
											0,
										)}
									</strong>
								</div>
							</div>
							<section className="hbp-panel">
								<h3>Next available actions</h3>
								<ul>
									{applicable
										.filter(
											(t) =>
												(s.mode !== "research" || t.stage === "Research") &&
												!["done", "not-applicable", "cancelled"].includes(
													s.status[t.id] || "",
												) &&
												!blockers(t).length,
										)
										.slice(0, 3)
										.map((t) => (
											<li key={t.id}>
												{t.title}{" "}
												<small>
													· {t.lane} · {t.stage}
												</small>
											</li>
										))}
								</ul>
								<a href="#journey">Explore the journey →</a>
							</section>
							<OverviewExtras
								tasks={applicable}
								status={s.status}
								today={todayISO}
								gap={
									ledgerResult.milestones.find((m) => m.stage === "completion")
										?.gap ?? null
								}
								deadlines={[
									{
										label: "Exchange deadline",
										date: s.exchangeDeadline,
										actual: s.actualExchange,
										task: "E2",
									},
									{
										label: "Contractual completion",
										date: s.contractCompletion || "",
										actual: s.actualCompletion,
										task: "C7",
									},
									{
										label: "Long-stop date",
										date: s.longStop || "",
										task: "C1",
									},
									{
										label: "Mortgage offer expiry",
										date: s.offerExpiry || "",
										task: "C4",
									},
									...Object.entries(s.taskDates || {})
										.filter(([, d]) => d.contractualDue)
										.map(([id, d]) => ({
											label: `Task ${id} deadline`,
											date: d.contractualDue || "",
											actual: d.actualEnd,
											task: id,
										})),
								]}
							/>
							<ScenarioComparison scenarios={state.scenarios} />
							<section className="hbp-panel">
								<h3>Scenario</h3>
								{s.propertySnapshot && (
									<p>
										Property snapshot: {s.propertySnapshot.name} ·{" "}
										{money(s.propertySnapshot.price)} ·{" "}
										{s.propertySnapshot.tenure}. Refresh by selecting the
										property again.
									</p>
								)}
								<label>
									Scenario name{" "}
									<input
										value={s.name}
										onChange={(e) => update({ name: e.target.value })}
									/>
								</label>
								<p>
									Transaction state:{" "}
									{s.transactionState ||
										(s.mode === "research" ? "research" : "active")}
									. Recording a state or date does not perform a transaction.
								</p>
								{s.mode === "active" && (
									<label>
										Record transaction state
										<select
											value={s.transactionState || "active"}
											onChange={(e) => {
												const next = e.target.value as NonNullable<
													Scenario["transactionState"]
												>;
												if (next === "exchanged" && !s.actualExchange) {
													alert(
														"Record the actual exchange date in Journey first.",
													);
													return;
												}
												if (
													next === "completed" &&
													(!s.actualExchange || !s.actualCompletion)
												) {
													alert(
														"Record actual exchange and completion dates in Journey first.",
													);
													return;
												}
												if (
													(next === "exchanged" ||
														next === "completed" ||
														next === "withdrawn" ||
														next === "reserved") &&
													!confirm(
														next === "withdrawn"
															? s.actualExchange
																? "After exchange, withdrawing may result in loss of deposit or damages, depending on your contract. Speak to your conveyancer. Record this locally?"
																: "Before exchange, withdrawing may still involve reservation or other fees, depending on your agreement. Speak to your conveyancer. Record this locally?"
															: `Record the transaction as ${next}? This only records your information locally.`,
													)
												)
													return;
												update({ transactionState: next });
											}}
										>
											<option value="active">Active purchase</option>
											<option value="reserved">
												Reserved / offer accepted
											</option>
											<option value="exchanged">Exchanged</option>
											<option value="completed">Completed</option>
											<option value="withdrawn">Withdrawn</option>
										</select>
									</label>
								)}
								<div className="hbp-actions">
									<Button
										onClick={() => {
											const copy = {
												...structuredClone(demo),
												id: uid(),
												name: "New scenario (example values)",
											};
											setState({
												...state,
												active: copy.id,
												scenarios: [...state.scenarios, copy],
											});
										}}
									>
										Create scenario
									</Button>
									<Button
										onClick={() => {
											const copy = {
												...structuredClone(s),
												id: uid(),
												name: `${s.name} copy`,
											};
											setState({
												...state,
												active: copy.id,
												scenarios: [...state.scenarios, copy],
											});
										}}
									>
										Duplicate scenario
									</Button>
									{s.mode === "research" && (
										<Button
											onClick={() => {
												if (
													confirm(
														"Activate this purchase plan? This records your choice locally and does not make a reservation.",
													)
												)
													update({
														mode: "active",
														transactionState: "active",
													});
											}}
										>
											Activate purchase plan
										</Button>
									)}
								</div>
							</section>
						</>
					)}
					{page === "journey" && (
						<>
							<h2>Purchase journey</h2>
							<p>
								Research has no fixed duration. Day 0 is reservation for a new
								build or an accepted offer for resale. Forecasts are
								illustrative, not deadlines.
							</p>
							<details>
								<summary>Purchase type, dates and coverage</summary>
								<div className="hbp-grid">
									<label>
										Purchase type
										<select
											value={s.type}
											onChange={(e) => update({ type: e.target.value })}
										>
											<option value="ready">Completed new build</option>
											<option value="offplan">Off-plan new build</option>
											<option value="resale">Existing property</option>
										</select>
									</label>
									{date("Day 0 anchor", "anchor")}
									{date("Contractual exchange deadline", "exchangeDeadline")}
									{date("Target exchange", "targetExchange")}
									{date("Actual exchange", "actualExchange")}
									{date("Target completion", "targetCompletion")}
									{date("Contractual completion date", "contractCompletion")}
									{date("Actual completion", "actualCompletion")}
									{date("Mortgage offer expiry", "offerExpiry")}
									{date("Long-stop date", "longStop")}
									{date("Notice date", "noticeDate")}
									{s.type !== "resale" && (
										<label>
											New-home code coverage
											<select
												value={s.codeCoverage || "unknown"}
												onChange={(e) =>
													update({
														codeCoverage: e.target
															.value as Scenario["codeCoverage"],
													})
												}
											>
												<option value="unknown">Unknown</option>
												<option value="nhqb-v2">
													NHQB V2 confirmed for this reservation
												</option>
												<option value="other">Other / not covered</option>
											</select>
										</label>
									)}
								</div>
							</details>
							{s.type !== "resale" && s.codeCoverage === "nhqb-v2" && (
								<section className="hbp-panel">
									<h3>New Homes Quality Code V2</h3>
									<p>
										For covered reservations with registered developers, the
										code provides at least a 14-day cooling-off period with a
										full reservation-fee refund, and an exchange deadline at
										least six weeks after reservation unless the buyer asks for
										an earlier date. It also provides an opportunity for
										pre-completion inspection; completion notice is normally at
										least 14 calendar days unless otherwise agreed. Confirm
										coverage, dates and contract terms with your conveyancer.
									</p>
									<label className="hbp-check">
										<input
											type="checkbox"
											checked={s.earlierRequested || false}
											onChange={(e) =>
												update({ earlierRequested: e.target.checked })
											}
										/>{" "}
										I requested an earlier exchange deadline
									</label>
									<label className="hbp-check">
										<input
											type="checkbox"
											checked={s.shorterNoticeAgreed || false}
											onChange={(e) =>
												update({ shorterNoticeAgreed: e.target.checked })
											}
										/>{" "}
										A shorter completion notice was agreed
									</label>
									{s.anchor &&
										s.exchangeDeadline &&
										addDays(s.anchor, 42) &&
										s.exchangeDeadline < addDays(s.anchor, 42)! &&
										!s.earlierRequested && (
											<p role="alert">
												The recorded deadline is less than six weeks after the
												reservation date. Check the applicable code and whether
												an earlier date was requested.
											</p>
										)}
									{s.noticeDate &&
										s.contractCompletion &&
										addDays(s.noticeDate, 14) &&
										s.contractCompletion < addDays(s.noticeDate, 14)! &&
										!s.shorterNoticeAgreed && (
											<p role="alert">
												The recorded notice is shorter than 14 calendar days.
												Check the contract, code and any agreement to shorten
												it.
											</p>
										)}
									<a
										href="https://www.nhqb.org.uk/the-code/part-2-legal-documents-information-inspection-completion/"
										target="_blank"
										rel="noopener noreferrer"
									>
										NHQB code and inspection guidance ↗
									</a>
								</section>
							)}
							{s.type === "resale" && (
								<section className="hbp-panel">
									<label>
										Property chain
										<select
											value={s.chainStatus || "unknown"}
											onChange={(e) =>
												update({
													chainStatus: e.target
														.value as Scenario["chainStatus"],
												})
											}
										>
											<option value="unknown">Unknown</option>
											<option value="chain-free">Chain-free</option>
											<option value="chain">A chain is involved</option>
										</select>
									</label>
									<p>
										A chain can add dependencies and extend dates. A lender
										valuation is not a condition survey.
									</p>
								</section>
							)}
							{s.type === "resale" && (
								<label className="hbp-check">
									<input
										type="checkbox"
										checked={
											s.includeSurvey ??
											Boolean(s.status.L5 && s.status.L5 !== "not-applicable")
										}
										onChange={(e) =>
											update({ includeSurvey: e.target.checked })
										}
									/>{" "}
									Include an independent condition survey in the journey
								</label>
							)}
							<p>
								Exchange is normally legally binding; withdrawal can lead to
								loss or damages. Completion releases the keys; registration is
								separate. Off-plan completion remains unknown until confirmed.
							</p>
							{s.exchangeDeadline &&
								forecast.E2?.end &&
								forecast.E2.end > s.exchangeDeadline && (
									<p role="alert">
										The exchange forecast is later than the contractual
										deadline. The deadline has not been moved; discuss this with
										your conveyancer.
									</p>
								)}
							{s.offerExpiry &&
								s.offerExpiry < todayISO &&
								!s.actualCompletion && (
									<p role="alert">
										The recorded mortgage offer expiry has passed. Confirm its
										status with the lender.
									</p>
								)}
							{s.offerExpiry &&
								(s.actualCompletion || s.targetCompletion) &&
								s.offerExpiry <
									(s.actualCompletion || s.targetCompletion || "") && (
									<p role="alert">
										The mortgage offer expires before the recorded completion
										date. Ask the lender about an extension.
									</p>
								)}
							{s.contractCompletion &&
								s.targetCompletion &&
								s.targetCompletion > s.contractCompletion && (
									<p role="alert">
										The completion target is after the contractual completion
										date. Discuss the conflict with your conveyancer.
									</p>
								)}
							<div className="hbp-actions">
								<Button onClick={() => setJourneyView("agenda")}>Agenda</Button>
								<Button onClick={() => setJourneyView("timeline")}>
									Swimlane
								</Button>
							</div>
							<details>
								<summary>Search and filter journey</summary>
								<div className="hbp-grid">
									<label>
										Search journey
										<input
											value={journeySearch}
											onChange={(e) => setJourneySearch(e.target.value)}
										/>
									</label>
									<label>
										Journey owner
										<select
											value={journeyOwner}
											onChange={(e) => setJourneyOwner(e.target.value)}
										>
											<option value="all">All owners</option>
											{[
												"Buyer",
												"Seller",
												"Lender",
												"Legal",
												"Survey",
												"Funds",
											].map((x) => (
												<option key={x}>{x}</option>
											))}
										</select>
									</label>
									<label>
										Journey stage
										<select
											value={journeyStage}
											onChange={(e) => setJourneyStage(e.target.value)}
										>
											<option value="all">All stages</option>
											{[
												"Research",
												"Agree",
												"Due diligence",
												"Exchange",
												"Pre-completion",
												"Completion",
												"Aftercare",
											].map((x) => (
												<option key={x}>{x}</option>
											))}
										</select>
									</label>
									<label>
										Journey status
										<select
											value={journeyStatus}
											onChange={(e) => setJourneyStatus(e.target.value)}
										>
											<option value="all">All statuses</option>
											{[
												"not-started",
												"in-progress",
												"waiting",
												"blocked",
												"done",
												"not-applicable",
												"cancelled",
											].map((x) => (
												<option key={x}>{x}</option>
											))}
										</select>
									</label>
									<label>
										Journey task type
										<select
											value={journeyKind}
											onChange={(e) => setJourneyKind(e.target.value)}
										>
											<option value="all">All tasks</option>
											<option value="required">Standard</option>
											<option value="optional">Optional</option>
										</select>
									</label>
									<label className="hbp-check">
										<input
											type="checkbox"
											checked={blockersOnly}
											onChange={(e) => setBlockersOnly(e.target.checked)}
										/>{" "}
										Show blocked tasks only
									</label>
								</div>
							</details>
							<div className="hbp-journey">
								<div>
									{journeyView === "agenda" ? (
										<div className="hbp-agenda">
											<h3>Chronological agenda</h3>
											{journeyTasks.map((t) => (
												<button
													type="button"
													key={t.id}
													className={selected === t.id ? "selected" : ""}
													onClick={() => selectTask(t.id)}
												>
													<span>
														{t.day === null
															? "Research"
															: forecast[t.id]?.relativeStart === null
																? "Unknown"
																: `D${forecast[t.id]?.relativeStart}+`}
													</span>
													<span>
														{t.title}
														<small>
															{t.lane} · {s.status[t.id] || "not started"}
															{forecast[t.id]?.start
																? ` · estimated ${formatDate(forecast[t.id].start)}`
																: ""}
														</small>
													</span>
												</button>
											))}
										</div>
									) : (
										<Timeline
											tasks={journeyTasks}
											forecast={forecast}
											dates={mergedDates}
											status={s.status}
											anchor={s.anchor}
											today={todayISO}
											selected={selected}
											onSelect={selectTask}
										/>
									)}
								</div>
								<aside
									className="hbp-panel"
									id="journey-detail"
									aria-label="Selected task details"
									tabIndex={-1}
								>
									<p className="eyebrow">
										{task.stage} · {task.lane}
									</p>
									<h3>{task.title}</h3>
									<fieldset className="hbp-actions hbp-mode">
										<legend>Task detail mode</legend>
										<Button
											aria-pressed={detailMode === "learn"}
											onClick={() => setDetailMode("learn")}
										>
											Learn
										</Button>
										<Button
											aria-pressed={detailMode === "plan"}
											onClick={() => setDetailMode("plan")}
										>
											Planning
										</Button>
									</fieldset>
									{detailMode === "learn" ? (
										<>
											<p>
												Owner: {task.lane}.{" "}
												{task.after.length
													? `Planning dependencies: ${task.after.join(", ")}.`
													: "No scheduled dependencies."}{" "}
												These are planning relationships; confirm legal and
												contractual requirements with your conveyancer.
											</p>
											<TaskGuidance id={task.id} />
										</>
									) : (
										<>
											{task.id.startsWith("custom-") && (
												<fieldset className="hbp-fieldset">
													<legend>Edit custom task</legend>
													<label>
														Task title
														<input
															value={task.title}
															onChange={(e) =>
																editCustom(task.id, { title: e.target.value })
															}
														/>
													</label>
													<label>
														Task owner
														<select
															value={task.lane}
															onChange={(e) =>
																editCustom(task.id, { lane: e.target.value })
															}
														>
															{[
																"Buyer",
																"Seller",
																"Lender",
																"Legal",
																"Survey",
																"Funds",
															].map((x) => (
																<option key={x}>{x}</option>
															))}
														</select>
													</label>
													<label>
														Task stage
														<select
															value={task.stage}
															onChange={(e) =>
																editCustom(task.id, { stage: e.target.value })
															}
														>
															{[
																"Research",
																"Agree",
																"Due diligence",
																"Exchange",
																"Pre-completion",
																"Completion",
																"Aftercare",
															].map((x) => (
																<option key={x}>{x}</option>
															))}
														</select>
													</label>
													<label>
														Illustrative start day (blank = research)
														<input
															type="number"
															min="0"
															max="36500"
															value={task.day === null ? "" : task.day}
															onChange={(e) => {
																const day =
																	e.target.value === ""
																		? null
																		: Number(e.target.value);
																if (
																	day === null ||
																	(Number.isInteger(day) &&
																		day >= 0 &&
																		day <= 36500)
																)
																	editCustom(task.id, { day });
															}}
														/>
													</label>
													<label>
														Prerequisites
														<select
															multiple
															value={task.after}
															onChange={(e) =>
																editCustom(task.id, {
																	after: Array.from(
																		e.target.selectedOptions,
																		(option) => option.value,
																	),
																})
															}
														>
															{[...workflow, ...(s.customTasks || [])]
																.filter((t) => t.id !== task.id)
																.map((t) => (
																	<option key={t.id} value={t.id}>
																		{t.id} · {t.title}
																	</option>
																))}
														</select>
													</label>
												</fieldset>
											)}
											<p>
												Forecast: {formatDate(forecast[task.id]?.start)}
												{forecast[task.id]?.end
													? ` to ${formatDate(forecast[task.id].end)}`
													: ""}
												.{" "}
												{task.after.length
													? `Dependencies: ${task.after.join(", ")}.`
													: "No scheduled dependencies."}
											</p>
											{blockers(task).length > 0 && (
												<p>Waiting on: {blockers(task).join(", ")}</p>
											)}
											<label>
												Status
												<select
													value={s.status[task.id] || "not-started"}
													onChange={(e) => setStatus(task, e.target.value)}
												>
													{[
														"not-started",
														"in-progress",
														"waiting",
														"blocked",
														"done",
														"not-applicable",
														"cancelled",
													].map((x) => (
														<option key={x}>{x}</option>
													))}
												</select>
											</label>
											{["E2", "C7"].includes(task.id) && (
												<p>
													Open “Purchase type, dates and coverage” above for
													this milestone.
												</p>
											)}
											{(task.id === "E2" || task.id === "C7"
												? ([] as const)
												: ([
														"plannedStart",
														"plannedEnd",
														"contractualDue",
														"actualEnd",
													] as const)
											).map((field) => (
												<label key={field}>
													{
														(
															{
																plannedStart: "Target start",
																plannedEnd: "Target end",
																contractualDue: "Contractual deadline",
																actualEnd: "Actual completion",
															} as const
														)[field]
													}
													<input
														type="date"
														value={taskDate[field] || ""}
														onChange={(e) =>
															update({
																taskDates: {
																	...s.taskDates,
																	[task.id]: {
																		...taskDate,
																		[field]: e.target.value,
																	},
																},
															})
														}
													/>
												</label>
											))}
											{taskDate.overrideReason && (
												<p>Recorded exception: {taskDate.overrideReason}</p>
											)}
											{taskDate.contractualDue &&
												forecast[task.id]?.end &&
												forecast[task.id].end! > taskDate.contractualDue && (
													<p role="alert">
														Forecast exceeds the recorded contractual deadline.
													</p>
												)}
											<label>
												Notes
												<textarea
													value={s.notes[task.id] || ""}
													onChange={(e) =>
														update({
															notes: { ...s.notes, [task.id]: e.target.value },
														})
													}
												/>
											</label>
										</>
									)}
								</aside>
							</div>
						</>
					)}
					{page === "money" && (
						<>
							<h2>Money</h2>
							<p>
								All figures use this scenario. Rates and fees are your
								assumptions, not quotes.
							</p>
							<section className="hbp-panel" id="money-mortgage">
								<h3>Purchase and mortgage</h3>
								<div className="hbp-grid">
									{num("Price (£)", "price", true, ".01")}
									{num("Deposit (£)", "deposit", true, ".01")}
									{num("Lender valuation (£)", "valuation", true, ".01")}
									{num("Annual rate (%)", "rate", false, ".01")}
									{num("Term (months)", "term")}
									{num("Mortgage product fee (£)", "mortgageFee", true, ".01")}
									<label className="hbp-check">
										<input
											type="checkbox"
											checked={s.feeFinanced || false}
											onChange={(e) => {
												if (
													Number.isSafeInteger(
														s.price -
															s.deposit +
															(e.target.checked ? s.mortgageFee || 0 : 0),
													)
												)
													update({ feeFinanced: e.target.checked });
											}}
										/>{" "}
										Add product fee to loan
									</label>
									<label>
										Repayment type
										<select
											value={s.interestOnly ? "interest" : "repayment"}
											onChange={(e) =>
												update({ interestOnly: e.target.value === "interest" })
											}
										>
											<option value="repayment">Repayment</option>
											<option value="interest">Interest only</option>
										</select>
									</label>
								</div>
								<div className="hbp-cards">
									<div>
										<small>Loan</small>
										<strong>{money(loan)}</strong>
									</div>
									<div>
										<small>Monthly payment</small>
										<strong>{money(calc.payment)}</strong>
									</div>
									<div>
										<small>Loan to value</small>
										<strong>{((loan / s.valuation) * 100).toFixed(2)}%</strong>
									</div>
									<div>
										<small>
											{s.interestOnly ? "Balloon at term" : "Total interest"}
										</small>
										<strong>
											{money(s.interestOnly ? calc.balance : calc.interest)}
										</strong>
									</div>
								</div>
								<p>
									Constant-rate illustration, monthly interest, payments in
									arrears. Your lender’s method and future rates can differ.
								</p>
								<Amortisation result={calc} loan={loan} price={s.price} />
								<Sensitivity
									loan={loan}
									rate={s.rate}
									term={s.term}
									interestOnly={s.interestOnly}
								/>
								<p>
									Cash needed at 90% of valuation:{" "}
									{money(Math.max(0, s.price - s.valuation * 0.9))}; at 85%:{" "}
									{money(Math.max(0, s.price - s.valuation * 0.85))}.
									Availability is lender-dependent.
								</p>
							</section>
							<LtvPanel
								price={s.price}
								valuation={s.valuation}
								deposit={s.deposit}
								financedFee={s.feeFinanced ? s.mortgageFee || 0 : 0}
								ledger={s.ledger}
								lisaNets={lisaNets}
								lisaDates={{
									"buyer-1": s.lisaReceived || "",
									"buyer-2": secondLisa.received || "",
								}}
								today={todayISO}
								monthly={s.monthlySavings}
								onMonthly={(monthlySavings) => update({ monthlySavings })}
							/>
							<section className="hbp-panel" id="money-sdlt">
								<h3>Stamp Duty Land Tax</h3>
								<div className="hbp-grid">
									<label>
										All buyers qualify for first-time buyer relief?
										<select
											value={s.ftb}
											onChange={(e) => update({ ftb: e.target.value })}
										>
											<option value="unknown">Unknown</option>
											<option value="yes">Yes</option>
											<option value="no">No</option>
										</select>
									</label>
									<label>
										Will the buyers occupy this as their main residence?
										<select
											value={s.mainHome || "unknown"}
											onChange={(e) =>
												update({
													mainHome: e.target.value as Scenario["mainHome"],
												})
											}
										>
											<option value="unknown">Unknown</option>
											<option value="yes">Yes</option>
											<option value="no">No</option>
										</select>
									</label>
									<label>
										Effective transaction date
										<input
											type="date"
											value={s.taxDate || ""}
											onChange={(e) => update({ taxDate: e.target.value })}
										/>
									</label>
									<label>
										Surcharge applicability
										<select
											value={s.surcharge || "unknown"}
											onChange={(e) => update({ surcharge: e.target.value })}
										>
											<option value="unknown">Unknown</option>
											<option value="none">No surcharge applies</option>
											<option value="additional">Additional property</option>
											<option value="nonresident">Non-resident</option>
											<option value="both">Both</option>
										</select>
									</label>
									<label>
										<input
											type="checkbox"
											checked={s.complexTax || false}
											onChange={(e) => update({ complexTax: e.target.checked })}
										/>{" "}
										Lease rent, linked transaction, shared ownership or other
										complex case
									</label>
								</div>
								<p>{tax.status}</p>
								{tax.value !== null ? (
									<p>
										Estimated tax before return rounding: {money(tax.value)}.
									</p>
								) : (
									tax.status.startsWith("Eligibility") && (
										<p>
											Conditional examples before rounding: first-time buyer{" "}
											{money(sdlt(s.price, true))}; standard{" "}
											{money(sdlt(s.price, false))}. These exclude surcharges.
										</p>
									)
								)}
								<p>
									Simple England residential rates from 1 April 2025. The land
									transaction return asks for whole pounds rounded down. Verify
									eligibility and the return with HMRC or your adviser. Scenario
									rule: {s.ruleVersion || policyRules.sdlt.id}; available rule
									checked {policyRules.sdlt.checkedAt}.
								</p>
								<a href={links[1][1]} target="_blank" rel="noreferrer">
									HMRC rates ↗
								</a>
							</section>
							<section className="hbp-panel">
								<h3>Cash milestones</h3>
								<div className="hbp-grid">
									{num("Reservation fee (£)", "fee", true, ".01")}
									{num("Exchange deposit (%)", "exchangePct", false, ".1")}
									<label>
										Reservation credit
										<select
											value={s.credit}
											onChange={(e) =>
												update({ credit: e.target.value as Scenario["credit"] })
											}
										>
											<option value="unknown">Unknown</option>
											<option value="exchange">Exchange</option>
											<option value="completion">Completion</option>
											<option value="none">Not credited</option>
										</select>
									</label>
								</div>
								<p>
									Contract deposit: {money(flow.exchange)}.{" "}
									{flow.exchangeDue === null || flow.completionDue === null
										? "Check the reservation credit and exchange funding before calculating milestone payments."
										: `After reservation: ${money(flow.exchangeDue)} at exchange, ${money(flow.completionDue)} remaining deposit at completion.`}
								</p>
								{flow.shortfall > 0 && (
									<p role="alert">
										Exchange deposit exceeds total planned deposit by{" "}
										{money(flow.shortfall)}. Agree different terms or revise
										funding.
									</p>
								)}
								<p>
									Excludes tax, professional fees, moving costs and emergency
									reserve. Confirm timing and availability of funds with your
									conveyancer.
								</p>
							</section>
							<section className="hbp-panel" id="money-lisa">
								<h3>Lifetime ISA readiness</h3>
								<label className="hbp-check">
									<input
										type="checkbox"
										checked={s.usingLisa || false}
										onChange={(e) => update({ usingLisa: e.target.checked })}
									/>{" "}
									Include LISA withdrawal in the purchase journey
								</label>
								<div className="hbp-grid">
									{date("First payment date", "lisaFirst")}
									{date("Planned withdrawal date", "lisaWithdrawal")}
									<label>
										Gross balance (£)
										<input
											type="number"
											min="0"
											step="0.01"
											value={firstBalanceKnown ? s.lisaBalance / 100 : ""}
											onChange={(e) => {
												if (e.target.value === "") {
													update({ lisaBalanceKnown: false });
													return;
												}
												const amount = Math.round(Number(e.target.value) * 100);
												if (Number.isSafeInteger(amount) && amount >= 0)
													update({
														lisaBalance: amount,
														lisaBalanceKnown: true,
													});
											}}
										/>
									</label>
									<label>
										Gross withdrawal amount (£; blank = full balance)
										<input
											type="number"
											min="0"
											step="0.01"
											value={
												s.lisaWithdrawalAmount == null
													? ""
													: s.lisaWithdrawalAmount / 100
											}
											onChange={(e) => {
												const amount =
													e.target.value === ""
														? null
														: Math.round(Number(e.target.value) * 100);
												if (
													amount === null ||
													(Number.isSafeInteger(amount) && amount >= 0)
												)
													update({ lisaWithdrawalAmount: amount });
											}}
										/>
									</label>
									<label>
										Date conveyancer received buyer 1 funds
										<input
											type="date"
											value={s.lisaReceived || ""}
											onChange={(e) => update({ lisaReceived: e.target.value })}
										/>
									</label>
									<label>
										Contributions this tax year (£)
										<input
											type="number"
											min="0"
											step="0.01"
											value={
												s.lisaContributions == null
													? ""
													: s.lisaContributions / 100
											}
											onChange={(e) => {
												const amount =
													e.target.value === ""
														? null
														: Math.round(Number(e.target.value) * 100);
												if (
													amount === null ||
													(Number.isSafeInteger(amount) && amount >= 0)
												)
													update({ lisaContributions: amount });
											}}
										/>
									</label>
									<label>
										LISA type
										<select
											value={s.lisaType || "unknown"}
											onChange={(e) =>
												update({
													lisaType: e.target.value as Scenario["lisaType"],
												})
											}
										>
											<option value="unknown">Unknown</option>
											<option value="cash">Cash</option>
											<option value="stocks-shares">Stocks and shares</option>
										</select>
									</label>
									<label>
										All other purchase conditions confirmed?
										<select
											value={s.lisaEligible}
											onChange={(e) => update({ lisaEligible: e.target.value })}
										>
											<option value="unknown">Unknown</option>
											<option value="yes">Yes</option>
											<option value="no">No</option>
										</select>
									</label>
								</div>
								{(() => {
									const result = lisa(
										s.lisaFirst,
										s.lisaWithdrawal,
										s.price,
										purchaseLoan === 0
											? false
											: s.lisaEligible === "unknown"
												? null
												: s.lisaEligible === "yes",
										firstWithdrawal,
										s.lisaRuleVersion || policyRules.lisa.id,
									);
									return (
										<p>
											{firstWithdrawal > s.lisaBalance
												? "Withdrawal exceeds recorded balance; excluded from funds"
												: !firstBalanceKnown
													? "Enter the gross balance to calculate a net amount"
													: result.status}
											{firstBalanceKnown &&
											firstWithdrawal <= s.lisaBalance &&
											result.net !== null
												? `: illustrative net ${money(result.net)}`
												: ""}
											. Check each buyer separately with their provider and
											conveyancer.
										</p>
									);
								})()}
								<details>
									<summary>Buyer 2 LISA</summary>
									<div className="hbp-grid">
										<label>
											Buyer 2 first payment date
											<input
												type="date"
												value={secondLisa.first}
												onChange={(e) =>
													update({
														secondLisa: {
															...secondLisa,
															first: e.target.value,
														},
													})
												}
											/>
										</label>
										<label>
											Buyer 2 planned withdrawal date
											<input
												type="date"
												value={secondLisa.withdrawal}
												onChange={(e) =>
													update({
														secondLisa: {
															...secondLisa,
															withdrawal: e.target.value,
														},
													})
												}
											/>
										</label>
										<label>
											Buyer 2 gross LISA balance (£)
											<input
												type="number"
												min="0"
												step="0.01"
												value={
													secondBalanceKnown ? secondLisa.balance / 100 : ""
												}
												onChange={(e) => {
													if (e.target.value === "") {
														update({
															secondLisa: {
																...secondLisa,
																balanceKnown: false,
															},
														});
														return;
													}
													const amount = Math.round(
														Number(e.target.value) * 100,
													);
													if (Number.isSafeInteger(amount) && amount >= 0)
														update({
															secondLisa: {
																...secondLisa,
																balance: amount,
																balanceKnown: true,
															},
														});
												}}
											/>
										</label>
										<label>
											Buyer 2 gross withdrawal (£; blank = full balance)
											<input
												type="number"
												min="0"
												step="0.01"
												value={
													secondLisa.withdrawalAmount == null
														? ""
														: secondLisa.withdrawalAmount / 100
												}
												onChange={(e) => {
													const amount =
														e.target.value === ""
															? null
															: Math.round(Number(e.target.value) * 100);
													if (
														amount === null ||
														(Number.isSafeInteger(amount) && amount >= 0)
													)
														update({
															secondLisa: {
																...secondLisa,
																withdrawalAmount: amount,
															},
														});
												}}
											/>
										</label>
										<label>
											Date conveyancer received buyer 2 funds
											<input
												type="date"
												value={secondLisa.received || ""}
												onChange={(e) =>
													update({
														secondLisa: {
															...secondLisa,
															received: e.target.value,
														},
													})
												}
											/>
										</label>
										<label>
											Buyer 2 contributions this tax year (£)
											<input
												type="number"
												min="0"
												step="0.01"
												value={
													secondLisa.contributions == null
														? ""
														: secondLisa.contributions / 100
												}
												onChange={(e) => {
													const amount =
														e.target.value === ""
															? null
															: Math.round(Number(e.target.value) * 100);
													if (
														amount === null ||
														(Number.isSafeInteger(amount) && amount >= 0)
													)
														update({
															secondLisa: {
																...secondLisa,
																contributions: amount,
															},
														});
												}}
											/>
										</label>
										<label>
											Buyer 2 LISA type
											<select
												value={secondLisa.type || "unknown"}
												onChange={(e) =>
													update({
														secondLisa: {
															...secondLisa,
															type: e.target.value as NonNullable<
																Scenario["secondLisa"]
															>["type"],
														},
													})
												}
											>
												<option value="unknown">Unknown</option>
												<option value="cash">Cash</option>
												<option value="stocks-shares">Stocks and shares</option>
											</select>
										</label>
										<label>
											Buyer 2 other purchase conditions confirmed?
											<select
												value={secondLisa.eligible}
												onChange={(e) =>
													update({
														secondLisa: {
															...secondLisa,
															eligible: e.target.value,
														},
													})
												}
											>
												<option value="unknown">Unknown</option>
												<option value="yes">Yes</option>
												<option value="no">No</option>
											</select>
										</label>
									</div>
									{(() => {
										const result = lisa(
											secondLisa.first,
											secondLisa.withdrawal,
											s.price,
											purchaseLoan === 0
												? false
												: secondLisa.eligible === "unknown"
													? null
													: secondLisa.eligible === "yes",
											secondWithdrawal,
											s.lisaRuleVersion || policyRules.lisa.id,
										);
										return (
											<p>
												{secondWithdrawal > secondLisa.balance
													? "Withdrawal exceeds recorded balance; excluded from funds"
													: !secondBalanceKnown
														? "Enter the gross balance to calculate a net amount"
														: result.status}
												{secondBalanceKnown &&
												secondWithdrawal <= secondLisa.balance &&
												result.net !== null
													? `: illustrative net ${money(result.net)}`
													: ""}
												.
											</p>
										);
									})()}
								</details>
								{purchaseLoan === 0 && (
									<p>
										A qualifying first-home LISA withdrawal normally requires a
										mortgage; this cash scenario excludes LISA funds.
									</p>
								)}
								<p>
									The annual LISA contribution limit is £4,000 per person across
									their LISAs; a 25% government bonus applies to eligible
									contributions.{" "}
									{s.lisaContributions != null
										? `Buyer 1 recorded contribution remaining: ${money(Math.max(0, 400000 - s.lisaContributions))}.`
										: ""}{" "}
									{secondLisa.contributions != null
										? `Buyer 2 recorded contribution remaining: ${money(Math.max(0, 400000 - secondLisa.contributions))}.`
										: ""}{" "}
									{(s.lisaContributions || 0) > 400000 ||
									(secondLisa.contributions || 0) > 400000
										? "A recorded amount exceeds the annual limit; check with the provider."
										: ""}{" "}
									Stocks and shares values can fall.
								</p>
								<p>
									The 12-month clock begins with the first payment. A qualifying
									withdrawal is paid to the conveyancer, who normally has 90
									days from receipt to complete; a 60-day extension and then a
									further 30-day extension can be requested through the
									provider. Extensions are not automatic. The provider normally
									has up to 30 days after receiving the declaration to send
									funds. Rules for future withdrawals may change.
								</p>
								{[
									["Buyer 1", s.lisaReceived],
									["Buyer 2", secondLisa.received],
								].map(([buyer, date]) =>
									date && addDays(date, 90) ? (
										<p key={buyer}>
											{buyer}: illustrative 90-day date from conveyancer receipt
											is {formatDate(addDays(date, 90))}. Confirm the actual
											window and any extension with your conveyancer and
											provider.
										</p>
									) : null,
								)}
								<a href={links[2][1]} target="_blank" rel="noreferrer">
									HMRC LISA rules ↗
								</a>
							</section>
							<Ledger
								value={s.ledger}
								onChange={(ledger) => update({ ledger })}
								price={s.price}
								deposit={s.deposit}
								reservationFee={s.fee}
								credit={s.credit}
								exchangePct={s.exchangePct}
								tax={tax.value}
								productFee={s.mortgageFee || 0}
								feeFinanced={s.feeFinanced || false}
								lisaNets={lisaNets}
								lisaDates={{
									"buyer-1": s.lisaReceived || "",
									"buyer-2": secondLisa.received || "",
								}}
								actualExchange={s.actualExchange}
								actualCompletion={s.actualCompletion}
								effectiveDate={s.taxDate || ""}
							/>
							{s.extraFinance &&
								["cash", "lisaNet", "fees", "tax", "reserve"].some((k) =>
									Boolean(
										(s.extraFinance as unknown as Record<string, string>)[k],
									),
								) && (
									<details>
										<summary>Previous funding summary inputs</summary>
										<p>
											These earlier manual values are retained for reference.
											Migrated funding is unconfirmed until reviewed; the old
											tax provision is not automatically counted in the new
											ledger.
										</p>
										<p>
											Cash £{s.extraFinance.cash || "unknown"}; LISA £
											{s.extraFinance.lisaNet || "unknown"}; other fees £
											{s.extraFinance.fees || "unknown"}; tax £
											{s.extraFinance.tax || "unknown"}; reserve £
											{s.extraFinance.reserve || "unknown"}.
										</p>
									</details>
								)}
							<MoneyExtras
								value={s.extraFinance || defaultFinance}
								onChange={(extraFinance) => update({ extraFinance })}
								principal={purchaseLoan}
								term={s.term}
								interestOnly={s.interestOnly}
							/>
							<EquityLoanPanel
								value={s.equityLoan}
								onChange={(equityLoan) => update({ equityLoan })}
								price={s.price}
								deposit={s.deposit}
								loan={loan}
								rate={s.rate}
								term={s.term}
								interestOnly={s.interestOnly}
							/>
							<OverpaymentPanel
								value={s.overpayment}
								onChange={(overpayment) => update({ overpayment })}
								loan={loan}
								rate={s.rate}
								term={s.term}
								interestOnly={s.interestOnly}
							/>
							<EquityPanel
								value={s.equity}
								onChange={(equity) => update({ equity })}
								price={s.price}
								loan={loan}
								rate={s.rate}
								term={s.term}
								interestOnly={s.interestOnly}
							/>
							<OwnershipPanel
								value={s.ownership}
								onChange={(ownership) => update({ ownership })}
								price={s.price}
								deposit={s.deposit}
								loan={loan}
								rate={s.rate}
								term={s.term}
								interestOnly={s.interestOnly}
								financedProductFee={s.feeFinanced ? s.mortgageFee || 0 : 0}
								totalCash={ledgerResult.totalCash}
								hasOtherFinancedCosts={Boolean(
									s.ledger?.costs.some(
										(c) => c.financing === "loan" && c.amount !== 0,
									),
								)}
								budget={s.budget}
								equity={s.equity}
							/>
							<NewBuildPremiumPanel
								price={s.price}
								value={s.newBuildPremium}
								onChange={(newBuildPremium) => update({ newBuildPremium })}
							/>
							<HeatingPanel
								value={s.heating}
								onChange={(heating) => update({ heating })}
							/>
							<WwhrPanel value={s.wwhr} onChange={(wwhr) => update({ wwhr })} />
							<EnergyPanel
								value={s.energyOptions}
								onChange={(energyOptions) => update({ energyOptions })}
								years={(s.equity || defaultEquity).years}
								inflation={(s.ownership || defaultOwnership).inflationPct}
								discount={(s.ownership || defaultOwnership).discountPct}
							/>
							<BudgetPanel
								value={s.budget}
								onChange={(budget) => update({ budget })}
								legacyIncome={s.income}
								legacyExpenses={s.expenses}
								legacyHousing={s.housing}
								loan={loan}
								rate={s.rate}
								term={s.term}
								interestOnly={s.interestOnly}
							/>
						</>
					)}
					{page === "homes" && (
						<>
							<h2>Homes</h2>
							<p>
								Record plot-specific evidence and open questions. Unknown
								details are not assumed to be absent.
							</p>
							<Button
								onClick={() =>
									setState({
										...state,
										homes: [
											...state.homes,
											{
												id: uid(),
												name: "New property",
												price: 0,
												status: "shortlisted",
												tenure: "Unknown",
												notes: "",
												evidence: "Unknown",
												viewing: "",
											},
										],
									})
								}
							>
								Add property
							</Button>
							<HomeComparison homes={state.homes} />
							<div className="hbp-home-list">
								{state.homes.map((h) => {
									const change = (patch: Partial<Home>) =>
										setState({
											...state,
											homes: state.homes.map((x) =>
												x.id === h.id ? { ...x, ...patch } : x,
											),
										});
									return (
										<section className="hbp-panel" key={h.id}>
											<label>
												Property / plot{" "}
												<input
													value={h.name}
													onChange={(e) => change({ name: e.target.value })}
												/>
											</label>
											<div className="hbp-grid">
												<label>
													Asking price (£)
													<input
														type="number"
														min="0"
														value={h.price / 100}
														onChange={(e) => {
															const price = Math.round(
																Number(e.target.value) * 100,
															);
															if (Number.isSafeInteger(price) && price >= 0)
																change({ price });
														}}
													/>
												</label>
												<label>
													Agreed price (£; blank = unknown)
													<input
														type="number"
														min="0"
														step="0.01"
														value={
															h.agreedPrice == null ? "" : h.agreedPrice / 100
														}
														onChange={(e) => {
															const price =
																e.target.value === ""
																	? null
																	: Math.round(Number(e.target.value) * 100);
															if (
																price === null ||
																(Number.isSafeInteger(price) && price >= 0)
															)
																change({ agreedPrice: price });
														}}
													/>
												</label>
												<label>
													Property status
													<select
														value={h.status || "unknown"}
														onChange={(e) =>
															change({
																status: e.target.value as Home["status"],
															})
														}
													>
														<option value="unknown">Unknown</option>
														<option value="shortlisted">Shortlisted</option>
														<option value="viewed">Viewed</option>
														<option value="offer">Offer made / accepted</option>
														<option value="rejected">Not pursuing</option>
													</select>
												</label>
												<label>
													Tenure
													<input
														value={h.tenure}
														onChange={(e) => change({ tenure: e.target.value })}
													/>
												</label>
												<label>
													Viewing date
													<input
														type="date"
														value={h.viewing}
														onChange={(e) =>
															change({ viewing: e.target.value })
														}
													/>
												</label>
												<label>
													Evidence
													<select
														value={h.evidence}
														onChange={(e) =>
															change({ evidence: e.target.value })
														}
													>
														{[
															"Unknown",
															"Advertised",
															"Verbal",
															"Written plot-specific",
															"Solicitor-confirmed",
														].map((x) => (
															<option key={x}>{x}</option>
														))}
													</select>
												</label>
											</div>
											{h.tenure.toLowerCase().includes("leasehold") && (
												<p>
													Leasehold requires additional review: remaining lease
													term, service charges, ground rent, restrictions and
													specialist tax treatment. Ask your conveyancer.
												</p>
											)}
											<HomeDetails
												value={h.details || {}}
												evidence={h.evidenceByField}
												onChange={(details) => change({ details })}
												onEvidence={(evidenceByField) =>
													change({ evidenceByField })
												}
											/>
											<ViewingChecklist
												value={h.viewingAnswers}
												onChange={(viewingAnswers) =>
													change({ viewingAnswers })
												}
												onFollowUp={(title) =>
													update({
														customTasks: [
															...(s.customTasks || []),
															{
																id: `custom-${uid()}`,
																title: `${h.name}: ${title}`,
																lane: "Buyer",
																stage: "Research",
																day: null,
																after: [],
															},
														],
													})
												}
											/>
											<label>
												Notes and viewing questions
												<textarea
													value={h.notes}
													onChange={(e) => change({ notes: e.target.value })}
												/>
											</label>
											<p>
												Ask about parking title, boundaries, flood risk,
												insulation, equipment, broadband, management charges,
												incentives, reservation terms and inspection rights.
											</p>
											<div className="hbp-actions">
												<Button
													onClick={() => {
														const chosenPrice = h.agreedPrice ?? h.price;
														if (
															chosenPrice >= s.deposit &&
															chosenPrice > 0 &&
															confirm(
																"Copy this property price into the current scenario? Later property edits will not change it.",
															)
														)
															update({
																price: chosenPrice,
																valuation: chosenPrice,
																propertySnapshot: {
																	id: h.id,
																	name: h.name,
																	price: chosenPrice,
																	tenure: h.tenure,
																	details: structuredClone(h.details || {}),
																	evidenceByField: structuredClone(
																		h.evidenceByField || {},
																	),
																},
															});
													}}
												>
													Use price in scenario
												</Button>
												<Button
													onClick={() => {
														if (confirm("Delete this property?"))
															setState({
																...state,
																homes: state.homes.filter((x) => x.id !== h.id),
															});
													}}
												>
													Delete
												</Button>
											</div>
										</section>
									);
								})}
							</div>
						</>
					)}
					{page === "tasks" && (
						<>
							<h2>Tasks and readiness</h2>
							<div className="hbp-actions">
								<Button
									onClick={() => {
										const title = prompt("Custom task title:");
										if (title?.trim())
											update({
												customTasks: [
													...(s.customTasks || []),
													{
														id: `custom-${uid()}`,
														title: title.trim(),
														lane: "Buyer",
														stage: "Research",
														day: null,
														after: [],
													},
												],
											});
									}}
								>
									Add custom task
								</Button>
								{deletedTask && (
									<Button
										onClick={() => {
											update({
												customTasks: [...(s.customTasks || []), deletedTask],
											});
											setDeletedTask(null);
										}}
									>
										Undo task deletion
									</Button>
								)}
							</div>
							<div className="hbp-grid">
								<label>
									Owner
									<select
										value={ownerFilter}
										onChange={(e) => setOwnerFilter(e.target.value)}
									>
										<option value="all">All owners</option>
										{[
											"Buyer",
											"Seller",
											"Lender",
											"Legal",
											"Survey",
											"Funds",
										].map((x) => (
											<option key={x}>{x}</option>
										))}
									</select>
								</label>
								<label>
									Stage
									<select
										value={stageFilter}
										onChange={(e) => setStageFilter(e.target.value)}
									>
										<option value="all">All stages</option>
										{[
											"Research",
											"Agree",
											"Due diligence",
											"Exchange",
											"Pre-completion",
											"Completion",
											"Aftercare",
										].map((x) => (
											<option key={x}>{x}</option>
										))}
									</select>
								</label>
								<label>
									Filter status
									<select
										value={statusFilter}
										onChange={(e) => setStatusFilter(e.target.value)}
									>
										<option value="all">All statuses</option>
										{[
											"not-started",
											"in-progress",
											"waiting",
											"blocked",
											"done",
											"not-applicable",
											"cancelled",
										].map((x) => (
											<option key={x}>{x}</option>
										))}
									</select>
								</label>
							</div>
							<label>
								Search tasks{" "}
								<input
									value={search}
									onChange={(e) => setSearch(e.target.value)}
								/>
							</label>
							<div className="hbp-task-list">
								{applicable
									.filter(
										(t) =>
											`${t.title} ${t.stage} ${t.lane}`
												.toLowerCase()
												.includes(search.toLowerCase()) &&
											(ownerFilter === "all" || t.lane === ownerFilter) &&
											(stageFilter === "all" || t.stage === stageFilter) &&
											(statusFilter === "all" ||
												(s.status[t.id] || "not-started") === statusFilter),
									)
									.map((t) => (
										<div key={t.id}>
											<span>
												<strong>{t.title}</strong>
												<small>
													{t.stage} · {t.lane}
												</small>
											</span>
											<select
												aria-label={`Status for ${t.title}`}
												value={s.status[t.id] || "not-started"}
												onChange={(e) => setStatus(t, e.target.value)}
											>
												{[
													"not-started",
													"in-progress",
													"waiting",
													"blocked",
													"done",
													"not-applicable",
													"cancelled",
												].map((x) => (
													<option key={x}>{x}</option>
												))}
											</select>
											{t.id.startsWith("custom-") && (
												<Button
													onClick={() => {
														const remaining = (s.customTasks || []).filter(
															(x) => x.id !== t.id,
														);
														if (!validGraph([...workflow, ...remaining])) {
															alert(
																"Remove this task from other tasks’ prerequisites before deleting it.",
															);
															return;
														}
														setDeletedTask(t);
														update({ customTasks: remaining });
													}}
												>
													Delete task
												</Button>
											)}
										</div>
									))}
							</div>
							<section className="hbp-panel">
								<h3>Document readiness</h3>
								<label>
									Buyer
									<select
										value={buyer}
										onChange={(e) => setBuyer(e.target.value)}
									>
										<option>Buyer 1</option>
										<option>Buyer 2</option>
									</select>
								</label>
								<Readiness
									value={s.readiness}
									legacy={state.documents}
									buyer={buyer}
									onChange={(readiness) => update({ readiness })}
								/>
							</section>
							<Aftercare
								value={s.records}
								onChange={(records) => update({ records })}
							/>
							{(state.contacts || state.snags) && (
								<section className="hbp-panel">
									<h3>Previous notes</h3>
									<p>
										These notes are retained from the earlier planner version.
										Copy any details you want into the structured records above.
									</p>
									<label>
										Previous contact notes
										<textarea
											value={state.contacts}
											onChange={(e) =>
												setState({ ...state, contacts: e.target.value })
											}
										/>
									</label>
									<label>
										Previous aftercare notes
										<textarea
											value={state.snags}
											onChange={(e) =>
												setState({ ...state, snags: e.target.value })
											}
										/>
									</label>
								</section>
							)}
						</>
					)}
					{page === "learn" && (
						<>
							<h2>Learn</h2>
							<p>
								Plain-language starting points. Ask your conveyancer or adviser
								how the rules apply to your circumstances.
							</p>
							<label>
								Search glossary{" "}
								<input
									value={search}
									onChange={(e) => setSearch(e.target.value)}
								/>
							</label>
							<Reference search={search} />
						</>
					)}
					{page === "settings" && (
						<>
							<h2>Data and privacy</h2>
							<section className="hbp-panel">
								<p>
									Your data stays in this browser’s local storage. It is not
									encrypted or synchronised; anyone using this browser profile
									may be able to read it. Clearing browser data removes it. No
									documents are uploaded and the app makes no application on
									your behalf.
								</p>
								<Button
									onClick={() =>
										saveFile(
											"house-buying-backup.json",
											JSON.stringify(
												{
													...state,
													exportedAt: new Date().toISOString(),
													ruleVersion: policyRules.sdlt.id,
												},
												null,
												2,
											),
											"application/json",
										)
									}
								>
									Export JSON backup
								</Button>
								{storageBlocked && (
									<Button
										onClick={() => {
											try {
												const raw = localStorage.getItem(key);
												if (raw !== null)
													saveFile(
														"house-buying-recovery.json",
														raw,
														"application/json",
													);
											} catch {
												setMessage("Browser storage is unavailable.");
											}
										}}
									>
										Export unreadable saved data
									</Button>
								)}
								<h3>Policy versions</h3>
								<p>
									SDLT: {s.ruleVersion || policyRules.sdlt.id}; LISA:{" "}
									{s.lisaRuleVersion || policyRules.lisa.id}. Source information
									was checked 11 December 2026; future rules may change.
								</p>
								{((s.ruleVersion && s.ruleVersion !== policyRules.sdlt.id) ||
									(s.lisaRuleVersion &&
										s.lisaRuleVersion !== policyRules.lisa.id)) && (
									<Button
										onClick={() => {
											if (
												confirm(
													"Recalculate this scenario using the available policy versions?",
												)
											)
												update({
													ruleVersion: policyRules.sdlt.id,
													lisaRuleVersion: policyRules.lisa.id,
												});
										}}
									>
										Recalculate using available rules
									</Button>
								)}
								<h3>Restore backup</h3>
								<p>
									Choose a JSON backup to validate and preview before replacing
									current data.
								</p>
								<input
									type="file"
									accept="application/json,.json"
									onChange={(e) => {
										const file = e.target.files?.[0];
										if (file)
											file
												.text()
												.then(setImportText)
												.catch(() => setMessage("Could not read file."));
									}}
								/>
								{importText && (
									<ImportPreview
										text={importText}
										canMerge={!storageBlocked}
										onImport={(value, mode) => {
											setState((current) =>
												mode === "merge"
													? mergePlans(current, migratePlan(value))
													: migratePlan(value),
											);
											setStorageBlocked(false);
											setImportText("");
											setMessage(
												mode === "merge"
													? "Backup merged."
													: "Backup restored.",
											);
										}}
									/>
								)}
								{message && <p role="status">{message}</p>}
								<h3>Calendar export</h3>
								<p>
									Export only the recorded contractual and actual dates as
									generic all-day events; no names or notes are included.
									Importing them into a calendar may make that calendar service
									handle the dates. No automatic notifications are created by
									this app.
								</p>
								<Button
									disabled={!calendarEvents.length}
									onClick={() =>
										saveFile(
											"house-buying-dates.ics",
											calendarFile(calendarEvents, new Date()),
											"text/calendar;charset=utf-8",
										)
									}
								>
									Export recorded dates (.ics)
								</Button>
								<h3>Reset</h3>
								<Button
									onClick={() => {
										if (
											confirm(
												"Replace all planner data with the fictional example? Export a backup first.",
											)
										) {
											setState(structuredClone(initial));
											setStorageBlocked(false);
											setMessage("Planner reset.");
										}
									}}
								>
									Reset planner
								</Button>
							</section>
						</>
					)}
				</main>
			</div>
			<nav className="hbp-mobile-tabs" aria-label="Mobile planner sections">
				{[
					["journey", "Journey"],
					["money", "Money"],
					["homes", "Homes"],
					["tasks", "Tasks"],
					["settings", "More"],
				].map(([route, label]) => (
					<a
						key={route}
						href={`#${route}`}
						aria-current={page === route ? "page" : undefined}
					>
						{label}
					</a>
				))}
			</nav>
			<footer>
				<OfflineStatus />
				England only · Versioned rules: SDLT 2025-04; LISA 2026-10 · No
				automatic updates or background reminders
			</footer>
		</div>
	);
}
function ImportPreview({
	text,
	onImport,
	canMerge,
}: {
	text: string;
	canMerge: boolean;
	onImport: (s: State, mode: "merge" | "replace") => void;
}) {
	let value: unknown;
	try {
		value = JSON.parse(text);
	} catch {
		return <p role="alert">Invalid JSON. Current data has not changed.</p>;
	}
	if (!valid(value))
		return (
			<p role="alert">
				Unsupported or invalid backup. Current data has not changed.
			</p>
		);
	return (
		<div>
			<p>
				Backup contains {value.scenarios.length} scenarios and{" "}
				{value.homes.length} properties. Merge keeps both copies and assigns new
				IDs to conflicts.
			</p>
			<div className="hbp-actions">
				<Button
					disabled={!canMerge}
					onClick={() => onImport(value as State, "merge")}
				>
					Merge backup
				</Button>
				<Button
					onClick={() => {
						if (confirm("Replace current planner data with this backup?"))
							onImport(value as State, "replace");
					}}
				>
					Replace with backup
				</Button>
			</div>
		</div>
	);
}
