import { test, expect } from "@playwright/test";
test("scenario changes persist and update the money workspace", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/");
	await expect(
		page.getByRole("heading", { name: "Overview", exact: true }),
	).toBeVisible();
	await page.getByRole("link", { name: "Money", exact: true }).click();
	await page.getByLabel("Price (£)", { exact: true }).fill("400000");
	await expect(page.getByText("£350,000.00", { exact: true })).toBeVisible();
	await page.reload();
	await expect(page.getByLabel("Price (£)", { exact: true })).toHaveValue(
		"400000",
	);
	await page.getByRole("link", { name: "Homes", exact: true }).click();
	await page.getByRole("button", { name: "Add property" }).click();
	await expect(page.getByLabel("Property / plot")).toHaveValue("New property");
});
test("journey forecasts, dates and property comparison persist", async ({
	page,
}) => {
	const errors = [];
	page.on("pageerror", (error) => errors.push(error.message));
	await page.goto("/apps/house-buying/");
	await page.getByRole("link", { name: "Journey", exact: true }).click();
	await page.getByText("Purchase type, dates and coverage").click();
	await page.getByLabel("Day 0 anchor").fill("2026-12-01");
	await page.getByRole("button", { name: "Swimlane" }).click();
	await expect(
		page.getByRole("region", { name: "Purchase timeline" }),
	).toBeVisible();
	await page.getByRole("button", { name: /Mortgage application/ }).click();
	await page.getByRole("button", { name: "Planning", exact: true }).click();
	await expect(page.getByText(/Forecast: 08\/12\/2026/)).toBeVisible();
	await page.getByLabel("Contractual deadline").fill("2026-12-09");
	await page.getByLabel("Day 0 anchor").fill("2026-12-05");
	await expect(page.getByLabel("Contractual deadline")).toHaveValue(
		"2026-12-09",
	);
	await page.getByRole("link", { name: "Homes", exact: true }).click();
	await page.getByRole("button", { name: "Add property" }).click();
	await page.getByRole("button", { name: "Add property" }).click();
	await expect(
		page.getByRole("heading", { name: "Compare saved homes" }),
	).toBeVisible();
	await page.getByRole("link", { name: "Money", exact: true }).click();
	await expect(
		page.getByRole("heading", { name: "Mortgage product comparison" }),
	).toBeVisible();
	await page.getByLabel("Emergency cash to retain (£)").fill("50000");
	await page.reload();
	await expect(page.getByLabel("Emergency cash to retain (£)")).toHaveValue(
		"50000",
	);
	expect(errors).toEqual([]);
});
test("unsupported saved data is not overwritten", async ({ page }) => {
	await page.addInitScript(() =>
		localStorage.setItem(
			"house-buying-planner-v1",
			'{"schemaVersion":999,"important":"preserve"}',
		),
	);
	await page.goto("/apps/house-buying/");
	await expect(page.getByRole("alert")).toContainText(
		"Automatic saving is paused",
	);
	expect(
		await page.evaluate(() => localStorage.getItem("house-buying-planner-v1")),
	).toContain("preserve");
});
test("mobile journey fits the viewport and keeps the timeline scrollable", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/apps/house-buying/");
	await page
		.getByRole("navigation", { name: "Mobile planner sections" })
		.getByRole("link", { name: "Journey", exact: true })
		.click();
	await page.getByRole("button", { name: "Swimlane" }).click();
	await expect(
		page.getByRole("region", { name: "Purchase timeline" }),
	).toBeVisible();
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	).toBeTruthy();
	await page.screenshot({ path: "/tmp/house-buying-mobile.png" });
	await page
		.getByRole("region", { name: "Purchase timeline" })
		.getByRole("button", { name: /Budget and emergency savings/ })
		.click();
	await expect(
		page.getByRole("complementary", { name: "Selected task details" }),
	).toBeFocused();
});
test("tax estimate requires date and surcharge confirmation", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#money");
	await page
		.getByLabel("All buyers qualify for first-time buyer relief?")
		.selectOption("yes");
	await page
		.getByLabel("Will the buyers occupy this as their main residence?")
		.selectOption("yes");
	await expect(
		page.getByText(
			"Enter a valid effective date to select the applicable rule.",
		),
	).toBeVisible();
	await page.getByLabel("Effective transaction date").fill("2026-12-11");
	await expect(
		page.getByText(/Eligibility or surcharge status is unknown/),
	).toBeVisible();
	await page.getByLabel("Surcharge applicability").selectOption("none");
	await expect(
		page.getByText(/Estimated tax before return rounding: £7,499.75/),
	).toBeVisible();
});
test("cash ledger derives purchase amounts, dates and funding from the scenario", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#money");
	await page.getByLabel("Reservation fee (£)").fill("500");
	await page.getByLabel("Reservation credit").selectOption("exchange");
	await page
		.getByLabel("All buyers qualify for first-time buyer relief?")
		.selectOption("yes");
	await page
		.getByLabel("Will the buyers occupy this as their main residence?")
		.selectOption("yes");
	await page.getByLabel("Effective transaction date").fill("2027-02-01");
	await page.getByLabel("Surcharge applicability").selectOption("none");
	await page.getByLabel("Reservation date", { exact: true }).fill("2027-01-01");
	await page.getByLabel("Target exchange date").fill("2027-01-10");
	await page.getByLabel("Target completion date").fill("2027-02-01");
	await page.getByLabel("Emergency cash to retain (£)").fill("1000");
	await page.getByRole("button", { name: "Add funding source" }).click();
	const source = page.getByRole("group", { name: "Funding source 1" });
	await source.getByLabel("Name").fill("Savings");
	await source.getByLabel("Amount (£)").fill("50000");
	await source.getByLabel("Available date").fill("2027-01-01");
	await source.getByLabel("Confirmed source").check();
	await expect(
		page.getByRole("row", {
			name: /Exchange deposit after reservation credit/,
		}),
	).toContainText("£44,499.50");
	await expect(
		page.getByRole("row", { name: /Remaining buyer contribution/ }),
	).toContainText("£5,000.50");
	await expect(
		page.getByText(/Purchase payments including the advance: £449,995.00/),
	).toBeVisible();
	await page.getByLabel("Price (£)", { exact: true }).fill("450000");
	await expect(
		page.getByRole("row", {
			name: /Exchange deposit after reservation credit/,
		}),
	).toContainText("£44,500.00");
	await page.reload();
	await expect(
		page
			.getByRole("group", { name: "Funding source 1" })
			.getByLabel("Amount (£)"),
	).toHaveValue("50000");
});
test("backup merge keeps both scenarios and aftercare records are scenario-specific", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/");
	await page.getByRole("button", { name: "Duplicate scenario" }).click();
	await page.getByRole("link", { name: "Tasks", exact: true }).click();
	await page.getByRole("button", { name: "Add issue" }).click();
	await page
		.getByRole("group", { name: "Issue 1" })
		.getByLabel("Room")
		.fill("Kitchen");
	await page.reload();
	await expect(
		page.getByRole("group", { name: "Issue 1" }).getByLabel("Room"),
	).toHaveValue("Kitchen");
	const backup = await page.evaluate(() =>
		localStorage.getItem("house-buying-planner-v1"),
	);
	await page.getByRole("link", { name: "Settings", exact: true }).click();
	await page.locator("input[type=file]").setInputFiles({
		name: "backup.json",
		mimeType: "application/json",
		buffer: Buffer.from(backup),
	});
	await expect(page.getByText(/Backup contains 2 scenarios/)).toBeVisible();
	await page.getByRole("button", { name: "Merge backup" }).click();
	await expect(
		page.getByRole("status").filter({ hasText: "Backup merged." }),
	).toBeVisible();
	await expect(page.locator(".hbp-header select option")).toHaveCount(4);
});
test("property evidence and viewing follow-ups survive reload", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#homes");
	await page.getByRole("button", { name: "Add property" }).click();
	await page.getByText("Plot details and evidence").click();
	await page
		.getByLabel("Parking rights", { exact: true })
		.fill("Allocated space");
	await page.getByText("Evidence: unknown").first().click();
	await page
		.getByLabel("Evidence status for Address / area")
		.selectOption("verbal");
	await page.getByText("Viewing checklist and questions").click();
	const question = page.getByRole("group", {
		name: "What parking is owned or available by right, and where is it shown on title?",
	});
	await question
		.getByLabel("Follow-up")
		.fill("Ask solicitor about parking title");
	await question.getByRole("button", { name: "Add follow-up task" }).click();
	await page.reload();
	await page.getByText("Plot details and evidence").click();
	await expect(page.getByLabel("Parking rights", { exact: true })).toHaveValue(
		"Allocated space",
	);
	await page.getByRole("link", { name: "Tasks", exact: true }).click();
	await expect(
		page.getByText("New property: Ask solicitor about parking title"),
	).toBeVisible();
});
test("cash purchase excludes LISA, and editable numeric drafts do not overwrite valid values", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#money");
	const price = page.getByLabel("Price (£)", { exact: true });
	await price.fill("1");
	await expect(
		page.getByText(
			"Enter a valid value; the last valid scenario value remains in use.",
		),
	).toBeVisible();
	await price.fill("400000");
	await page.getByLabel("Deposit (£)", { exact: true }).fill("400000");
	await page
		.getByLabel("First payment date", { exact: true })
		.fill("2025-01-01");
	await page
		.getByLabel("Planned withdrawal date", { exact: true })
		.fill("2026-12-11");
	await page
		.getByLabel("All other purchase conditions confirmed?")
		.selectOption("yes");
	await expect(
		page.getByText(/cash scenario excludes LISA funds/),
	).toBeVisible();
});
test("keyboard-accessible timeline switches scale and calendar mode", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#journey?task=exchange");
	await expect(
		page.getByRole("heading", { name: "Exchange contracts and pay deposit" }),
	).toBeVisible();
	await page.getByText("Purchase type, dates and coverage").click();
	await page.getByLabel("Day 0 anchor").fill("2026-12-01");
	await page.getByRole("button", { name: "Swimlane" }).click();
	await page.getByLabel("Time scale").selectOption("day");
	await page.getByLabel("Axis").selectOption("calendar");
	await expect(
		page.getByRole("region", { name: "Purchase timeline" }),
	).toContainText("01/12/2026");
});
test("price is shared across mortgage, tax, LISA, LTV and cash ledger", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#money");
	await page
		.getByLabel("All buyers qualify for first-time buyer relief?")
		.selectOption("yes");
	await page
		.getByLabel("Will the buyers occupy this as their main residence?")
		.selectOption("yes");
	await page.getByLabel("Effective transaction date").fill("2026-12-11");
	await page.getByLabel("Surcharge applicability").selectOption("none");
	await page
		.getByLabel("First payment date", { exact: true })
		.fill("2025-01-01");
	await page
		.getByLabel("Planned withdrawal date", { exact: true })
		.fill("2026-12-11");
	await page.getByLabel("Gross balance (£)").fill("10000");
	await page
		.getByLabel("All other purchase conditions confirmed?")
		.selectOption("yes");
	await page.getByLabel("Reservation fee (£)").fill("500");
	await page.getByLabel("Reservation credit").selectOption("exchange");
	await expect(
		page.getByText(/Estimated tax before return rounding: £7,499.75/),
	).toBeVisible();
	await expect(
		page.getByText(
			/Potentially charge-free, subject to provider confirmation: illustrative net £10,000.00/,
		),
	).toBeVisible();
	await expect(page.getByRole("row", { name: /85%/ })).toContainText(
		"£67,499.25",
	);
	await page.getByLabel("Price (£)", { exact: true }).fill("500000");
	await expect(
		page.getByText(/Estimated tax before return rounding: £10,000.00/),
	).toBeVisible();
	await expect(
		page.getByText(
			/20% charge on gross withdrawal: illustrative net £8,000.00/,
		),
	).toBeVisible();
	await expect(
		page.getByRole("row", {
			name: /Exchange deposit after reservation credit/,
		}),
	).toContainText("£49,500.00");
	await expect(
		page.getByText("£450,000.00", { exact: true }).first(),
	).toBeVisible();
});
test("exchange requires confirmation and a documented prerequisite override", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#journey?task=exchange");
	await page.getByRole("button", { name: "Planning", exact: true }).click();
	page.on("dialog", (dialog) =>
		dialog.type() === "prompt"
			? dialog.accept("Confirmed exceptional circumstances with conveyancer")
			: dialog.accept(),
	);
	await page
		.getByRole("combobox", { name: "Status", exact: true })
		.selectOption("done");
	await expect(
		page.getByText(
			"Recorded exception: Confirmed exceptional circumstances with conveyancer",
		),
	).toBeVisible();
	await page.reload();
	await page.getByRole("button", { name: "Planning", exact: true }).click();
	await expect(
		page.getByText(
			"Recorded exception: Confirmed exceptional circumstances with conveyancer",
		),
	).toBeVisible();
});
test("planner reloads and calculates offline after its app files are saved", async ({
	page,
	context,
}) => {
	await page.goto("/apps/house-buying/");
	await expect(
		page.getByText("Offline files saved for this browser."),
	).toBeAttached({ timeout: 15000 });
	await context.setOffline(true);
	await page.reload();
	await expect(
		page.getByRole("heading", { name: "Overview", exact: true }),
	).toBeVisible();
	await page.getByRole("link", { name: "Money", exact: true }).click();
	await page.getByLabel("Price (£)", { exact: true }).fill("400000");
	await expect(
		page.getByText("£350,000.00", { exact: true }).first(),
	).toBeVisible();
	await context.setOffline(false);
});
test("advanced calculators use entered assumptions and display their results", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#money");
	const loan = page.locator("section").filter({
		has: page.getByRole("heading", {
			name: "Generic equity-loan comparison",
		}),
	});
	await loan.getByLabel("Enable generic comparison").check();
	await loan.getByLabel("Equity advance (% of price)").fill("20");
	await loan.getByLabel("Redemption share of value (%)").fill("20");
	await loan.getByLabel("Mortgage rate for this comparison (%)").fill("5");
	await loan.getByLabel("Annual property value change (%)").fill("3");
	await loan.getByLabel("Monthly mortgage overpayment (£)").fill("200");
	await loan.getByLabel("One-off mortgage overpayment (£)").fill("1000");
	await loan.getByLabel("One-off payment in month").fill("24");
	await expect(loan.getByRole("heading", { name: "Equity loan · break-even chart" })).toBeVisible();
	await expect(loan.getByRole("img", { name: /Mortgage interest saved/ })).toBeVisible();
	await expect(
		loan.getByRole("table", { name: "Same-horizon comparison" }),
	).toBeVisible();
	await loan.getByText("Calculation formulas and live figures").click();
	await expect(loan.getByText(/Net = .*normal mortgage interest/)).toBeVisible();
	const over = page.locator("section").filter({
		has: page.getByRole("heading", {
			name: "Overpayment and refix simulation",
		}),
	});
	await over.getByLabel("Simulation start date").fill("2026-12-11");
	await over.getByLabel("Monthly overpayment (£)").fill("200");
	await expect(over.getByText(/After 120 months: balance/)).toBeVisible();
	const equity = page.locator("section").filter({
		has: page.getByRole("heading", {
			name: "Illustrative equity and sale proceeds",
		}),
	});
	await equity.getByLabel("Annual property value change (%)").fill("-30");
	await expect(equity.getByText(/negative equity/)).toBeVisible();
	const energy = page.locator("section").filter({
		has: page.getByRole("heading", { name: "Energy and fabric comparison" }),
	});
	await energy.getByRole("button", { name: "Add energy option" }).click();
	await energy.getByLabel("Initial cost (£)").fill("10000");
	await energy.getByLabel("First-year saving (£)").fill("3000");
	await energy.getByLabel("First-year servicing (£)").fill("500");
	await energy.getByLabel("Replacement cost (£)").fill("2000");
	await energy.getByLabel("Replacement interval in years (0 = none)").fill("3");
	await expect(energy.getByText(/Net savings after capital/)).toBeVisible();
});
test("sample import, off-plan unknown dates and scenario snapshots", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#settings");
	await page
		.locator("input[type=file]")
		.setInputFiles("house-buying/sample-plan.json");
	await expect(page.getByText(/Backup contains 1 scenarios/)).toBeVisible();
	await page.getByRole("button", { name: "Merge backup" }).click();
	await expect(page.locator(".hbp-header select option")).toHaveCount(2);
	await page.getByRole("link", { name: "Homes", exact: true }).click();
	await page.getByRole("button", { name: "Add property" }).click();
	await page.getByLabel("Asking price (£)").fill("430000");
	await page.getByLabel("Agreed price (£; blank = unknown)").fill("425000");
	page.once("dialog", (dialog) => dialog.accept());
	await page.getByRole("button", { name: "Use price in scenario" }).click();
	await page.getByLabel("Agreed price (£; blank = unknown)").fill("420000");
	await page.getByRole("link", { name: "Overview", exact: true }).click();
	await expect(
		page.getByText(/Property snapshot: New property · £425,000.00/),
	).toBeVisible();
	await page.getByRole("link", { name: "Journey", exact: true }).click();
	await page.getByText("Purchase type, dates and coverage").click();
	await page.getByLabel("Purchase type").selectOption("offplan");
	await page.getByLabel("Day 0 anchor").fill("2026-12-01");
	await expect(
		page.getByRole("button", {
			name: /Unknown Complete purchase and release keys/,
		}),
	).toBeVisible();
});
test("desktop, tablet and mobile remain within the viewport", async ({
	page,
}) => {
	for (const width of [1440, 768, 390]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto("/apps/house-buying/");
		await expect(
			page.getByRole("heading", { name: "Overview", exact: true }),
		).toBeVisible();
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		).toBeTruthy();
	}
});
test("custom task ownership and dependencies are editable", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#tasks");
	page.once("dialog", (dialog) => dialog.accept("Ask solicitor about title"));
	await page.getByRole("button", { name: "Add custom task" }).click();
	await page.getByRole("link", { name: "Journey", exact: true }).click();
	await page.getByRole("button", { name: /Ask solicitor about title/ }).click();
	await page.getByRole("button", { name: "Planning", exact: true }).click();
	await page.getByLabel("Task owner").selectOption("Legal");
	await page.getByLabel("Task stage").selectOption("Due diligence");
	await page.getByLabel("Illustrative start day (blank = research)").fill("14");
	await page.getByLabel("Prerequisites").selectOption("A3");
	await page.reload();
	await page.getByRole("button", { name: /Ask solicitor about title/ }).click();
	await page.getByRole("button", { name: "Planning", exact: true }).click();
	await expect(page.getByLabel("Task owner")).toHaveValue("Legal");
	await expect(page.getByLabel("Prerequisites")).toHaveValues(["A3"]);
});
test("task deep links and browser history restore the selected detail", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#journey");
	await page
		.getByRole("button", { name: /Shortlist and research the area/ })
		.click();
	await expect(page).toHaveURL(/task=R2/);
	await page
		.getByRole("button", { name: /View property and request plot details/ })
		.click();
	await expect(page).toHaveURL(/task=R3/);
	await page.goBack();
	await expect(
		page.getByRole("heading", { name: "Shortlist and research the area" }),
	).toBeVisible();
	await page.goto("/apps/house-buying/#money?tool=ltv");
	await expect(page.locator("#money-ltv")).toBeInViewport();
});

test("wastewater heat recovery calculator persists scenario assumptions", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#money");
	const panel = page.locator("section").filter({
		has: page.getByRole("heading", {
			name: "Wastewater heat recovery savings",
		}),
	});
	await expect(panel.getByText("1,283 kWh")).toBeVisible();
	await expect(panel.getByText("£100", { exact: true })).toBeVisible();
	await panel.getByLabel("Heat pump", { exact: true }).check();
	await expect(
		panel.getByLabel("Heating efficiency or heat pump COP"),
	).toHaveValue("2.5");
	await panel.getByLabel("Energy price (p/kWh)").fill("30");
	await page.reload();
	await expect(panel.getByLabel("Heat pump", { exact: true })).toBeChecked();
	await expect(panel.getByLabel("Energy price (p/kWh)")).toHaveValue("30");
	await expect(panel.getByText("£154", { exact: true })).toBeVisible();
});

test("heating comparison updates and persists scenario assumptions", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#money");
	const panel = page.locator("section").filter({
		has: page.getByRole("heading", {
			name: "Gas boiler vs heat pump annual cost",
		}),
	});
	await expect(panel.getByText("£831", { exact: true })).toBeVisible();
	await expect(panel.getByText("£676", { exact: true })).toBeVisible();
	await panel.getByLabel(/Include gas standing charge/).uncheck();
	await expect(panel.getByText("£723", { exact: true })).toBeVisible();
	await panel.getByLabel("Gas unit price (p/kWh)").fill("1");
	await expect(
		panel.getByText(/Gas boiler is estimated to cost/),
	).toBeVisible();
	await page.reload();
	await expect(panel.getByLabel("Gas unit price (p/kWh)")).toHaveValue("1");
	await expect(
		panel.getByLabel(/Include gas standing charge/),
	).not.toBeChecked();
});

test("new build comparison follows scenario price and persists assumptions", async ({
	page,
}) => {
	await page.goto("/apps/house-buying/#money");
	await page.getByLabel("Price (£)", { exact: true }).fill("425000");
	const panel = page
		.locator("section")
		.filter({
			has: page.getByRole("heading", { name: "New build premium comparison" }),
		});
	await panel
		.getByLabel("Comparable resale baseline (£; required)")
		.fill("375000");
	await panel.getByLabel("Extra equipment value to you (£)").fill("5000");
	await panel.getByRole("slider").fill("5");
	await expect(panel.getByText("£398,750.00", { exact: true })).toBeVisible();
	await expect(panel.getByText("£23,750.00", { exact: true })).toBeVisible();
	await expect(panel.getByText("6.33%", { exact: true })).toBeVisible();
	await page.reload();
	await expect(panel.getByText("£398,750.00", { exact: true })).toBeVisible();
	await page.getByLabel("Price (£)", { exact: true }).fill("400000");
	await expect(
		panel.getByText("£375,000.00", { exact: true }).first(),
	).toBeVisible();
});
