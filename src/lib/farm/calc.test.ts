import { describe, expect, it } from "vitest";
import {
  batchCounts,
  filterBatches,
  lastWeightG,
  customerBalance,
  eggStock,
  eggsOn,
  feedStock,
  pendingCredit,
  totalBirds,
  upcomingVaccines,
  vaccineStatus,
} from "./calc";
import { emptyFarmData, type FarmData } from "./types";
import { scheduleForBatch } from "./vaccines";

function sample(): FarmData {
  const d = emptyFarmData();
  d.batches = [
    {
      id: "b1",
      name: "A",
      breed: "गावरान",
      startDate: "2026-11-01",
      ageAtStartDays: 1,
      birdCount: 500,
      note: "",
    },
    {
      id: "b2",
      name: "B",
      breed: "RIR",
      startDate: "2026-11-01",
      ageAtStartDays: 1,
      birdCount: 300,
      note: "",
    },
  ];
  d.daily = [
    {
      id: "d1",
      date: "2026-11-20",
      batchId: "b1",
      eggs: 120,
      brokenEggs: 4,
      feedUsedKg: 40,
      mortality: 2,
      note: "",
    },
    {
      id: "d2",
      date: "2026-11-21",
      batchId: "b1",
      eggs: 130,
      brokenEggs: 6,
      feedUsedKg: 42,
      mortality: 1,
      note: "",
    },
  ];
  d.feedPurchases = [
    {
      id: "f1",
      date: "2026-11-19",
      feedType: "लेयर",
      qtyKg: 500,
      ratePerKg: 30,
      total: 15000,
      supplier: "",
    },
  ];
  d.customers = [{ id: "c1", name: "रामू", phone: "", village: "" }];
  d.sales = [
    {
      id: "s1",
      date: "2026-11-21",
      customerId: "c1",
      item: "eggs",
      batchId: "",
      qty: 100,
      rate: 7,
      total: 700,
      paid: 200,
      note: "",
    },
    {
      id: "s2",
      date: "2026-11-21",
      customerId: "",
      item: "birds",
      batchId: "b2",
      qty: 10,
      rate: 400,
      total: 4000,
      paid: 4000,
      note: "",
    },
  ];
  d.payments = [{ id: "p1", date: "2026-11-21", customerId: "c1", amount: 150, note: "" }];
  return d;
}

describe("farm dashboard numbers", () => {
  it("total birds = placed − dead − sold", () => {
    expect(totalBirds(sample())).toBe(800 - 3 - 10);
  });

  it("today's eggs counts only that date", () => {
    expect(eggsOn(sample(), "2026-11-21")).toBe(130);
  });

  it("egg stock = good eggs collected − eggs sold", () => {
    expect(eggStock(sample())).toBe(250 - 10 - 100);
  });

  it("feed stock = kg bought − kg used", () => {
    expect(feedStock(sample())).toBe(500 - 82);
  });

  it("pending credit = unpaid sales − later payments", () => {
    expect(pendingCredit(sample())).toBe(500 - 150);
    expect(customerBalance(sample(), "c1")).toBe(350);
  });
});

describe("vaccination reminders", () => {
  it("schedule skips doses for ages the batch already passed", () => {
    const s = scheduleForBatch("2026-11-01", 10);
    expect(s[0]?.dueDate).toBe("2026-11-05"); // day 14 dose, 4 days after arrival
    expect(s.some((x) => x.name.startsWith("मॅरेक्स"))).toBe(false);
  });

  it("flags overdue, today and soon doses but not done ones", () => {
    const d = emptyFarmData();
    const v = (id: string, dueDate: string, doneDate = "") => ({
      id,
      batchId: "b",
      name: id,
      dueDate,
      doneDate,
      note: "",
    });
    d.vaccines = [
      v("late", "2026-11-19"),
      v("now", "2026-11-21"),
      v("soon", "2026-11-24"),
      v("far", "2026-12-10"),
      v("done", "2026-11-20", "2026-11-20"),
    ];
    expect(vaccineStatus(v("late", "2026-11-19"), "2026-11-21")).toBe("overdue");
    expect(upcomingVaccines(d, "2026-11-21").map((x) => x.id)).toEqual(["late", "now", "soon"]);
  });
});

describe("feed units and broken eggs", () => {
  it("grams entered are stored as kg", async () => {
    const { toKg, fmtKg } = await import("./format");
    expect(toKg(750, "g")).toBe(0.75);
    expect(toKg(12, "kg")).toBe(12);
    expect(fmtKg(12.5)).toBe("12 किलो 500 ग्रॅम");
    expect(fmtKg(0.75)).toBe("750 ग्रॅम");
  });

  it("today's broken eggs counts only that date", async () => {
    const { brokenOn } = await import("./calc");
    expect(brokenOn(sample(), "2026-11-21")).toBe(6);
  });
});

describe("extended summaries", () => {
  it("keeps 7 and 30 day chart windows exact", async () => {
    const { eggPeriodSummary } = await import("./calc");
    expect(eggPeriodSummary(sample(), "2026-11-21", 7).rows).toHaveLength(7);
    expect(eggPeriodSummary(sample(), "2026-11-21", 30).rows).toHaveLength(30);
    expect(eggPeriodSummary(sample(), "2026-11-21", 7).eggs).toBe(250);
  });
  it("tracks starter, finisher and maize independently including grams", async () => {
    const { feedStocks } = await import("./calc");
    const d = sample();
    d.feedPurchases = ["स्टार्टर", "फिनिशर", "मका"].map((feedType, i) => ({
      id: String(i),
      feedType,
      date: "2026-11-21",
      qtyKg: 10,
      ratePerKg: 20,
      total: 200,
      supplier: "",
    }));
    d.daily = [
      {
        id: "d",
        date: "2026-11-21",
        batchId: "b1",
        eggs: 20,
        brokenEggs: 2,
        feedType: "स्टार्टर",
        feedUsedKg: 0.75,
        mortality: 0,
        note: "",
      },
    ];
    expect(feedStocks(d).find((x) => x.type === "स्टार्टर")?.remaining).toBe(9.25);
    expect(feedStocks(d).find((x) => x.type === "फिनिशर")?.remaining).toBe(10);
    expect(feedStocks(d).find((x) => x.type === "मका")?.remaining).toBe(10);
    expect(eggStock(d)).toBe(-82);
  });
  it("profit uses billed sales less recorded expenses, not cash collected", async () => {
    const { accountingSummary } = await import("./calc");
    expect(accountingSummary(sample())).toEqual({ revenue: 4700, expenses: 15000, profit: -10300 });
  });
  it("ledger paid includes later payments and matches dashboard credit", async () => {
    const { customerLedger } = await import("./calc");
    expect(customerLedger(sample(), "c1")).toEqual({ total: 700, paid: 350, due: 350 });
  });
  it("batch mortality counts deaths only, excluding birds sold", async () => {
    const { batchSummary } = await import("./calc");
    expect(batchSummary(sample(), "b1").mortalityPct).toBe(0.6);
    expect(batchSummary(sample(), "b1").feedKg).toBe(82);
    expect(batchSummary(sample(), "b2").mortalityPct).toBe(0);
  });
});

describe("batch management", () => {
  it("counts total, active and completed batches", () => {
    const d = sample();
    const batch = d.batches[1];
    if (!batch) throw new Error("Missing fixture batch");
    batch.status = "completed";
    expect(batchCounts(d)).toMatchObject({ total: 2, active: 1, completed: 1 });
    expect(filterBatches(d.batches, "active").map((b) => b.id)).toEqual(["b1"]);
    expect(filterBatches(d.batches, "completed").map((b) => b.id)).toEqual(["b2"]);
    expect(filterBatches(d.batches, "all")).toHaveLength(2);
  });
  it("birds not in a batch add to total birds", () => {
    const d = sample();
    d.settings.looseBirds = 25;
    expect(totalBirds(d)).toBe(25 + 800 - 3 - 10);
    expect(batchCounts(d).looseBirds).toBe(25);
  });
  it("last weight is the newest weighing", () => {
    expect(
      lastWeightG({
        weights: [
          { date: "2026-11-01", g: 400 },
          { date: "2026-11-08", g: 650 },
        ],
      }),
    ).toBe(650);
    expect(lastWeightG({ avgWeightG: 300 })).toBe(300);
    expect(lastWeightG({})).toBeUndefined();
  });
  it("supports meat and egg batches and treats old batches as meat", async () => {
    const { batchKind } = await import("./calc");
    expect(batchKind({})).toBe("meat");
    expect(batchKind({ kind: "meat" })).toBe("meat");
    expect(batchKind({ kind: "egg" })).toBe("egg");
  });
  it("adds arrival age to elapsed days", async () => {
    const { batchAgeDays } = await import("./calc");
    expect(batchAgeDays("2026-11-01", 10, "2026-11-21")).toBe(30);
  });
  it("finds the earliest unfinished vaccination without reordering saved records", async () => {
    const { nextVaccine } = await import("./calc");
    const d = sample();
    d.vaccines = [
      { id: "later", batchId: "b1", name: "Later", dueDate: "2026-12-10", doneDate: "", note: "" },
      {
        id: "done",
        batchId: "b1",
        name: "Done",
        dueDate: "2026-11-01",
        doneDate: "2026-11-01",
        note: "",
      },
      { id: "next", batchId: "b1", name: "Next", dueDate: "2026-12-02", doneDate: "", note: "" },
    ];
    expect(nextVaccine(d, "b1")?.id).toBe("next");
    expect(d.vaccines.map((v) => v.id)).toEqual(["later", "done", "next"]);
  });
});

describe("expenses, supplier payables and tasks", () => {
  it("computes today's sales, expenses, profit and supplier payables", async () => {
    const { salesOn, expensesOn, todayProfit, pendingPayable, supplierLedgers, pendingTasks } =
      await import("./calc");
    const d = sample();
    d.feedPurchases = [
      {
        id: "f1",
        date: "2026-11-21",
        feedType: "लेयर",
        qtyKg: 50,
        ratePerKg: 20,
        total: 1000,
        paid: 400,
        supplier: "सह्याद्री",
      },
    ];
    d.expenses = [
      {
        id: "e1",
        date: "2026-11-21",
        category: "औषध",
        title: "लस",
        amount: 250,
        paid: 150,
        supplier: "पाटण अ‍ॅग्रो",
        note: "",
      },
    ];
    d.supplierPayments = [
      { id: "sp1", date: "2026-11-21", supplier: "सह्याद्री", amount: 200, note: "" },
    ];
    d.tasks = [
      { id: "t1", title: "पाणी स्वच्छ करा", dueDate: "2026-11-21", doneDate: "", note: "" },
      { id: "t2", title: "जुनं काम", dueDate: "2026-11-20", doneDate: "2026-11-20", note: "" },
    ];
    expect(salesOn(d, "2026-11-21")).toBe(4700);
    expect(expensesOn(d, "2026-11-21")).toBe(1250);
    expect(todayProfit(d, "2026-11-21")).toBe(3450);
    expect(pendingPayable(d)).toBe(500);
    expect(supplierLedgers(d).find((s) => s.supplier === "सह्याद्री")?.due).toBe(400);
    expect(pendingTasks(d, "2026-11-21").map((t) => t.id)).toEqual(["t1"]);
  });

  it("computes monthly FCR from feed used, eggs, and batch weights", async () => {
    const { monthlyFcr } = await import("./calc");
    const d = sample();
    const eggOnly = monthlyFcr(d, "2026-11");
    expect(eggOnly.feedUsedKg).toBe(82);
    expect(eggOnly.eggs).toBe(250);
    expect(eggOnly.feedPerDozenKg).toBe(3.94);
    expect(eggOnly.feedPerEggG).toBe(328);
    expect(eggOnly.meatFcr).toBeNull();
    expect(eggOnly.fcr).toBe(5.96);

    const b1 = d.batches[0];
    if (!b1) throw new Error("Missing b1");
    b1.weights = [{ date: "2026-11-21", g: 1000 }];
    const withWeight = monthlyFcr(d, "2026-11");
    expect(withWeight.meatFcr).toBe(0.16);
    expect(withWeight.fcr).toBe(0.16);
  });

  it("computes today, 7d, month periodStats and meatDashboardStats", async () => {
    const { periodStats, meatDashboardStats } = await import("./calc");
    const d = sample();
    expect(periodStats(d, "2026-11-21", "today")).toMatchObject({
      eggs: 130,
      mortality: 1,
      eggsSold: 100,
      salesTotal: 4700,
      expensesTotal: 0,
    });
    expect(periodStats(d, "2026-11-21", "7d")).toMatchObject({
      eggs: 250,
      mortality: 3,
      eggsSold: 100,
      salesTotal: 4700,
      expensesTotal: 15000,
    });
    expect(periodStats(d, "2026-11-21", "month")).toMatchObject({
      eggs: 250,
      mortality: 3,
      salesTotal: 4700,
      expensesTotal: 15000,
    });
    expect(meatDashboardStats(d)).toMatchObject({
      batchCount: 2,
      birds: 787,
    });
  });

  it("deducts homeEggs and hatchery eggsSet from eggStock", () => {
    const d = sample();
    if (d.daily[0]) d.daily[0].homeEggs = 10;
    d.hatches = [
      { id: "h1", setDate: "2026-11-21", eggsSet: 30, hatched: 0, status: "incubating", note: "" },
    ];
    expect(eggStock(d)).toBe(250 - 10 - 10 - 100 - 30);
  });

  it("tracks cash & bank balances, incubating eggs, and monthly report breakdown", async () => {
    const { cashBankBalances, hatchTotals, incubatingEggs, monthReportBreakdown } =
      await import("./calc");
    const { exportFarmCsv } = await import("./export");
    const d = sample();
    // s1 paid 200 (default cash), s2 paid 4000 (cash), p1 150 (cash) - f1 15000 (cash)
    d.payments[0] = {
      id: "p1",
      date: "2026-11-21",
      customerId: "c1",
      amount: 150,
      payMode: "bank",
      note: "बँक / UPI",
    };
    const balances = cashBankBalances(d);
    expect(balances.cashBalance).toBe(200 + 4000 - 15000);
    expect(balances.bankBalance).toBe(150);

    d.hatches = [
      { id: "h1", setDate: "2026-11-21", eggsSet: 40, hatched: 20, status: "incubating", note: "" },
      { id: "h2", setDate: "2026-11-10", eggsSet: 50, hatched: 45, status: "completed", note: "" },
    ];
    expect(incubatingEggs(d)).toBe(40);
    expect(hatchTotals(d)).toEqual({ eggsSet: 90, hatched: 45 });

    const rep = monthReportBreakdown(d, "2026-11");
    expect(rep.salesTotal).toBe(4700);
    expect(rep.actualRecovery).toBe(4200 + 150);
    expect(rep.monthCreditDue).toBe(500);
    expect(rep.totalPendingCredit).toBe(350);
    expect(rep.totalExpenses).toBe(15000);
    expect(rep.remainingEggs).toBe(250 - 10 - 100 - 90);
    expect(rep.incubatingEggs).toBe(40);

    const csv = exportFarmCsv(d);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("विक्री");
    expect(csv).toContain("हॅचरी");
    expect(csv).toContain("रामू");
  });

  it("normalizes farm types and formats short Marathi months", async () => {
    const { normalizeFarmType } = await import("./types");
    const { shortMarathiMonth } = await import("./dates");
    expect(normalizeFarmType(undefined)).toBe("मिश्रित कुक्कुटपालन");
    expect(normalizeFarmType("मिश्र फार्म")).toBe("मिश्रित कुक्कुटपालन");
    expect(normalizeFarmType("अंडी फार्म")).toBe("अंडी उत्पादन");
    expect(normalizeFarmType("मांस फार्म")).toBe("मांस / पक्षी उत्पादन");
    expect(normalizeFarmType("पिल्ले उत्पादन / हॅचरी")).toBe("पिल्ले उत्पादन / हॅचरी");

    expect(shortMarathiMonth("2026-12", "mr")).toBe("डिसें 2026");
    expect(shortMarathiMonth("2026-12", "en")).toBe("Dec 2026");
  });

  it("computes salesExpenseSeries, smart7DayPulse, and monthlyComparisonRows", async () => {
    const { salesExpenseSeries, smart7DayPulse, monthlyComparisonRows } = await import("./calc");
    const d = sample();
    // Add prior-week entries on 2026-11-12 so prior 7d window (2026-11-08..2026-11-14) is non-zero
    d.daily.push({
      id: "d0",
      date: "2026-11-12",
      batchId: "b1",
      eggs: 100,
      brokenEggs: 2,
      feedUsedKg: 35,
      mortality: 0,
      note: "",
    });
    d.sales.push({
      id: "s0",
      date: "2026-11-12",
      customerId: "",
      item: "eggs",
      batchId: "",
      qty: 50,
      rate: 7,
      total: 350,
      paid: 350,
      note: "",
    });

    const series7 = salesExpenseSeries(d, "2026-11-21", 7);
    const series30 = salesExpenseSeries(d, "2026-11-21", 30);
    expect(series7).toHaveLength(7);
    expect(series30).toHaveLength(30);
    expect(series7[6]).toMatchObject({ date: "2026-11-21", sales: 4700, expenses: 0 });
    expect(series7[4]).toMatchObject({ date: "2026-11-19", sales: 0, expenses: 15000 });

    const pulse = smart7DayPulse(d, "2026-11-21");
    expect(pulse.eggs).toEqual({ current: 250, previous: 100, diff: 150, pct: 150 });
    expect(pulse.salesBilled).toEqual({ current: 4700, previous: 350, diff: 4350, pct: 1243 });
    expect(pulse.cashCollected).toEqual({ current: 4350, previous: 350, diff: 4000, pct: 1143 });

    const rows = monthlyComparisonRows(d, "2026-11", 6);
    expect(rows).toHaveLength(6);
    expect(rows[0]).toEqual({
      ym: "2026-11",
      eggs: 350,
      eggsSold: 150,
      salesTotal: 5050,
      expensesTotal: 15000,
      net: -9950,
      feedUsedKg: 117,
    });
  });
});

describe("bird, egg tray & cash-bank transfers", () => {
  it("deducts dispatched birds from batch and farm totals, moves shed transfers between batches, and balances cash-bank transfers", async () => {
    const { batchBirds, cashBankBalances } = await import("./calc");
    const d = sample();
    // sample(): b1 has 500 - 3 mortality = 497, b2 has 300 - 10 sold = 290, total = 787
    // eggStock = 140; cash = 200 + 4000 + 150 - 15000 = -10650, bank = 0
    d.transfers = [
      {
        id: "t1",
        date: "2026-11-22",
        type: "dispatch",
        batchId: "b1",
        qty: 50,
        unit: "birds",
        avgWeightKg: 1.4,
        totalWeightKg: 70,
        destination: "सह्याद्री ट्रेडर्स",
        note: "गाडी MH-11",
      },
      {
        id: "t2",
        date: "2026-11-22",
        type: "shed",
        batchId: "b1",
        toBatchId: "b2",
        qty: 40,
        unit: "birds",
        destination: "B",
        note: "",
      },
      {
        id: "t3",
        date: "2026-11-22",
        type: "dispatch",
        batchId: "b1",
        qty: 2,
        unit: "trays",
        destination: "पाटण बाजार",
        note: "",
      },
      {
        id: "t4",
        date: "2026-11-22",
        type: "cash_bank",
        batchId: "",
        qty: 0,
        destination: "SBI",
        cashDirection: "cash_to_bank",
        amount: 1000,
        note: "",
      },
    ];

    expect(batchBirds(d, "b1")).toBe(497 - 50 - 40);
    expect(batchBirds(d, "b2")).toBe(290 + 40);
    expect(totalBirds(d)).toBe(787 - 50);
    expect(eggStock(d)).toBe(140 - 60);
    expect(cashBankBalances(d)).toMatchObject({
      cashBalance: 200 + 4000 + 150 - 15000 - 1000,
      bankBalance: 1000,
    });
  });
});

describe("purchases summary and history", () => {
  it("computes monthly purchase totals and unifies feed and expense purchase rows", async () => {
    const { classifyPurchaseCategory, purchaseMonthSummary, purchaseHistoryRows } =
      await import("./calc");

    expect(classifyPurchaseCategory("खाद्य")).toBe("खाद्य");
    expect(classifyPurchaseCategory("पिल्ले / पक्षी खरेदी")).toBe("पिल्ले");
    expect(classifyPurchaseCategory("औषध / लस")).toBe("औषध");
    expect(classifyPurchaseCategory("फार्म साहित्य / उपकरणे")).toBe("इतर");

    const d = sample();
    d.feedPurchases = [
      {
        id: "fp1",
        date: "2026-11-20",
        feedType: "लेयर खाद्य",
        qtyKg: 100,
        ratePerKg: 30,
        total: 3000,
        paid: 1000,
        payMode: "cash",
        supplier: "सह्याद्री फीड्स",
      },
      {
        id: "fp-prev",
        date: "2026-10-15",
        feedType: "मका",
        qtyKg: 50,
        ratePerKg: 25,
        total: 1250,
        payMode: "bank",
        supplier: "पाटण फीड्स",
      },
    ];
    d.expenses = [
      {
        id: "ex1",
        date: "2026-11-22",
        category: "पिल्ले / पक्षी खरेदी",
        title: "सोनाली · 100 पक्षी",
        amount: 4500,
        paid: 4500,
        payMode: "bank",
        supplier: "कोल्हापूर हॅचरी",
        note: "ऑनलाईन",
      },
      {
        id: "ex2",
        date: "2026-11-21",
        category: "औषध / लस",
        title: "लासोटा लस (2 नग)",
        amount: 350,
        paid: 0,
        payMode: "cash",
        supplier: "पाटण अ‍ॅग्रो",
        note: "उधारी",
      },
      {
        id: "ex3",
        date: "2026-11-18",
        category: "फार्म साहित्य / उपकरणे",
        title: "फिडर व ड्रिंकर",
        amount: 1200,
        paid: 1200,
        payMode: "cash",
        supplier: "कृषी केंद्र",
        note: "रोख",
      },
    ];

    expect(purchaseMonthSummary(d, "2026-11")).toEqual({
      totalMonth: 3000 + 4500 + 350 + 1200,
      feedKg: 100,
      feedTotal: 3000,
      chicksMedTotal: 4500 + 350,
    });

    const rows = purchaseHistoryRows(d);
    expect(rows.map((r) => r.id)).toEqual(["ex1", "ex2", "fp1", "ex3", "fp-prev"]);
    expect(rows[0]).toMatchObject({
      source: "expense",
      category: "पिल्ले",
      payMode: "ऑनलाईन",
      payModeLabel: "ऑनलाईन",
      due: 0,
    });
    expect(rows[1]).toMatchObject({
      source: "expense",
      category: "औषध",
      payMode: "उधारी",
      payModeLabel: "उधारी",
      due: 350,
    });
    expect(rows[2]).toMatchObject({
      source: "feed",
      category: "खाद्य",
      payMode: "उधारी",
      payModeLabel: "रोख + उधारी",
      due: 2000,
    });
    expect(rows[3]).toMatchObject({
      source: "expense",
      category: "इतर",
      payMode: "रोख",
      payModeLabel: "रोख",
    });
  });

  it("builds customer transaction history and Marathi WhatsApp reminder URL", async () => {
    const { customerTransactions, customerWhatsappReminderUrl } = await import("./calc");
    const d = sample();
    d.payments[0] = {
      id: "p1",
      date: "2026-11-22",
      customerId: "c1",
      amount: 150,
      payMode: "bank",
      note: "ऑनलाईन",
    };

    const txs = customerTransactions(d, "c1");
    expect(txs).toHaveLength(2);
    expect(txs[0]).toMatchObject({
      kind: "payment",
      id: "p1",
      balanceDelta: -150,
      payModeLabel: "ऑनलाईन / बँक",
    });
    expect(txs[1]).toMatchObject({
      kind: "sale",
      id: "s1",
      total: 700,
      paid: 200,
      balanceDelta: 500,
    });

    const url = customerWhatsappReminderUrl({
      customerName: "रामू",
      phone: "9876543210",
      pendingAmount: 350,
      farmName: "गावरान फार्म",
      upiId: "farm@upi",
    });
    expect(url.startsWith("https://wa.me/919876543210?text=")).toBe(true);
    const decoded = decodeURIComponent(url.split("text=")[1] ?? "");
    expect(decoded).toContain("रामू");
    expect(decoded).toContain("गावरान फार्म");
    expect(decoded).toContain("₹350");
    expect(decoded).toContain("farm@upi");

    const fallbackUrl = customerWhatsappReminderUrl({
      customerName: "सीता",
      phone: "",
      pendingAmount: 500,
    });
    expect(fallbackUrl.startsWith("https://wa.me/?text=")).toBe(true);
  });

  it("computes monthlyDetailedReportRows and customerPendingUdhaariRows accurately", async () => {
    const { monthlyDetailedReportRows, customerPendingUdhaariRows } = await import("./calc");
    const d = sample();
    const rows = monthlyDetailedReportRows(d, "2026-11");
    expect(rows.map((r) => r.date)).toEqual(["2026-11-19", "2026-11-20", "2026-11-21"]);
    expect(rows[0]).toMatchObject({
      date: "2026-11-19",
      eggsCollected: 0,
      feedUsedKg: 0,
      salesTotal: 0,
      expensesTotal: 15000,
      netProfit: -15000,
    });
    expect(rows[1]).toMatchObject({
      date: "2026-11-20",
      batchLabel: "A",
      eggsCollected: 120,
      feedUsedKg: 40,
      salesTotal: 0,
      expensesTotal: 0,
      netProfit: 0,
    });
    expect(rows[2]).toMatchObject({
      date: "2026-11-21",
      batchLabel: "A, B",
      eggsCollected: 130,
      feedUsedKg: 42,
      salesTotal: 4700,
      expensesTotal: 0,
      netProfit: 4700,
      dayUdhaariAdded: 500,
    });

    const pending = customerPendingUdhaariRows(d);
    expect(pending).toHaveLength(1);
    expect(pending[0]).toMatchObject({ id: "c1", name: "रामू", pendingDue: 350 });
  });

  it("computes 4-step setupChecklist progress accurately", async () => {
    const { setupChecklist } = await import("./calc");
    const empty = emptyFarmData();
    const initial = setupChecklist(empty, "2026-11-21");
    expect(initial.doneCount).toBe(0);
    expect(initial.totalCount).toBe(4);
    expect(initial.allDone).toBe(false);
    expect(initial.items.map((x) => x.done)).toEqual([false, false, false, false]);

    const partial = sample();
    partial.settings.farmName = "सह्याद्री गावरान फार्म";
    const mid = setupChecklist(partial, "2026-11-21");
    expect(mid.doneCount).toBe(4);
    expect(mid.allDone).toBe(true);

    // Without today's daily entry or expenses, only farm_info and first_sale are done
    const partial2 = emptyFarmData();
    partial2.settings.farmType = "अंडी उत्पादन";
    partial2.sales.push({
      id: "s1",
      date: "2026-11-21",
      customerId: "",
      item: "eggs",
      batchId: "",
      qty: 30,
      rate: 7,
      total: 210,
      paid: 210,
      note: "",
    });
    const res2 = setupChecklist(partial2, "2026-11-21");
    expect(res2.doneCount).toBe(2);
    expect(res2.items.find((i) => i.id === "farm_info")?.done).toBe(true);
    expect(res2.items.find((i) => i.id === "daily_entry")?.done).toBe(false);
    expect(res2.items.find((i) => i.id === "first_sale")?.done).toBe(true);
    expect(res2.items.find((i) => i.id === "first_expense")?.done).toBe(false);
  });
});
