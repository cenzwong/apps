import type { State } from "./App";
import {
	documentNames,
	type ReadinessEntry,
	type ReadinessMap,
} from "./Readiness";
import { makeLedger } from "./ledger";
import { policyRules } from "./policy";

/** Upgrade the original v1 shape without overwriting old notes or inputs. */
export function migratePlan(value: State): State {
	const plan = structuredClone(value);
	return {
		...plan,
		schemaVersion: 2,
		scenarios: plan.scenarios.map((s) => {
			let ledger = s.ledger;
			if (
				!ledger &&
				s.extraFinance &&
				["cash", "lisaNet", "fees", "reserve"].some((k) =>
					Boolean((s.extraFinance as unknown as Record<string, string>)[k]),
				)
			) {
				const previous = s.extraFinance;
				const parsed = (text: string) => {
					if (text === "") return null;
					const n = Number(text);
					return Number.isFinite(n) &&
						n >= 0 &&
						Number.isSafeInteger(Math.round(n * 100))
						? Math.round(n * 100)
						: null;
				};
				ledger = makeLedger();
				ledger.reserve = parsed(previous.reserve);
				if (previous.cash !== "")
					ledger.funds.push({
						id: "legacy-cash",
						name: "Previous cash estimate — review",
						kind: "cash",
						amount: parsed(previous.cash),
						availableDate: "",
						confirmed: false,
					});
				if (previous.lisaNet !== "")
					ledger.funds.push({
						id: "legacy-lisa",
						name: "Previous manual LISA estimate — review",
						kind: "other",
						amount: parsed(previous.lisaNet),
						availableDate: "",
						confirmed: false,
					});
				if (previous.fees !== "")
					ledger.costs.push({
						id: "legacy-fees",
						name: "Previous other fees — review",
						amount: parsed(previous.fees),
						stage: "completion",
						dueDate: "",
						status: "estimated",
						financing: "cash",
					});
			}
			return {
				...s,
				ledger,
				ruleVersion: s.ruleVersion || policyRules.sdlt.id,
				lisaRuleVersion: s.lisaRuleVersion || policyRules.lisa.id,
			};
		}),
	};
}
/** Merge is deterministic, preserves both plans and never overwrites a matching ID. */
export function mergePlans(current: State, incoming: State): State {
	const unique = (base: string, used: Set<string>) => {
		let candidate = base,
			n = 2;
		while (used.has(candidate)) candidate = `${base}-import-${n++}`;
		used.add(candidate);
		return candidate;
	};
	const homeIds = new Set(current.homes.map((h) => h.id));
	const remap = new Map<string, string>();
	const homes = incoming.homes.map((home) => {
		const id = unique(home.id, homeIds);
		remap.set(home.id, id);
		return { ...structuredClone(home), id };
	});
	const scenarioIds = new Set(current.scenarios.map((s) => s.id));
	const scenarios = incoming.scenarios.map((s) => {
		const copy = structuredClone(s);
		const id = unique(copy.id, scenarioIds);
		const readiness: ReadinessMap = { ...copy.readiness };
		for (const buyer of ["Buyer 1", "Buyer 2"])
			for (const name of documentNames) {
				const key = `${buyer}:${name}`;
				if (readiness[key]) continue;
				const oldName =
					name === "Identity / share code if requested" ? "Identity" : name;
				const legacyKey = buyer === "Buyer 1" ? oldName : `${buyer}:${oldName}`;
				const old = incoming.documents[legacyKey];
				const status = (
					["not needed", "requested", "ready", "shared", "verified"].includes(
						old,
					)
						? old
						: "unknown"
				) as ReadinessEntry["status"];
				readiness[key] = { status, date: "", reference: "" };
			}
		return {
			...copy,
			id,
			readiness,
			propertySnapshot: copy.propertySnapshot
				? {
						...copy.propertySnapshot,
						id: remap.get(copy.propertySnapshot.id) || copy.propertySnapshot.id,
					}
				: undefined,
		};
	});
	const combine = (existing: string, added: string) =>
		!added
			? existing
			: !existing
				? added
				: `${existing}\n\n--- Imported notes ---\n${added}`;
	return {
		...current,
		homes: [...current.homes, ...homes],
		scenarios: [...current.scenarios, ...scenarios],
		contacts: combine(current.contacts, incoming.contacts),
		snags: combine(current.snags, incoming.snags),
	};
}
