import { addDays, daysBetween, monthKey } from "./dates";
import { fmtKg, fmtNum, fmtRupee } from "./format";
import {
  DEFAULT_SETTINGS,
  SALE_ITEM_LABELS,
  SALE_ITEM_UNITS,
  type FarmData,
  type FarmOrder,
  type OrderItemKind,
  type OrderUnit,
  type PayMode,
  type VaccineDose,
} from "./types";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Birds placed minus deaths, birds sold, and birds dispatched out of the farm */
export function totalBirds(d: FarmData): number {
  const dispatchedBirds = sum(
    (d.transfers ?? [])
      .filter((t) => t.type === "dispatch" && (t.unit ?? "birds") === "birds")
      .map((t) => t.qty),
  );
  return (
    (d.settings.looseBirds ?? 0) +
    sum(d.batches.map((b) => b.birdCount)) -
    sum(d.daily.map((e) => e.mortality)) -
    sum(d.sales.filter((s) => s.item === "birds").map((s) => s.qty)) -
    dispatchedBirds
  );
}

export function batchBirds(d: FarmData, batchId: string): number {
  const b = d.batches.find((x) => x.id === batchId);
  if (!b) return 0;
  const transfers = d.transfers ?? [];
  const dispatched = sum(
    transfers
      .filter(
        (t) => t.type === "dispatch" && t.batchId === batchId && (t.unit ?? "birds") === "birds",
      )
      .map((t) => t.qty),
  );
  const shedOut = sum(
    transfers.filter((t) => t.type === "shed" && t.batchId === batchId).map((t) => t.qty),
  );
  const shedIn = sum(
    transfers.filter((t) => t.type === "shed" && t.toBatchId === batchId).map((t) => t.qty),
  );
  return (
    b.birdCount -
    sum(d.daily.filter((e) => e.batchId === batchId).map((e) => e.mortality)) -
    sum(d.sales.filter((s) => s.item === "birds" && s.batchId === batchId).map((s) => s.qty)) -
    dispatched -
    shedOut +
    shedIn
  );
}

export function batchAgeDays(startDate: string, ageAtStartDays: number, today: string): number {
  return ageAtStartDays + daysBetween(startDate, today);
}

export function eggsOn(d: FarmData, date: string): number {
  return sum(d.daily.filter((e) => e.date === date).map((e) => e.eggs));
}

export function brokenOn(d: FarmData, date: string): number {
  return sum(d.daily.filter((e) => e.date === date).map((e) => e.brokenEggs));
}

/** Good eggs collected (total minus broken and home use) minus eggs sold, dispatched trays, and hatchery set */
export function eggStock(d: FarmData): number {
  const dispatchedEggs = sum(
    (d.transfers ?? [])
      .filter((t) => t.type === "dispatch" && t.unit === "trays")
      .map((t) => t.qty * 30),
  );
  return (
    sum(d.daily.map((e) => e.eggs - e.brokenEggs - (e.homeEggs ?? 0))) -
    sum(d.sales.filter((s) => s.item === "eggs").map((s) => s.qty)) -
    dispatchedEggs -
    sum(d.hatches.map((h) => h.eggsSet))
  );
}

/** Feed bought minus feed used, in kg */
export function feedStock(d: FarmData): number {
  return sum(d.feedPurchases.map((p) => p.qtyKg)) - sum(d.daily.map((e) => e.feedUsedKg));
}

/** Unpaid part of all sales minus payments received later */
export function pendingCredit(d: FarmData): number {
  return sum(d.sales.map((s) => s.total - s.paid)) - sum(d.payments.map((p) => p.amount));
}

export function customerBalance(d: FarmData, customerId: string): number {
  return (
    sum(d.sales.filter((s) => s.customerId === customerId).map((s) => s.total - s.paid)) -
    sum(d.payments.filter((p) => p.customerId === customerId).map((p) => p.amount))
  );
}

export type VaccineStatus = "done" | "overdue" | "today" | "soon" | "later";

export function vaccineStatus(v: VaccineDose, today: string, soonDays = 3): VaccineStatus {
  if (v.doneDate) return "done";
  const diff = daysBetween(today, v.dueDate);
  if (diff < 0) return "overdue";
  if (diff === 0) return "today";
  if (diff <= soonDays) return "soon";
  return "later";
}

/** Pending doses that are overdue, due today or due within soonDays, earliest first */
export function upcomingVaccines(d: FarmData, today: string, soonDays = 3): VaccineDose[] {
  return d.vaccines
    .filter((v) => {
      const s = vaccineStatus(v, today, soonDays);
      return s === "overdue" || s === "today" || s === "soon";
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function monthSummary(d: FarmData, ym: string) {
  const inMonth = <T extends { date: string }>(xs: T[]) =>
    xs.filter((x) => monthKey(x.date) === ym);
  const daily = inMonth(d.daily);
  const sales = inMonth(d.sales);
  const purchases = inMonth(d.feedPurchases);
  const extraExpenses = inMonth(d.expenses ?? []);
  const payments = inMonth(d.payments);
  return {
    eggs: sum(daily.map((e) => e.eggs)),
    brokenEggs: sum(daily.map((e) => e.brokenEggs)),
    feedUsedKg: sum(daily.map((e) => e.feedUsedKg)),
    mortality: sum(daily.map((e) => e.mortality)),
    salesTotal: sum(sales.map((s) => s.total)),
    cashReceived: sum(sales.map((s) => s.paid)) + sum(payments.map((p) => p.amount)),
    eggsSold: sum(sales.filter((s) => s.item === "eggs").map((s) => s.qty)),
    feedBoughtKg: sum(purchases.map((p) => p.qtyKg)),
    feedCost: sum(purchases.map((p) => p.total)) + sum(extraExpenses.map((e) => e.amount)),
  };
}

export function lastNDaysEggs(d: FarmData, today: string, n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(today, i - (n - 1));
    return { date, eggs: eggsOn(d, date) };
  });
}

/** Sale revenue less recorded feed, batch purchase, and general expenses (not cash flow). */
export function accountingSummary(d: FarmData, ym?: string) {
  const sales = d.sales.filter((x) => !ym || monthKey(x.date) === ym);
  const feed = d.feedPurchases.filter((x) => !ym || monthKey(x.date) === ym);
  const batches = d.batches.filter((x) => !ym || monthKey(x.startDate) === ym);
  const extraExpenses = (d.expenses ?? []).filter((x) => !ym || monthKey(x.date) === ym);
  const revenue = sum(sales.map((x) => x.total));
  const expenses =
    sum(feed.map((x) => x.total)) +
    sum(batches.map((x) => x.purchaseCost ?? 0)) +
    sum(extraExpenses.map((x) => x.amount));
  return { revenue, expenses, profit: revenue - expenses };
}

export function salesOn(d: FarmData, date: string): number {
  return sum(d.sales.filter((s) => s.date === date).map((s) => s.total));
}

export function expensesOn(d: FarmData, date: string): number {
  return (
    sum(d.feedPurchases.filter((p) => p.date === date).map((p) => p.total)) +
    sum((d.expenses ?? []).filter((e) => e.date === date).map((e) => e.amount)) +
    sum(d.batches.filter((b) => b.startDate === date).map((b) => b.purchaseCost ?? 0))
  );
}

export function todayProfit(d: FarmData, date: string): number {
  return salesOn(d, date) - expensesOn(d, date);
}

/** Unpaid feed purchases + unpaid expenses - supplier payments */
export function pendingPayable(d: FarmData): number {
  const feedDue = sum(d.feedPurchases.map((p) => Math.max(0, p.total - (p.paid ?? p.total))));
  const expDue = sum((d.expenses ?? []).map((e) => Math.max(0, e.amount - e.paid)));
  const paidLater = sum((d.supplierPayments ?? []).map((sp) => sp.amount));
  return Math.max(0, feedDue + expDue - paidLater);
}

export function supplierLedgers(d: FarmData) {
  const map = new Map<string, { supplier: string; total: number; paid: number }>();
  const touch = (rawName: string, total: number, paid: number) => {
    const supplier = rawName.trim() || "इतर पुरवठादार";
    const prev = map.get(supplier) ?? { supplier, total: 0, paid: 0 };
    map.set(supplier, { supplier, total: prev.total + total, paid: prev.paid + paid });
  };
  for (const p of d.feedPurchases) {
    if (p.supplier.trim() || (p.paid ?? p.total) < p.total) {
      touch(p.supplier, p.total, p.paid ?? p.total);
    }
  }
  for (const e of d.expenses ?? []) {
    if (e.supplier.trim() || e.paid < e.amount) {
      touch(e.supplier, e.amount, e.paid);
    }
  }
  for (const sp of d.supplierPayments ?? []) {
    touch(sp.supplier, 0, sp.amount);
  }
  return Array.from(map.values())
    .map((x) => ({ ...x, due: Math.max(0, x.total - x.paid) }))
    .sort((a, b) => b.due - a.due || b.total - a.total);
}

export type UnifiedTask =
  | { kind: "task"; id: string; title: string; dueDate: string; doneDate: string; note: string }
  | {
      kind: "vaccine";
      id: string;
      title: string;
      batchId: string;
      dueDate: string;
      doneDate: string;
      note: string;
    };

export function pendingTasks(d: FarmData, today: string, soonDays = 3): UnifiedTask[] {
  const cutoff = addDays(today, soonDays);
  const custom: UnifiedTask[] = (d.tasks ?? [])
    .filter((t) => !t.doneDate && t.dueDate <= cutoff)
    .map((t) => ({
      kind: "task",
      id: t.id,
      title: t.title,
      dueDate: t.dueDate,
      doneDate: t.doneDate,
      note: t.note,
    }));
  const vaccines: UnifiedTask[] = upcomingVaccines(d, today, soonDays).map((v) => ({
    kind: "vaccine",
    id: v.id,
    title: v.name,
    batchId: v.batchId,
    dueDate: v.dueDate,
    doneDate: v.doneDate,
    note: v.note,
  }));
  return [...custom, ...vaccines].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function customerLedger(d: FarmData, customerId: string) {
  const sales = d.sales.filter((s) => s.customerId === customerId);
  const total = sum(sales.map((s) => s.total));
  const paid =
    sum(sales.map((s) => s.paid)) +
    sum(d.payments.filter((p) => p.customerId === customerId).map((p) => p.amount));
  return { total, paid, due: total - paid };
}

export function customerCreditSummary(d: FarmData, customerId: string) {
  const sales = d.sales.filter((s) => s.customerId === customerId);
  const payments = d.payments.filter((p) => p.customerId === customerId);
  const totalSales = sum(sales.map((s) => s.total));
  const paidAtSale = sum(sales.map((s) => s.paid));
  const creditTaken = sum(sales.map((s) => Math.max(0, s.total - s.paid)));
  const recovered = sum(payments.map((p) => p.amount));
  const paidTotal = paidAtSale + recovered;
  const due = Math.max(0, totalSales - paidTotal);
  return { totalSales, creditTaken, paidAtSale, recovered, paidTotal, due };
}

export type CustomerTransactionRow = {
  key: string;
  kind: "sale" | "payment";
  id: string;
  date: string;
  title: string;
  total: number;
  paid: number;
  balanceDelta: number;
  payModeLabel: string;
  note: string;
};

export function customerTransactions(d: FarmData, customerId: string): CustomerTransactionRow[] {
  const salesRows: CustomerTransactionRow[] = d.sales
    .filter((s) => s.customerId === customerId)
    .map((s) => {
      const mode = inferPayMode(s.payMode, s.note);
      const itemLabel = s.itemLabel?.trim() || SALE_ITEM_LABELS[s.item];
      const qtyStr =
        s.unitQty && s.unitLabel
          ? `${fmtNum(s.unitQty)} ${s.unitLabel} × ₹${fmtNum(s.unitRate ?? s.rate)}`
          : `${fmtNum(s.qty)} ${SALE_ITEM_UNITS[s.item]} × ₹${fmtNum(s.rate)}`;
      return {
        key: `sale-${s.id}`,
        kind: "sale",
        id: s.id,
        date: s.date,
        title: `${itemLabel} · ${qtyStr}`,
        total: s.total,
        paid: s.paid,
        balanceDelta: s.total - s.paid,
        payModeLabel: mode === "bank" ? "ऑनलाईन / बँक" : "रोख",
        note: s.note.trim(),
      };
    });

  const paymentRows: CustomerTransactionRow[] = d.payments
    .filter((p) => p.customerId === customerId)
    .map((p) => {
      const mode = inferPayMode(p.payMode, p.note);
      return {
        key: `pay-${p.id}`,
        kind: "payment",
        id: p.id,
        date: p.date,
        title: "उधारी वसुली (जमा)",
        total: 0,
        paid: p.amount,
        balanceDelta: -p.amount,
        payModeLabel: mode === "bank" ? "ऑनलाईन / बँक" : "रोख",
        note: p.note.trim(),
      };
    });

  return [...salesRows, ...paymentRows].sort((a, b) => b.date.localeCompare(a.date));
}

export function normalizeWaPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  return "";
}

export function customerWhatsappReminderUrl(opts: {
  customerName: string;
  phone: string;
  pendingAmount: number;
  farmName?: string;
  upiId?: string;
}): string {
  const farmLabel = opts.farmName?.trim() || "माझा पोल्ट्री फार्म";
  const upi = opts.upiId?.trim() || "";
  const message = [
    `नमस्कार ${opts.customerName} जी,`,
    `${farmLabel} तर्फे सस्नेह आठवण.`,
    `आपली एकूण ${fmtRupee(opts.pendingAmount)} इतकी उधारी रक्कम येणे बाकी आहे.`,
    upi ? `पेमेंटसाठी UPI ID: ${upi}` : "",
    `कृपया रक्कम जमा करावी ही विनंती. धन्यवाद!`,
  ]
    .filter(Boolean)
    .join("\n");

  const waPhone = normalizeWaPhoneNumber(opts.phone);
  const encoded = encodeURIComponent(message);
  return waPhone ? `https://wa.me/${waPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function inferPayMode(payMode?: PayMode, note?: string, category?: string): PayMode {
  if (payMode === "bank" || payMode === "cash") return payMode;
  const text = `${category ?? ""} ${note ?? ""}`.toLowerCase();
  if (
    text.includes("बँक") ||
    text.includes("upi") ||
    text.includes("ऑनलाइन") ||
    text.includes("फोन पे") ||
    text.includes("फोनपे") ||
    text.includes("bank") ||
    text.includes("gpay")
  ) {
    return "bank";
  }
  return "cash";
}

/** Running cash and bank/UPI balances computed from all recorded inflows and outflows. */
export function cashBankBalances(d: FarmData) {
  let cashBalance = 0;
  let bankBalance = 0;

  const credit = (amt: number, mode: PayMode) => {
    if (mode === "bank") bankBalance += amt;
    else cashBalance += amt;
  };

  for (const s of d.sales) {
    if (s.paid) credit(s.paid, inferPayMode(s.payMode, s.note));
  }
  for (const p of d.payments) {
    if (p.amount) credit(p.amount, inferPayMode(p.payMode, p.note));
  }
  for (const fp of d.feedPurchases) {
    const paid = fp.paid ?? fp.total;
    if (paid) credit(-paid, inferPayMode(fp.payMode));
  }
  for (const e of d.expenses ?? []) {
    if (e.paid) credit(-e.paid, inferPayMode(e.payMode, e.note, e.category));
  }
  for (const sp of d.supplierPayments ?? []) {
    if (sp.amount) credit(-sp.amount, inferPayMode(sp.payMode, sp.note));
  }
  for (const o of d.orders ?? []) {
    if (o.status === "pending" && o.advancePaid > 0) {
      credit(o.advancePaid, inferPayMode(o.payMode, o.note));
    }
  }
  for (const tr of d.transfers ?? []) {
    if (tr.type !== "cash_bank" || !tr.amount) continue;
    if (tr.cashDirection === "cash_to_bank") {
      cashBalance -= tr.amount;
      bankBalance += tr.amount;
    } else if (tr.cashDirection === "bank_to_cash") {
      bankBalance -= tr.amount;
      cashBalance += tr.amount;
    }
  }

  return {
    cashBalance: Math.round(cashBalance * 100) / 100,
    bankBalance: Math.round(bankBalance * 100) / 100,
    totalBalance: Math.round((cashBalance + bankBalance) * 100) / 100,
  };
}
export function batchSummary(d: FarmData, batchId: string) {
  const b = d.batches.find((b) => b.id === batchId);
  const entries = d.daily.filter((e) => e.batchId === batchId);
  const deaths = sum(entries.map((e) => e.mortality));
  const sales = d.sales.filter((s) => s.batchId === batchId);
  return {
    deaths,
    mortalityPct: b?.birdCount ? (deaths / b.birdCount) * 100 : 0,
    feedKg: sum(entries.map((e) => e.feedUsedKg)),
    eggs: sum(entries.map((e) => e.eggs)),
    revenue: sum(sales.map((s) => s.total)),
    paid: sum(sales.map((s) => s.paid)),
    purchaseCost: b?.purchaseCost ?? 0,
  };
}
export const FEED_TYPES = [
  "स्टार्टर",
  "फिनिशर",
  "मका",
  "लेयर खाद्य",
  "ग्रोवर खाद्य",
  "भरड",
  "इतर",
] as const;
function canonicalFeed(t: string) {
  return t === "चिक स्टार्टर" ? "स्टार्टर" : t;
}
export function feedStocks(d: FarmData) {
  const types = Array.from(
    new Set([
      ...FEED_TYPES,
      ...d.feedPurchases.map((p) => canonicalFeed(p.feedType)),
      ...d.daily.map((e) => canonicalFeed(e.feedType ?? "इतर")),
    ]),
  );
  return types.map((type) => {
    const bought = sum(
      d.feedPurchases.filter((p) => canonicalFeed(p.feedType) === type).map((p) => p.qtyKg),
    );
    const used = sum(
      d.daily.filter((e) => canonicalFeed(e.feedType ?? "इतर") === type).map((e) => e.feedUsedKg),
    );
    const remaining = bought - used;
    return {
      type,
      bought,
      used,
      remaining,
      percent: bought > 0 ? Math.max(0, Math.min(100, (remaining / bought) * 100)) : 0,
    };
  });
}
export function eggPeriodSummary(d: FarmData, today: string, n: number) {
  const rows = lastNDaysEggs(d, today, n);
  const eggs = sum(rows.map((r) => r.eggs));
  const birds = totalBirds(d);
  return { rows, eggs, layRate: birds > 0 ? Math.round((eggs / n / birds) * 100) : 0 };
}

export function batchKind(b: { kind?: "meat" | "egg" }): "meat" | "egg" {
  return b.kind ?? "meat";
}
export function isBatchActive(b: { status?: "active" | "completed" }) {
  return b.status !== "completed";
}
export function batchCounts(d: FarmData) {
  const active = d.batches.filter(isBatchActive).length;
  return {
    total: d.batches.length,
    active,
    completed: d.batches.length - active,
    looseBirds: d.settings.looseBirds ?? 0,
  };
}
export function filterBatches<T extends { status?: "active" | "completed" }>(
  list: T[],
  f: "active" | "completed" | "all",
): T[] {
  return f === "all" ? list : list.filter((b) => (f === "active") === isBatchActive(b));
}
export function lastWeightG(b: {
  weights?: { date: string; g: number }[];
  avgWeightG?: number;
}): number | undefined {
  const w = b.weights ?? [];
  return w.at(-1)?.g ?? b.avgWeightG;
}
export function nextVaccine(d: FarmData, batchId: string) {
  return d.vaccines
    .filter((v) => v.batchId === batchId && !v.doneDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
}

/** Incubator totals across all hatch runs; hatched chicks count only after completion */
export function hatchTotals(d: FarmData) {
  return {
    eggsSet: sum(d.hatches.map((h) => h.eggsSet)),
    hatched: sum(d.hatches.filter((h) => h.status !== "incubating").map((h) => h.hatched)),
  };
}

export function incubatingEggs(d: FarmData): number {
  return sum(
    d.hatches
      .filter((h) => h.status === "incubating" || (h.status === undefined && h.hatched === 0))
      .map((h) => h.eggsSet),
  );
}

/** Separated monthly report metrics: sales, actual recovery, credit due, expenses, and current stock. */
export function monthReportBreakdown(d: FarmData, ym: string) {
  const sales = d.sales.filter((x) => !ym || monthKey(x.date) === ym);
  const payments = d.payments.filter((x) => !ym || monthKey(x.date) === ym);
  const feed = d.feedPurchases.filter((x) => !ym || monthKey(x.date) === ym);
  const extraExpenses = (d.expenses ?? []).filter((x) => !ym || monthKey(x.date) === ym);
  const batches = d.batches.filter((x) => !ym || monthKey(x.startDate) === ym);

  const salesTotal = sum(sales.map((s) => s.total));
  const immediatePaid = sum(sales.map((s) => s.paid));
  const creditRecovery = sum(payments.map((p) => p.amount));
  const actualRecovery = immediatePaid + creditRecovery;
  const monthCreditDue = sum(sales.map((s) => Math.max(0, s.total - s.paid)));
  const totalPendingCredit = Math.max(0, pendingCredit(d));

  const feedCost = sum(feed.map((p) => p.total));
  const otherExpenses = sum(extraExpenses.map((e) => e.amount));
  const batchCost = sum(batches.map((b) => b.purchaseCost ?? 0));
  const totalExpenses = feedCost + otherExpenses + batchCost;

  return {
    salesTotal,
    immediatePaid,
    creditRecovery,
    actualRecovery,
    monthCreditDue,
    totalPendingCredit,
    feedCost,
    otherExpenses,
    batchCost,
    totalExpenses,
    profit: salesTotal - totalExpenses,
    remainingEggs: eggStock(d),
    remainingFeedKg: feedStock(d),
    remainingBirds: totalBirds(d),
    incubatingEggs: incubatingEggs(d),
  };
}

export type FcrSummary = {
  feedUsedKg: number;
  eggs: number;
  feedPerDozenKg: number | null;
  feedPerEggG: number | null;
  meatFcr: number | null;
  fcr: number | null;
};

/** Monthly (or overall when ym omitted) Feed Conversion Ratio summary from recorded entries. */
export function monthlyFcr(d: FarmData, ym?: string): FcrSummary {
  const entries = d.daily.filter((e) => !ym || monthKey(e.date) === ym);
  const feedUsedKg = Math.round(sum(entries.map((e) => e.feedUsedKg)) * 100) / 100;
  const eggs = sum(entries.map((e) => e.eggs));
  const feedPerDozenKg = eggs > 0 ? Math.round((feedUsedKg / eggs) * 12 * 100) / 100 : null;
  const feedPerEggG = eggs > 0 ? Math.round((feedUsedKg * 1000) / eggs) : null;

  let meatFeedKg = 0;
  let meatWeightKg = 0;
  for (const b of d.batches) {
    if (batchKind(b) !== "meat") continue;
    const wg = lastWeightG(b);
    if (!wg || wg <= 0) continue;
    const birds = Math.max(0, batchBirds(d, b.id));
    if (birds <= 0) continue;
    const bFeed = sum(entries.filter((e) => e.batchId === b.id).map((e) => e.feedUsedKg));
    if (bFeed > 0) {
      meatFeedKg += bFeed;
      meatWeightKg += (birds * wg) / 1000;
    }
  }
  const meatFcr = meatWeightKg > 0 ? Math.round((meatFeedKg / meatWeightKg) * 100) / 100 : null;
  const eggMassFcr =
    eggs > 0 && feedUsedKg > 0 ? Math.round((feedUsedKg / (eggs * 0.055)) * 100) / 100 : null;
  const fcr = meatFcr ?? eggMassFcr;

  return { feedUsedKg, eggs, feedPerDozenKg, feedPerEggG, meatFcr, fcr };
}

export type PeriodSpan = "today" | "7d" | "month";

/** Period KPIs (today, last 7 days, or current calendar month) for the home dashboard. */
export function periodStats(d: FarmData, today: string, span: PeriodSpan) {
  const daysCount =
    span === "today" ? 1 : span === "7d" ? 7 : Math.max(1, Number(today.slice(8, 10)) || 30);
  const startDate =
    span === "today" ? today : span === "7d" ? addDays(today, -6) : `${today.slice(0, 7)}-01`;
  const inRange = (date: string) => date >= startDate && date <= today;

  const daily = d.daily.filter((e) => inRange(e.date));
  const sales = d.sales.filter((s) => inRange(s.date));
  const feedPurchases = d.feedPurchases.filter((p) => inRange(p.date));
  const extraExpenses = (d.expenses ?? []).filter((e) => inRange(e.date));
  const batches = d.batches.filter((b) => inRange(b.startDate));

  const eggs = sum(daily.map((e) => e.eggs));
  const brokenEggs = sum(daily.map((e) => e.brokenEggs));
  const mortality = sum(daily.map((e) => e.mortality));
  const birds = Math.max(0, totalBirds(d));
  const layRate = birds > 0 ? Math.round((eggs / daysCount / birds) * 100) : 0;

  const eggsSold = sum(sales.filter((s) => s.item === "eggs").map((s) => s.qty));
  const salesTotal = sum(sales.map((s) => s.total));
  const expensesTotal =
    sum(feedPurchases.map((p) => p.total)) +
    sum(extraExpenses.map((e) => e.amount)) +
    sum(batches.map((b) => b.purchaseCost ?? 0));

  return {
    eggs,
    brokenEggs,
    mortality,
    layRate,
    birds,
    eggsSold,
    salesTotal,
    expensesTotal,
    profit: salesTotal - expensesTotal,
  };
}

/** Active meat batch summary for the "मांस" dashboard tab. */
export function meatDashboardStats(d: FarmData) {
  const activeMeat = d.batches.filter((b) => isBatchActive(b) && batchKind(b) === "meat");
  const birds = sum(activeMeat.map((b) => Math.max(0, batchBirds(d, b.id))));
  const placed = sum(activeMeat.map((b) => b.birdCount));
  const deaths = sum(
    d.daily.filter((e) => activeMeat.some((b) => b.id === e.batchId)).map((e) => e.mortality),
  );
  const weights = activeMeat
    .map((b) => lastWeightG(b))
    .filter((g): g is number => typeof g === "number" && g > 0);
  const avgWeightG = weights.length > 0 ? Math.round(sum(weights) / weights.length) : 0;
  const mortalityPct = placed > 0 ? Math.round((deaths / placed) * 1000) / 10 : 0;
  return {
    batchCount: activeMeat.length,
    birds,
    avgWeightG,
    mortalityPct,
  };
}

/** Daily sales vs expenses series for 7-day or 30-day analysis charts. */
export function salesExpenseSeries(d: FarmData, today: string, days: 7 | 30) {
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - (days - 1));
    return {
      date,
      label: date.slice(8),
      sales: salesOn(d, date),
      expenses: expensesOn(d, date),
    };
  });
}

function pctChange(current: number, previous: number): number | null {
  if (previous <= 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

/** Smart 7-day farm pulse comparing current 7 days against the prior 7-day window. */
export function smart7DayPulse(d: FarmData, today: string) {
  const curStart = addDays(today, -6);
  const prevStart = addDays(today, -13);
  const prevEnd = addDays(today, -7);

  const sumWindow = (start: string, end: string) => {
    const inWin = (date: string) => date >= start && date <= end;
    const eggs = sum(d.daily.filter((e) => inWin(e.date)).map((e) => e.eggs));
    const salesWin = d.sales.filter((s) => inWin(s.date));
    const paymentsWin = d.payments.filter((p) => inWin(p.date));
    const salesBilled = sum(salesWin.map((s) => s.total));
    const cashCollected = sum(salesWin.map((s) => s.paid)) + sum(paymentsWin.map((p) => p.amount));
    return { eggs, salesBilled, cashCollected };
  };

  const cur = sumWindow(curStart, today);
  const prev = sumWindow(prevStart, prevEnd);

  return {
    eggs: {
      current: cur.eggs,
      previous: prev.eggs,
      diff: cur.eggs - prev.eggs,
      pct: pctChange(cur.eggs, prev.eggs),
    },
    salesBilled: {
      current: cur.salesBilled,
      previous: prev.salesBilled,
      diff: cur.salesBilled - prev.salesBilled,
      pct: pctChange(cur.salesBilled, prev.salesBilled),
    },
    cashCollected: {
      current: cur.cashCollected,
      previous: prev.cashCollected,
      diff: cur.cashCollected - prev.cashCollected,
      pct: pctChange(cur.cashCollected, prev.cashCollected),
    },
  };
}

/** 7-column monthly summary rows ending at selectedYm (newest first). */
export function monthlyComparisonRows(d: FarmData, selectedYm: string, count = 6) {
  if (!selectedYm) return [];
  const [y0, m0] = selectedYm.split("-").map(Number);
  return Array.from({ length: count }, (_, idx) => {
    const t = new Date(Date.UTC(y0 ?? 2026, (m0 ?? 1) - 1 - idx, 1));
    const ym = `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}`;
    const mSum = monthSummary(d, ym);
    const br = monthReportBreakdown(d, ym);
    return {
      ym,
      eggs: mSum.eggs,
      eggsSold: mSum.eggsSold,
      salesTotal: br.salesTotal,
      expensesTotal: br.totalExpenses,
      net: br.profit,
      feedUsedKg: Math.round(mSum.feedUsedKg * 100) / 100,
    };
  });
}

export function ordersSummary(d: FarmData, today: string) {
  const orders = d.orders ?? [];
  const pending = orders.filter((o) => o.status === "pending");
  const todayDelivery = today ? pending.filter((o) => o.deliveryDate === today).length : 0;
  const advanceTotal = sum(pending.map((o) => o.advancePaid));
  const deliveredCount = orders.length - pending.length;
  return {
    pendingCount: pending.length,
    todayDelivery,
    advanceTotal,
    deliveredCount,
  };
}

export const ORDER_ITEM_LABELS: Record<OrderItemKind, string> = {
  eggs: "अंडी (ट्रे / नग)",
  live_birds: "जिवंत पक्षी (नग / किलो)",
  chicks: "पिल्ले (Chicks)",
  manure: "कोंबडी खत (गोणी)",
};

export function orderUnitLabel(itemKind: OrderItemKind, unit: OrderUnit): string {
  if (unit === "tray") return "ट्रे";
  if (unit === "kg") return "किलो";
  if (unit === "bag") return "गोणी";
  if (itemKind === "chicks") return "पिल्ले";
  if (itemKind === "live_birds") return "पक्षी";
  return "नग";
}

export function sortedOrders(d: FarmData): FarmOrder[] {
  const orders = [...(d.orders ?? [])];
  return orders.sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === "pending" ? -1 : 1;
    }
    if (a.status === "pending") {
      return a.deliveryDate.localeCompare(b.deliveryDate);
    }
    const aDate = a.deliveredDate || a.deliveryDate;
    const bDate = b.deliveredDate || b.deliveryDate;
    return bDate.localeCompare(aDate);
  });
}

export type PurchaseCategoryFilter = "खाद्य" | "पिल्ले" | "औषध" | "इतर";

export function classifyPurchaseCategory(category: string): PurchaseCategoryFilter {
  const c = category.trim();
  if (c === "खाद्य") return "खाद्य";
  if (c.includes("पिल्ले") || c.includes("पक्षी")) return "पिल्ले";
  if (c === "औषध" || c === "लस" || c === "औषध / लस" || c === "हर्बल / आयुर्वेदिक") {
    return "औषध";
  }
  return "इतर";
}

export function purchaseMonthSummary(d: FarmData, ym: string) {
  const inYm = (date: string) => (ym ? monthKey(date) === ym : true);
  const feed = d.feedPurchases.filter((p) => inYm(p.date));
  const exp = (d.expenses ?? []).filter((e) => inYm(e.date));

  const feedExpenseRows = exp.filter((e) => classifyPurchaseCategory(e.category) === "खाद्य");
  const chicksMedRows = exp.filter((e) => {
    const k = classifyPurchaseCategory(e.category);
    return k === "पिल्ले" || k === "औषध";
  });

  const feedKg = sum(feed.map((p) => p.qtyKg));
  const feedTotal = sum(feed.map((p) => p.total)) + sum(feedExpenseRows.map((e) => e.amount));
  const chicksMedTotal = sum(chicksMedRows.map((e) => e.amount));
  const totalMonth = sum(feed.map((p) => p.total)) + sum(exp.map((e) => e.amount));

  return {
    totalMonth,
    feedKg,
    feedTotal,
    chicksMedTotal,
  };
}

export type PurchasePaymentMode = "रोख" | "ऑनलाईन" | "उधारी";

export type PurchaseHistoryRow = {
  key: string;
  source: "feed" | "expense";
  id: string;
  date: string;
  category: PurchaseCategoryFilter;
  rawCategory: string;
  details: string;
  supplier: string;
  amount: number;
  paid: number;
  due: number;
  payMode: PurchasePaymentMode;
  payModeLabel: string;
  note: string;
};

function resolvePurchasePayMode(
  total: number,
  paid: number,
  mode: PayMode,
): { payMode: PurchasePaymentMode; payModeLabel: string; due: number } {
  const safePaid = Math.max(0, Math.min(total, paid));
  const due = Math.max(0, total - safePaid);
  const base: "रोख" | "ऑनलाईन" = mode === "bank" ? "ऑनलाईन" : "रोख";
  if (due > 0) {
    return {
      payMode: "उधारी",
      payModeLabel: safePaid > 0 ? `${base} + उधारी` : "उधारी",
      due,
    };
  }
  return { payMode: base, payModeLabel: base, due: 0 };
}

export function purchaseHistoryRows(d: FarmData): PurchaseHistoryRow[] {
  const feedRows: PurchaseHistoryRow[] = d.feedPurchases.map((fp) => {
    const paid = fp.paid ?? fp.total;
    const mode = inferPayMode(fp.payMode);
    const { payMode, payModeLabel, due } = resolvePurchasePayMode(fp.total, paid, mode);
    const rateInfo = fp.ratePerKg > 0 ? ` (₹${fmtNum(fp.ratePerKg)}/किलो)` : "";
    return {
      key: `feed-${fp.id}`,
      source: "feed",
      id: fp.id,
      date: fp.date,
      category: "खाद्य",
      rawCategory: "खाद्य",
      details: `${fp.feedType} · ${fmtKg(fp.qtyKg)}${rateInfo}`,
      supplier: fp.supplier.trim(),
      amount: fp.total,
      paid: Math.max(0, Math.min(fp.total, paid)),
      due,
      payMode,
      payModeLabel,
      note: "",
    };
  });

  const expenseRows: PurchaseHistoryRow[] = (d.expenses ?? []).map((ex) => {
    const category = classifyPurchaseCategory(ex.category);
    const mode = inferPayMode(ex.payMode, ex.note, ex.category);
    const { payMode, payModeLabel, due } = resolvePurchasePayMode(ex.amount, ex.paid, mode);
    const cleanTitle = ex.title.trim();
    const showRawCat =
      ex.category.trim() !== category &&
      ex.category.trim() !== cleanTitle &&
      !cleanTitle.includes(ex.category.trim());
    const details = cleanTitle
      ? showRawCat
        ? `${cleanTitle} (${ex.category})`
        : cleanTitle
      : ex.category;
    return {
      key: `exp-${ex.id}`,
      source: "expense",
      id: ex.id,
      date: ex.date,
      category,
      rawCategory: ex.category,
      details,
      supplier: ex.supplier.trim(),
      amount: ex.amount,
      paid: Math.max(0, Math.min(ex.amount, ex.paid)),
      due,
      payMode,
      payModeLabel,
      note: ex.note.trim(),
    };
  });

  return [...feedRows, ...expenseRows].sort((a, b) => b.date.localeCompare(a.date));
}

export type MonthlyDetailedReportRow = {
  date: string;
  batchLabel: string;
  eggsCollected: number;
  feedUsedKg: number;
  salesTotal: number;
  expensesTotal: number;
  netProfit: number;
  dayUdhaariAdded: number;
};

/** Date-by-date report rows for a given YYYY-MM month across daily logs, sales, and expenses. */
export function monthlyDetailedReportRows(d: FarmData, ym: string): MonthlyDetailedReportRow[] {
  if (!ym) return [];
  const inYm = (date: string) => monthKey(date) === ym;
  const dateSet = new Set<string>();

  for (const e of d.daily) if (inYm(e.date)) dateSet.add(e.date);
  for (const s of d.sales) if (inYm(s.date)) dateSet.add(s.date);
  for (const p of d.feedPurchases) if (inYm(p.date)) dateSet.add(p.date);
  for (const ex of d.expenses ?? []) if (inYm(ex.date)) dateSet.add(ex.date);
  for (const b of d.batches) {
    if (inYm(b.startDate) && (b.purchaseCost ?? 0) > 0) dateSet.add(b.startDate);
  }

  const batchNameById = new Map(d.batches.map((b) => [b.id, b.name]));
  const dates = Array.from(dateSet).sort((a, b) => a.localeCompare(b));

  return dates.map((date) => {
    const dailyRows = d.daily.filter((e) => e.date === date);
    const salesRows = d.sales.filter((s) => s.date === date);

    const batchNames = new Set<string>();
    for (const e of dailyRows) {
      const name = batchNameById.get(e.batchId);
      if (name) batchNames.add(name);
    }
    for (const s of salesRows) {
      const name = batchNameById.get(s.batchId);
      if (name) batchNames.add(name);
    }
    for (const b of d.batches) {
      if (b.startDate === date && (b.purchaseCost ?? 0) > 0 && b.name) {
        batchNames.add(b.name);
      }
    }

    const eggsCollected = sum(dailyRows.map((e) => e.eggs));
    const feedUsedKg = Math.round(sum(dailyRows.map((e) => e.feedUsedKg)) * 100) / 100;
    const salesTotal = Math.round(sum(salesRows.map((s) => s.total)) * 100) / 100;
    const expensesTotal = Math.round(expensesOn(d, date) * 100) / 100;
    const netProfit = Math.round((salesTotal - expensesTotal) * 100) / 100;
    const dayUdhaariAdded =
      Math.round(sum(salesRows.map((s) => Math.max(0, s.total - s.paid))) * 100) / 100;

    return {
      date,
      batchLabel: batchNames.size > 0 ? Array.from(batchNames).join(", ") : "सर्व / सामान्य",
      eggsCollected,
      feedUsedKg,
      salesTotal,
      expensesTotal,
      netProfit,
      dayUdhaariAdded,
    };
  });
}

export type CustomerPendingUdhaariRow = {
  id: string;
  name: string;
  phone: string;
  village: string;
  pendingDue: number;
};

/** Customers with positive pending udhaari balance, sorted highest balance first. */
export function customerPendingUdhaariRows(d: FarmData): CustomerPendingUdhaariRow[] {
  return d.customers
    .map((c) => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
      village: c.village,
      pendingDue: Math.round(customerBalance(d, c.id) * 100) / 100,
    }))
    .filter((row) => row.pendingDue > 0)
    .sort((a, b) => b.pendingDue - a.pendingDue);
}

export type SetupChecklistId = "farm_info" | "daily_entry" | "first_sale" | "first_expense";

export type SetupChecklistItem = {
  id: SetupChecklistId;
  label: string;
  done: boolean;
};

/** 4-step first-day setup checklist progress computed from farm records. */
export function setupChecklist(d: FarmData, today: string) {
  const farmName = d.settings.farmName.trim();
  const farmInfoDone =
    (farmName.length > 0 && farmName !== DEFAULT_SETTINGS.farmName) ||
    Boolean(d.settings.ownerName.trim()) ||
    Boolean(d.settings.farmType);
  const dailyDone = Boolean(today) && d.daily.some((e) => e.date === today);
  const saleDone = d.sales.length > 0;
  const expenseDone = (d.expenses?.length ?? 0) > 0 || d.feedPurchases.length > 0;

  const items: SetupChecklistItem[] = [
    { id: "farm_info", label: "फार्म माहिती भरा", done: farmInfoDone },
    { id: "daily_entry", label: "आजची रोजची नोंद करा", done: dailyDone },
    { id: "first_sale", label: "पहिली विक्री नोंदवा", done: saleDone },
    { id: "first_expense", label: "पहिला खर्च नोंदवा", done: expenseDone },
  ];
  const doneCount = items.filter((item) => item.done).length;
  return {
    items,
    doneCount,
    totalCount: items.length,
    allDone: doneCount === items.length,
  };
}
