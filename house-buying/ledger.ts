import { addDays } from "./domain";

export type Stage =
	| "reservation"
	| "exchange"
	| "completion"
	| "after-completion";
export type FundingKind = "cash" | "lisa" | "gift" | "other";
export interface FundingSource {
	id: string;
	name: string;
	kind: FundingKind;
	amount: number | null;
	availableDate: string;
	confirmed: boolean;
	/** LISA amounts are derived from the linked buyer's current scenario assumptions. */
	buyerId?: string;
}
export interface PurchaseCost {
	id: string;
	name: string;
	amount: number | null;
	stage: Stage;
	dueDate: string;
	status: "estimated" | "confirmed" | "paid";
	financing: "cash" | "loan";
}
export interface LedgerInputs {
	funds: FundingSource[];
	costs: PurchaseCost[];
	reserve: number | null;
	reservationDate: string;
	exchangeDate: string;
	completionDate: string;
	costsComplete?: boolean;
	productFeeDate?: string;
	productFeePaid?: boolean;
	paymentStatus?: {
		reservation: "estimated" | "confirmed" | "paid";
		exchange: "estimated" | "confirmed" | "paid";
		completion: "estimated" | "confirmed" | "paid";
		tax: "estimated" | "confirmed" | "paid";
	};
}
export interface LedgerRow {
	id: string;
	label: string;
	stage: Stage;
	date: string;
	amount: number | null;
	kind: "purchase" | "cost" | "tax";
	status: "estimated" | "confirmed" | "paid";
	note?: string;
}
export interface MilestoneFunding {
	stage: Stage;
	date: string;
	cumulativeDue: number | null;
	confirmedAvailable: number | null;
	gap: number | null;
}
export interface LedgerResult {
	rows: LedgerRow[];
	milestones: MilestoneFunding[];
	exchangeShortfall: number;
	purchasePayments: number | null;
	totalCash: number | null;
	warnings: string[];
}
const stages: Stage[] = [
	"reservation",
	"exchange",
	"completion",
	"after-completion",
];
const isMoney = (x: unknown): x is number =>
	Number.isSafeInteger(x) && (x as number) >= 0;
const dateValid = (x: string) => x === "" || addDays(x, 0) !== null;
const isRecord = (x: unknown): x is Record<string, unknown> =>
	typeof x === "object" && x !== null && !Array.isArray(x);

/** Validate user-supplied backups before any calculation or replacement. */
export function validLedger(value: unknown): value is LedgerInputs {
	if (
		!isRecord(value) ||
		!Array.isArray(value.funds) ||
		!Array.isArray(value.costs) ||
		!(value.reserve === null || isMoney(value.reserve))
	)
		return false;
	if (
		!["reservationDate", "exchangeDate", "completionDate"].every(
			(k) => typeof value[k] === "string" && dateValid(value[k] as string),
		)
	)
		return false;
	if (
		value.costsComplete !== undefined &&
		typeof value.costsComplete !== "boolean"
	)
		return false;
	if (
		value.productFeePaid !== undefined &&
		typeof value.productFeePaid !== "boolean"
	)
		return false;
	if (
		value.productFeeDate !== undefined &&
		(typeof value.productFeeDate !== "string" ||
			!dateValid(value.productFeeDate))
	)
		return false;
	if (
		value.paymentStatus !== undefined &&
		(!isRecord(value.paymentStatus) ||
			!["reservation", "exchange", "completion", "tax"].every((k) =>
				["estimated", "confirmed", "paid"].includes(
					(value.paymentStatus as Record<string, unknown>)[k] as string,
				),
			))
	)
		return false;
	const ids = new Set<string>();
	const unique = (id: unknown) =>
		typeof id === "string" && id.length > 0 && !ids.has(id) && !!ids.add(id);
	const lisaBuyers = new Set<string>();
	const uniqueLisa = (item: Record<string, unknown>) => {
		if (item.kind !== "lisa") return true;
		const buyer =
			typeof item.buyerId === "string" && item.buyerId
				? item.buyerId
				: "buyer-1";
		if (lisaBuyers.has(buyer)) return false;
		lisaBuyers.add(buyer);
		return true;
	};
	return (
		value.funds.every(
			(item) =>
				isRecord(item) &&
				unique(item.id) &&
				typeof item.name === "string" &&
				["cash", "lisa", "gift", "other"].includes(item.kind as string) &&
				(item.amount === null || isMoney(item.amount)) &&
				typeof item.availableDate === "string" &&
				dateValid(item.availableDate) &&
				typeof item.confirmed === "boolean" &&
				(item.buyerId === undefined || typeof item.buyerId === "string") &&
				uniqueLisa(item),
		) &&
		value.costs.every(
			(item) =>
				isRecord(item) &&
				unique(item.id) &&
				typeof item.name === "string" &&
				(item.amount === null || isMoney(item.amount)) &&
				stages.includes(item.stage as Stage) &&
				typeof item.dueDate === "string" &&
				dateValid(item.dueDate) &&
				["estimated", "confirmed", "paid"].includes(item.status as string) &&
				["cash", "loan"].includes(item.financing as string),
		)
	);
}

export function makeLedger(): LedgerInputs {
	return {
		funds: [],
		costs: [],
		reserve: null,
		reservationDate: "",
		exchangeDate: "",
		completionDate: "",
		costsComplete: false,
		productFeeDate: "",
		productFeePaid: false,
	};
}

/**
 * All amounts are integer pence. Contract deposit rounds to the nearest penny.
 * Purchase payments only reconcile when reservation credit is known and the
 * exchange deposit can be funded from the agreed deposit. Cost rows are
 * additional to the purchase price; a financed fee does not consume cash.
 */
export function purchaseLedger(input: {
	price: number;
	deposit: number;
	reservationFee: number;
	productFee?: number;
	feeFinanced?: boolean;
	credit: "exchange" | "completion" | "none" | "unknown";
	exchangePct: number;
	ledger: LedgerInputs;
	tax: number | null;
	lisaNets: Record<string, number | null>;
	lisaDates?: Record<string, string>;
	actualExchange?: string;
	actualCompletion?: string;
	effectiveDate?: string;
}): LedgerResult {
	const {
		price,
		deposit,
		reservationFee,
		credit,
		exchangePct,
		ledger,
		tax,
		lisaNets,
		lisaDates = {},
		productFee = 0,
		feeFinanced = false,
		actualExchange,
		actualCompletion,
		effectiveDate,
	} = input;
	if (
		![price, deposit, reservationFee, productFee].every(isMoney) ||
		deposit > price ||
		!Number.isFinite(exchangePct) ||
		exchangePct < 0 ||
		exchangePct > 100 ||
		!validLedger(ledger)
	)
		throw new Error("Invalid ledger assumptions");
	const exchange = Math.round((price * exchangePct) / 100);
	const exchangeShortfall = Math.max(0, exchange - deposit);
	const unknownCredit = reservationFee > 0 && credit === "unknown";
	const invalidCredit =
		(credit === "exchange" && reservationFee > exchange) ||
		(credit === "completion" && reservationFee > price - exchange);
	const invalid = unknownCredit || invalidCredit || exchangeShortfall > 0;
	const warnings: string[] = [];
	if (unknownCredit)
		warnings.push(
			"Confirm how the reservation fee is credited before relying on the purchase ledger.",
		);
	if (invalidCredit)
		warnings.push(
			"The reservation credit exceeds the payment it is meant to offset; check the agreement.",
		);
	if (exchangeShortfall)
		warnings.push(
			"The exchange deposit exceeds the planned deposit. Revise funding or agree different terms.",
		);
	const dates: Record<Stage, string> = {
		reservation: ledger.reservationDate,
		exchange: actualExchange || ledger.exchangeDate,
		completion: actualCompletion || ledger.completionDate,
		"after-completion": effectiveDate ? addDays(effectiveDate, 14) || "" : "",
	};
	if (
		actualExchange &&
		ledger.exchangeDate &&
		actualExchange !== ledger.exchangeDate
	)
		warnings.push(
			"The recorded actual exchange date overrides the ledger target date.",
		);
	if (
		actualCompletion &&
		ledger.completionDate &&
		actualCompletion !== ledger.completionDate
	)
		warnings.push(
			"The recorded actual completion date overrides the ledger target date.",
		);
	if (productFee && feeFinanced)
		warnings.push(
			"The mortgage product fee is added to the loan balance and excluded from upfront cash.",
		);
	const exchangeDue = invalid
		? null
		: exchange - (credit === "exchange" ? reservationFee : 0);
	const completionDue = invalid
		? null
		: deposit - exchange - (credit === "completion" ? reservationFee : 0);
	// A completion credit may be larger than the buyer's remaining deposit, but
	// would then need treatment against mortgage advance: do not silently clip.
	if (completionDue !== null && completionDue < 0)
		warnings.push(
			"The completion credit exceeds the remaining buyer contribution; confirm treatment of the mortgage advance.",
		);
	const finalCompletion =
		completionDue !== null && completionDue >= 0 ? completionDue : null;
	const rows: LedgerRow[] = [
		{
			id: "reservation",
			label: "Reservation fee",
			stage: "reservation",
			date: dates.reservation,
			amount: reservationFee,
			kind: "purchase",
			status: ledger.paymentStatus?.reservation || "estimated",
			note:
				credit === "none"
					? "Additional fee, not credited to the price"
					: credit === "unknown" && reservationFee
						? "Credit unknown"
						: `Credit: ${credit}`,
		},
		{
			id: "exchange",
			label: "Exchange deposit after reservation credit",
			stage: "exchange",
			date: dates.exchange,
			amount: exchangeDue,
			kind: "purchase",
			status: ledger.paymentStatus?.exchange || "estimated",
		},
		{
			id: "completion",
			label: "Remaining buyer contribution",
			stage: "completion",
			date: dates.completion,
			amount: finalCompletion,
			kind: "purchase",
			status: ledger.paymentStatus?.completion || "estimated",
		},
		...(productFee && !feeFinanced
			? [
					{
						id: "mortgage-fee",
						label: "Mortgage product fee paid upfront",
						stage: "completion" as const,
						date: ledger.productFeeDate || "",
						amount: productFee,
						kind: "cost" as const,
						status: ledger.productFeePaid
							? ("paid" as const)
							: ("estimated" as const),
					},
				]
			: []),
		{
			id: "sdlt",
			label: "SDLT provision",
			stage: "after-completion",
			date: dates["after-completion"],
			amount: tax === null ? null : Math.floor(tax / 100) * 100,
			kind: "tax",
			status: ledger.paymentStatus?.tax || "estimated",
			note: "Usually due within 14 days of effective date; verify the actual effective date and amount.",
		},
		...ledger.costs
			.filter((c) => c.financing === "cash")
			.map((c) => ({
				id: c.id,
				label: c.name || "Unnamed cost",
				stage: c.stage,
				date:
					c.dueDate || (c.stage === "after-completion" ? "" : dates[c.stage]),
				amount: c.amount,
				kind: "cost" as const,
				status: c.status,
			})),
	];
	const purchasePayments =
		exchangeDue === null || finalCompletion === null
			? null
			: reservationFee + exchangeDue + finalCompletion + (price - deposit);
	const knownAmounts = rows.every((row) => row.amount !== null);
	const totalCash =
		ledger.costsComplete && knownAmounts
			? rows.reduce((sum, row) => sum + row.amount!, 0)
			: null;
	const milestones = stages.map((stage, index): MilestoneFunding => {
		const date = dates[stage];
		const unknownDates = rows.some(
			(row) =>
				row.status !== "paid" &&
				row.amount !== 0 &&
				!row.date &&
				stages.indexOf(row.stage) <= index,
		);
		const relevant = rows.filter(
			(row) => row.status !== "paid" && row.date && date && row.date <= date,
		);
		const cumulativeDue =
			date &&
			ledger.costsComplete &&
			!unknownDates &&
			relevant.every((row) => row.amount !== null)
				? relevant.reduce((sum, row) => sum + row.amount!, 0)
				: null;
		// A confirmed source with an unknown amount or date makes the availability
		// unknown. Unconfirmed sources are deliberately excluded.
		const confirmed = ledger.funds.filter((f) => f.confirmed);
		const availabilityDate = (f: FundingSource) =>
			f.kind === "lisa"
				? lisaDates[f.buyerId || "buyer-1"] || f.availableDate
				: f.availableDate;
		const validSources =
			confirmed.length > 0 &&
			confirmed.every(
				(f) =>
					availabilityDate(f) &&
					(f.kind === "lisa"
						? lisaNets[f.buyerId || "buyer-1"] != null
						: f.amount !== null),
			);
		const availableSources = confirmed.filter(
			(f) => date && availabilityDate(f) <= date,
		);
		const hasLisa = availableSources.some((f) => f.kind === "lisa");
		const purchaseRows = relevant.filter(
			(row) => row.kind === "purchase" && row.id !== "reservation",
		);
		const purchaseKnown =
			purchaseRows.every((row) => row.amount !== null) && !unknownDates;
		const purchaseDue = purchaseRows.reduce(
			(sum, row) => sum + (row.amount ?? 0),
			0,
		);
		const cash = availableSources
			.filter((f) => f.kind !== "lisa")
			.reduce((sum, f) => sum + (f.amount ?? 0), 0);
		const lisa = availableSources
			.filter((f) => f.kind === "lisa")
			.reduce((sum, f) => sum + (lisaNets[f.buyerId || "buyer-1"] ?? 0), 0);
		// LISA withdrawals may fund the price through the conveyancer, not fees,
		// tax or an already paid reservation. Reserve is retained from other cash.
		const confirmedAvailable =
			date &&
			ledger.reserve !== null &&
			validSources &&
			(!hasLisa || purchaseKnown)
				? cash - ledger.reserve + Math.min(lisa, purchaseDue)
				: null;
		return {
			stage,
			date,
			cumulativeDue,
			confirmedAvailable,
			gap:
				confirmedAvailable !== null && cumulativeDue !== null
					? confirmedAvailable - cumulativeDue
					: null,
		};
	});
	return {
		rows,
		milestones,
		exchangeShortfall,
		purchasePayments,
		totalCash,
		warnings,
	};
}
