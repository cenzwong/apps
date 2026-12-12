import { describe, expect, it } from "vitest";
import type { State } from "./App";
import { mergePlans, migratePlan } from "./merge";
const plan = (scenario: string, home: string): State => ({
	schemaVersion: 1,
	active: scenario,
	scenarios: [
		{
			id: scenario,
			name: "Plan",
			propertySnapshot: {
				id: home,
				name: "Plot",
				price: 100,
				tenure: "freehold",
			},
		},
	] as State["scenarios"],
	homes: [
		{
			id: home,
			name: "Plot",
			price: 100,
			tenure: "freehold",
			notes: "",
			viewing: "",
			evidence: "Unknown",
		},
	],
	documents: { Identity: "ready" },
	contacts: "",
	snags: "",
});
describe("backup merge", () => {
	it("preserves both plans and remaps imported property references on collision", () => {
		const a = plan("same", "home"),
			b = plan("same", "home");
		const merged = mergePlans(a, b);
		expect(merged.active).toBe("same");
		expect(merged.scenarios.map((s) => s.id)).toEqual([
			"same",
			"same-import-2",
		]);
		expect(merged.homes.map((h) => h.id)).toEqual(["home", "home-import-2"]);
		expect(merged.scenarios[1].propertySnapshot?.id).toBe("home-import-2");
		expect(
			merged.scenarios[1].readiness?.[
				"Buyer 1:Identity / share code if requested"
			].status,
		).toBe("ready");
		expect(a.scenarios).toHaveLength(1);
	});
	it("upgrades v1 without treating legacy funding as confirmed", () => {
		const old = plan("old", "home");
		old.scenarios[0].extraFinance = {
			cash: "50000",
			lisaNet: "10000",
			fees: "1200",
			tax: "500",
			reserve: "1000",
			horizon: "60",
			products: [
				{
					rate: 4,
					initialMonths: 60,
					followOnRate: 4,
					fee: 0,
					feeFinanced: false,
					cashback: 0,
					cashbackMonth: 0,
				},
				{
					rate: 5,
					initialMonths: 60,
					followOnRate: 5,
					fee: 0,
					feeFinanced: false,
					cashback: 0,
					cashbackMonth: 0,
				},
			],
		};
		const upgraded = migratePlan(old);
		expect(upgraded.schemaVersion).toBe(2);
		expect(upgraded.scenarios[0].ledger?.funds[0].confirmed).toBe(false);
		expect(upgraded.scenarios[0].ledger?.reserve).toBe(100000);
		expect(upgraded.scenarios[0].extraFinance?.tax).toBe("500");
		expect(old.schemaVersion).toBe(1);
	});
	it("isolates missing legacy readiness from current plan", () => {
		const a = plan("a", "a"),
			b = plan("b", "b");
		b.documents = {};
		expect(
			mergePlans(a, b).scenarios[1].readiness?.[
				"Buyer 1:Identity / share code if requested"
			].status,
		).toBe("unknown");
	});
});
