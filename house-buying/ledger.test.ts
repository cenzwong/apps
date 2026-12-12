import { describe, expect, it } from "vitest";
import { makeLedger, purchaseLedger, validLedger } from "./ledger";
const base = () => ({
	price: 44999500,
	deposit: 5000000,
	reservationFee: 50000,
	credit: "exchange" as const,
	exchangePct: 10,
	ledger: { ...makeLedger(), costsComplete: true },
	tax: 0,
	lisaNets: {},
});
describe("purchase cash ledger", () => {
	it("reconciles a reservation credited at exchange", () => {
		const x = purchaseLedger(base());
		expect(x.rows[1].amount).toBe(4449950);
		expect(x.rows[2].amount).toBe(500050);
		expect(x.purchasePayments).toBe(44999500);
	});
	it("distinguishes completion credit, extra fee and unknown credit", () => {
		const b = base();
		expect(
			purchaseLedger({ ...b, credit: "completion" }).purchasePayments,
		).toBe(44999500);
		expect(purchaseLedger({ ...b, credit: "none" }).purchasePayments).toBe(
			45049500,
		);
		expect(
			purchaseLedger({ ...b, credit: "unknown" }).purchasePayments,
		).toBeNull();
		expect(
			purchaseLedger({ ...b, credit: "unknown", reservationFee: 0 })
				.purchasePayments,
		).toBe(44999500);
	});
	it("does not produce a plausible ledger when exchange exceeds deposit", () => {
		const x = purchaseLedger({ ...base(), exchangePct: 15 });
		expect(x.exchangeShortfall).toBe(1749925);
		expect(x.purchasePayments).toBeNull();
	});
	it("respects confirmed source dates and reserves without double counting LISA", () => {
		const b = base();
		b.ledger = {
			...b.ledger,
			reserve: 100000,
			reservationDate: "2027-01-01",
			exchangeDate: "2027-01-10",
			funds: [
				{
					id: "a",
					name: "Savings",
					kind: "cash",
					amount: 4000000,
					availableDate: "2027-01-01",
					confirmed: true,
				},
				{
					id: "l",
					name: "LISA",
					kind: "lisa",
					amount: null,
					availableDate: "2027-01-15",
					confirmed: true,
				},
			],
		};
		const x = purchaseLedger({ ...b, lisaNets: { "buyer-1": 1000000 } });
		expect(x.milestones[1].confirmedAvailable).toBe(3900000);
		expect(x.milestones[1].gap).toBe(3900000 - 4499950);
	});
	it("does not count financed fees as cash or invent unknown amounts", () => {
		const b = base();
		b.ledger.costs = [
			{
				id: "fee",
				name: "Product fee",
				amount: 100000,
				stage: "completion",
				dueDate: "",
				status: "estimated",
				financing: "loan",
			},
			{
				id: "legal",
				name: "Legal",
				amount: null,
				stage: "completion",
				dueDate: "",
				status: "estimated",
				financing: "cash",
			},
		];
		expect(purchaseLedger(b).totalCash).toBeNull();
		expect(purchaseLedger(b).rows.some((r) => r.id === "fee")).toBe(false);
	});
	it("includes upfront product fees once and excludes financed fees from cash", () => {
		const b = base();
		const upfront = purchaseLedger({ ...b, productFee: 100000 });
		const financed = purchaseLedger({
			...b,
			productFee: 100000,
			feeFinanced: true,
		});
		expect(upfront.rows.find((r) => r.id === "mortgage-fee")?.amount).toBe(
			100000,
		);
		expect(financed.rows.find((r) => r.id === "mortgage-fee")).toBeUndefined();
	});
	it("does not treat absent funding or an incomplete cost list as zero", () => {
		const b = base();
		b.ledger.reserve = 0;
		b.ledger.exchangeDate = "2027-01-10";
		expect(purchaseLedger(b).milestones[1].confirmedAvailable).toBeNull();
		b.ledger.costsComplete = false;
		expect(purchaseLedger(b).totalCash).toBeNull();
	});
	it("does not use LISA funds for fees or a reservation", () => {
		const b = base();
		b.ledger = {
			...b.ledger,
			reserve: 0,
			reservationDate: "2027-01-01",
			exchangeDate: "2027-01-10",
			funds: [
				{
					id: "l",
					name: "LISA",
					kind: "lisa",
					amount: null,
					availableDate: "2027-01-01",
					confirmed: true,
				},
			],
			costs: [
				{
					id: "legal",
					name: "Legal",
					amount: 100000,
					stage: "exchange",
					dueDate: "",
					status: "estimated",
					financing: "cash",
				},
			],
		};
		const x = purchaseLedger({ ...b, lisaNets: { "buyer-1": 5000000 } });
		expect(x.milestones[1].confirmedAvailable).toBe(4449950);
		expect(x.milestones[1].gap).toBe(-150000);
	});
	it("uses the actual LISA receipt date over a forecast availability date", () => {
		const b = base();
		b.ledger = {
			...b.ledger,
			reserve: 0,
			reservationDate: "2027-01-01",
			exchangeDate: "2027-01-10",
			funds: [
				{
					id: "l",
					name: "LISA",
					kind: "lisa",
					amount: null,
					availableDate: "2027-01-01",
					confirmed: true,
				},
			],
		};
		const x = purchaseLedger({
			...b,
			lisaNets: { "buyer-1": 5000000 },
			lisaDates: { "buyer-1": "2027-01-15" },
		});
		expect(x.milestones[1].confirmedAvailable).toBe(0);
	});
	it("does not deduct a paid reservation again from current available funds", () => {
		const b = base();
		b.ledger = {
			...b.ledger,
			reserve: 0,
			reservationDate: "2027-01-01",
			exchangeDate: "2027-01-10",
			paymentStatus: {
				reservation: "paid",
				exchange: "estimated",
				completion: "estimated",
				tax: "estimated",
			},
			funds: [
				{
					id: "cash",
					name: "Savings",
					kind: "cash",
					amount: 5000000,
					availableDate: "2027-01-01",
					confirmed: true,
				},
			],
		};
		const x = purchaseLedger(b);
		expect(x.milestones[1].cumulativeDue).toBe(4449950);
		expect(x.milestones[1].gap).toBe(550050);
	});
	it("does not assign the tax deadline to an unrelated after-completion cost", () => {
		const b = base();
		b.ledger.costs = [
			{
				id: "other",
				name: "Later expense",
				amount: 1000,
				stage: "after-completion",
				dueDate: "",
				status: "estimated",
				financing: "cash",
			},
		];
		const x = purchaseLedger({ ...b, effectiveDate: "2027-02-01" });
		expect(x.rows.find((r) => r.id === "other")?.date).toBe("");
		expect(x.rows.find((r) => r.id === "sdlt")?.date).toBe("2027-02-15");
	});
	it("uses actual transaction dates and the tax effective date", () => {
		const b = base();
		b.ledger.exchangeDate = "2027-01-10";
		const x = purchaseLedger({
			...b,
			actualExchange: "2027-01-12",
			effectiveDate: "2027-02-01",
		});
		expect(x.milestones[1].date).toBe("2027-01-12");
		expect(x.rows.find((r) => r.id === "sdlt")?.date).toBe("2027-02-15");
	});
	it("rejects malformed and duplicate source ids", () => {
		const x = makeLedger();
		expect(validLedger(x)).toBe(true);
		expect(validLedger({ ...x, reserve: -1 })).toBe(false);
		expect(
			validLedger({
				...x,
				funds: [
					{
						id: "a",
						name: "",
						kind: "cash",
						amount: 0,
						availableDate: "2026-02-30",
						confirmed: true,
					},
				],
			}),
		).toBe(false);
	});
});
