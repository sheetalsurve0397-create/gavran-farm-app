import {
  customerBalance,
  customerPendingUdhaariRows,
  inferPayMode,
  monthReportBreakdown,
  monthSummary,
  monthlyDetailedReportRows,
} from "./calc";
import { formatDate, shortMarathiMonth } from "./dates";
import { SALE_ITEM_LABELS, type FarmData } from "./types";

function esc(value: string | number | undefined): string {
  const s = value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function row(cells: (string | number | undefined)[]): string {
  return cells.map(esc).join(",");
}

const modeLabel = (mode: "cash" | "bank") => (mode === "bank" ? "बँक / UPI" : "रोख");

/** Full UTF-8 BOM CSV export of every record table for Excel / Google Sheets backup. */
export function exportFarmCsv(d: FarmData): string {
  const batchName = (id: string) => d.batches.find((b) => b.id === id)?.name ?? "";
  const customerName = (id: string) => d.customers.find((c) => c.id === id)?.name ?? "रोख ग्राहक";

  const lines: string[] = [
    row([
      "विभाग",
      "तारीख",
      "नाव / तपशील",
      "प्रकार / बॅच",
      "संख्या / प्रमाण",
      "दर (₹)",
      "एकूण रक्कम (₹)",
      "मिळालेली / दिलेली रक्कम (₹)",
      "बाकी (₹)",
      "पेमेंट माध्यम",
      "टीप",
    ]),
  ];

  for (const b of d.batches) {
    lines.push(
      row([
        "बॅच",
        b.startDate,
        b.name,
        `${b.breed} (${b.status === "completed" ? "पूर्ण" : "सुरू"})`,
        `${b.birdCount} पक्षी`,
        "",
        b.purchaseCost ?? 0,
        b.purchaseCost ?? 0,
        0,
        "",
        b.note,
      ]),
    );
  }

  for (const e of d.daily) {
    lines.push(
      row([
        "रोजची नोंद",
        e.date,
        `अंडी: ${e.eggs} (फुटलेली: ${e.brokenEggs}, घरगुती: ${e.homeEggs ?? 0})`,
        batchName(e.batchId) || (e.feedType ?? ""),
        `खाद्य: ${e.feedUsedKg} किलो · मृत्यू: ${e.mortality}`,
        "",
        "",
        "",
        "",
        "",
        e.note,
      ]),
    );
  }

  for (const s of d.sales) {
    const mode = inferPayMode(s.payMode, s.note);
    lines.push(
      row([
        "विक्री",
        s.date,
        customerName(s.customerId),
        `${SALE_ITEM_LABELS[s.item]}${s.batchId ? ` (${batchName(s.batchId)})` : ""}`,
        s.qty,
        s.rate,
        s.total,
        s.paid,
        Math.max(0, s.total - s.paid),
        modeLabel(mode),
        s.note,
      ]),
    );
  }

  for (const p of d.payments) {
    const mode = inferPayMode(p.payMode, p.note);
    lines.push(
      row([
        "उधारी वसुली",
        p.date,
        customerName(p.customerId),
        "ग्राहक जमा",
        "",
        "",
        "",
        p.amount,
        "",
        modeLabel(mode),
        p.note,
      ]),
    );
  }

  for (const c of d.customers) {
    lines.push(
      row(["ग्राहक", "", c.name, c.village, c.phone, "", "", "", customerBalance(d, c.id), "", ""]),
    );
  }

  for (const fp of d.feedPurchases) {
    const paid = fp.paid ?? fp.total;
    const mode = inferPayMode(fp.payMode);
    lines.push(
      row([
        "खाद्य खरेदी",
        fp.date,
        fp.supplier || "पुरवठादार",
        fp.feedType,
        `${fp.qtyKg} किलो`,
        fp.ratePerKg,
        fp.total,
        paid,
        Math.max(0, fp.total - paid),
        modeLabel(mode),
        "",
      ]),
    );
  }

  for (const ex of d.expenses ?? []) {
    const mode = inferPayMode(ex.payMode, ex.note, ex.category);
    lines.push(
      row([
        "खर्च",
        ex.date,
        ex.title,
        `${ex.category}${ex.supplier ? ` · ${ex.supplier}` : ""}`,
        "",
        "",
        ex.amount,
        ex.paid,
        Math.max(0, ex.amount - ex.paid),
        modeLabel(mode),
        ex.note,
      ]),
    );
  }

  for (const sp of d.supplierPayments ?? []) {
    const mode = inferPayMode(sp.payMode, sp.note);
    lines.push(
      row([
        "पुरवठादार पेमेंट",
        sp.date,
        sp.supplier,
        "देणे जमा",
        "",
        "",
        "",
        sp.amount,
        "",
        modeLabel(mode),
        sp.note,
      ]),
    );
  }

  for (const v of d.vaccines) {
    lines.push(
      row([
        "लसीकरण",
        v.dueDate,
        v.name,
        batchName(v.batchId),
        v.doneDate ? `दिली: ${v.doneDate}` : "बाकी",
        "",
        "",
        "",
        "",
        "",
        v.note,
      ]),
    );
  }

  for (const t of d.tasks ?? []) {
    lines.push(
      row([
        "काम",
        t.dueDate,
        t.title,
        t.doneDate ? `पूर्ण: ${t.doneDate}` : "बाकी",
        "",
        "",
        "",
        "",
        "",
        "",
        t.note,
      ]),
    );
  }

  for (const h of d.hatches) {
    lines.push(
      row([
        "हॅचरी",
        h.setDate,
        h.status === "completed" ? (h.hatchDate ? `पूर्ण (${h.hatchDate})` : "पूर्ण") : "इनक्युबेटरमध्ये सुरू",
        "हॅचरी बॅच",
        `अंडी: ${h.eggsSet} · पिल्ले: ${h.hatched}`,
        "",
        "",
        "",
        "",
        "",
        h.note,
      ]),
    );
  }

  for (const t of d.transfers ?? []) {
    const typeLabel =
      t.type === "dispatch"
        ? "पक्षी / अंडी रवानगी"
        : t.type === "shed"
          ? "शेड / बॅच बदल"
          : "रोख ↔ बँक ट्रान्स्फर";
    const qtyCell =
      t.type === "cash_bank"
        ? `₹${t.amount ?? 0}`
        : `${t.qty} ${t.unit === "trays" ? "ट्रे" : "पक्षी"}${
            t.avgWeightKg ? ` (${t.avgWeightKg} कि./पक्षी)` : ""
          }`;
    lines.push(
      row([
        "ट्रान्स्फर",
        t.date,
        t.destination,
        t.batchId ? `${typeLabel} (${batchName(t.batchId)})` : typeLabel,
        qtyCell,
        "",
        t.amount ?? "",
        "",
        "",
        t.cashDirection === "cash_to_bank"
          ? "रोख → बँक"
          : t.cashDirection === "bank_to_cash"
            ? "बँक → रोख"
            : "",
        t.note,
      ]),
    );
  }

  return "\uFEFF" + lines.join("\n");
}

export function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Well-formatted monthly CSV report with GavRan Farm header and all KPI columns. */
export function exportMonthlyReportCsv(d: FarmData, ym: string): string {
  const farmTitle = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";
  const monthLabel = shortMarathiMonth(ym, "mr");
  const m = monthSummary(d, ym);
  const br = monthReportBreakdown(d, ym);
  const dailyRows = monthlyDetailedReportRows(d, ym);
  const pendingCustomers = customerPendingUdhaariRows(d);

  const lines: string[] = [
    row(["GavRan Farm · Smart Tracker — मासिक अहवाल"]),
    row(["फार्मचे नाव", farmTitle, "महिना", monthLabel, "मोबाईल", d.settings.phone || ""]),
    row([]),
    row([
      "एकूण अंडी",
      m.eggs,
      "वापरलेले खाद्य (किलो)",
      m.feedUsedKg,
      "एकूण विक्री (₹)",
      br.salesTotal,
      "एकूण खर्च (₹)",
      br.totalExpenses,
    ]),
    row([
      "निव्वळ नफा (₹)",
      br.profit,
      "प्रत्यक्ष वसुली (₹)",
      br.actualRecovery,
      "या महिन्याची उधारी (₹)",
      br.monthCreditDue,
      "एकूण बाकी ग्राहक उधारी (₹)",
      br.totalPendingCredit,
    ]),
    row([]),
    row([
      "तारीख (Date)",
      "बॅच (Batch)",
      "मिळालेली अंडी (Eggs Collected)",
      "वापरलेले खाद्य किलो (Feed Used)",
      "विक्री ₹ (Sales)",
      "खर्च ₹ (Expenses)",
      "निव्वळ नफा ₹ (Net Profit)",
      "नवीन उधारी / बाकी ₹ (Udhaari)",
    ]),
  ];

  for (const r of dailyRows) {
    lines.push(
      row([
        formatDate(r.date),
        r.batchLabel,
        r.eggsCollected,
        r.feedUsedKg,
        r.salesTotal,
        r.expensesTotal,
        r.netProfit,
        r.dayUdhaariAdded,
      ]),
    );
  }

  lines.push(
    row([
      "एकूण (Total)",
      `${d.batches.length} बॅच`,
      m.eggs,
      m.feedUsedKg,
      br.salesTotal,
      br.totalExpenses,
      br.profit,
      br.totalPendingCredit,
    ]),
  );

  if (pendingCustomers.length > 0) {
    lines.push(row([]));
    lines.push(row(["बाकी ग्राहक उधारी (Pending Customer Udhaari)"]));
    lines.push(row(["ग्राहकाचे नाव", "गाव", "मोबाईल", "बाकी उधारी (₹)"]));
    for (const c of pendingCustomers) {
      lines.push(row([c.name, c.village, c.phone, c.pendingDue]));
    }
  }

  return "\uFEFF" + lines.join("\n");
}

export function downloadMonthlyCsv(d: FarmData, ym: string) {
  downloadTextFile(
    `gavranfarm-report-${ym}.csv`,
    exportMonthlyReportCsv(d, ym),
    "text/csv;charset=utf-8",
  );
}

/** Generates a formatted 2-sheet Excel (.xlsx) report containing GavRan Farm header, daily breakdown, and pending customer udhaari. */
export async function downloadMonthlyExcel(d: FarmData, ym: string) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  type RowCells = Parameters<typeof writeXlsxFile>[0] extends (infer S)[]
    ? S extends { data: infer R }
      ? R extends (infer X)[]
        ? X
        : never
      : never
    : never;

  const farmTitle = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";
  const monthLabel = shortMarathiMonth(ym, "mr");
  const m = monthSummary(d, ym);
  const br = monthReportBreakdown(d, ym);
  const dailyRows = monthlyDetailedReportRows(d, ym);
  const pendingCustomers = customerPendingUdhaariRows(d);

  const reportData: RowCells[] = [
    [
      {
        value: `GavRan Farm · Smart Tracker — ${farmTitle}`,
        fontWeight: "bold",
        fontSize: 14,
        backgroundColor: "#133B2E",
        textColor: "#F2C45A",
        columnSpan: 8,
        height: 28,
        alignVertical: "center",
      },
    ],
    [
      {
        value: `मासिक अहवाल: ${monthLabel} (${ym})${d.settings.village ? ` · ${d.settings.village}` : ""}${d.settings.phone ? ` · मो. ${d.settings.phone}` : ""}`,
        fontWeight: "bold",
        fontSize: 10,
        backgroundColor: "#EBF4EE",
        textColor: "#133B2E",
        columnSpan: 8,
        height: 22,
        alignVertical: "center",
      },
    ],
    [],
    [
      { value: "एकूण अंडी", fontWeight: "bold", backgroundColor: "#F8F4E8" },
      { value: m.eggs, type: Number, fontWeight: "bold", backgroundColor: "#F8F4E8" },
      { value: "खाद्य वापर (किलो)", fontWeight: "bold", backgroundColor: "#F8F4E8" },
      { value: m.feedUsedKg, type: Number, fontWeight: "bold", backgroundColor: "#F8F4E8" },
      { value: "एकूण विक्री (₹)", fontWeight: "bold", backgroundColor: "#F8F4E8" },
      { value: br.salesTotal, type: Number, fontWeight: "bold", backgroundColor: "#F8F4E8" },
      { value: "एकूण खर्च (₹)", fontWeight: "bold", backgroundColor: "#F8F4E8" },
      { value: br.totalExpenses, type: Number, fontWeight: "bold", backgroundColor: "#F8F4E8" },
    ],
    [
      { value: "निव्वळ नफा (₹)", fontWeight: "bold", backgroundColor: "#F8F4E8" },
      {
        value: br.profit,
        type: Number,
        fontWeight: "bold",
        backgroundColor: "#F8F4E8",
        textColor: br.profit >= 0 ? "#133B2E" : "#B91C1C",
      },
      { value: "प्रत्यक्ष वसुली (₹)", fontWeight: "bold", backgroundColor: "#F8F4E8" },
      { value: br.actualRecovery, type: Number, fontWeight: "bold", backgroundColor: "#F8F4E8" },
      { value: "महिन्याची उधारी (₹)", fontWeight: "bold", backgroundColor: "#F8F4E8" },
      { value: br.monthCreditDue, type: Number, fontWeight: "bold", backgroundColor: "#F8F4E8" },
      { value: "एकूण बाकी ग्राहक उधारी (₹)", fontWeight: "bold", backgroundColor: "#FDECEC" },
      {
        value: br.totalPendingCredit,
        type: Number,
        fontWeight: "bold",
        backgroundColor: "#FDECEC",
        textColor: "#B91C1C",
      },
    ],
    [],
    [
      "तारीख (Date)",
      "बॅच (Batch)",
      "मिळालेली अंडी (Eggs)",
      "खाद्य वापर किलो (Feed Used)",
      "विक्री ₹ (Sales)",
      "खर्च ₹ (Expenses)",
      "निव्वळ नफा ₹ (Net Profit)",
      "नवीन उधारी ₹ (Udhaari)",
    ].map((label) => ({
      value: label,
      fontWeight: "bold" as const,
      backgroundColor: "#133B2E",
      textColor: "#FFFFFF",
      borderColor: "#0D2920",
      borderStyle: "thin" as const,
      align: "center" as const,
      height: 24,
      alignVertical: "center" as const,
    })),
  ];

  for (const r of dailyRows) {
    reportData.push([
      { value: formatDate(r.date), borderColor: "#D8D1C0", borderStyle: "thin" },
      { value: r.batchLabel, borderColor: "#D8D1C0", borderStyle: "thin" },
      { value: r.eggsCollected, type: Number, borderColor: "#D8D1C0", borderStyle: "thin" },
      { value: r.feedUsedKg, type: Number, borderColor: "#D8D1C0", borderStyle: "thin" },
      { value: r.salesTotal, type: Number, borderColor: "#D8D1C0", borderStyle: "thin" },
      { value: r.expensesTotal, type: Number, borderColor: "#D8D1C0", borderStyle: "thin" },
      {
        value: r.netProfit,
        type: Number,
        fontWeight: "bold",
        textColor: r.netProfit >= 0 ? "#133B2E" : "#B91C1C",
        borderColor: "#D8D1C0",
        borderStyle: "thin",
      },
      {
        value: r.dayUdhaariAdded,
        type: Number,
        textColor: r.dayUdhaariAdded > 0 ? "#B91C1C" : "#1F2A1F",
        borderColor: "#D8D1C0",
        borderStyle: "thin",
      },
    ]);
  }

  reportData.push([
    {
      value: "एकूण / शिल्लक",
      fontWeight: "bold",
      backgroundColor: "#EFE9D6",
      borderColor: "#133B2E",
      borderStyle: "thin",
    },
    {
      value: `${d.batches.length} बॅच`,
      fontWeight: "bold",
      backgroundColor: "#EFE9D6",
      borderColor: "#133B2E",
      borderStyle: "thin",
    },
    {
      value: m.eggs,
      type: Number,
      fontWeight: "bold",
      backgroundColor: "#EFE9D6",
      borderColor: "#133B2E",
      borderStyle: "thin",
    },
    {
      value: m.feedUsedKg,
      type: Number,
      fontWeight: "bold",
      backgroundColor: "#EFE9D6",
      borderColor: "#133B2E",
      borderStyle: "thin",
    },
    {
      value: br.salesTotal,
      type: Number,
      fontWeight: "bold",
      backgroundColor: "#EFE9D6",
      borderColor: "#133B2E",
      borderStyle: "thin",
    },
    {
      value: br.totalExpenses,
      type: Number,
      fontWeight: "bold",
      backgroundColor: "#EFE9D6",
      borderColor: "#133B2E",
      borderStyle: "thin",
    },
    {
      value: br.profit,
      type: Number,
      fontWeight: "bold",
      backgroundColor: "#EFE9D6",
      textColor: br.profit >= 0 ? "#133B2E" : "#B91C1C",
      borderColor: "#133B2E",
      borderStyle: "thin",
    },
    {
      value: br.totalPendingCredit,
      type: Number,
      fontWeight: "bold",
      backgroundColor: "#FDECEC",
      textColor: "#B91C1C",
      borderColor: "#133B2E",
      borderStyle: "thin",
    },
  ]);

  const udhaariData: RowCells[] = [
    [
      {
        value: `GavRan Farm · ${farmTitle} — बाकी ग्राहक उधारी यादी`,
        fontWeight: "bold",
        fontSize: 13,
        backgroundColor: "#133B2E",
        textColor: "#F2C45A",
        columnSpan: 4,
        height: 26,
        alignVertical: "center",
      },
    ],
    [],
    ["ग्राहकाचे नाव", "गाव", "मोबाईल नंबर", "बाकी उधारी (₹)"].map((label) => ({
      value: label,
      fontWeight: "bold" as const,
      backgroundColor: "#133B2E",
      textColor: "#FFFFFF",
      height: 22,
      alignVertical: "center" as const,
    })),
  ];

  if (pendingCustomers.length === 0) {
    udhaariData.push([{ value: "सध्या कोणत्याही ग्राहकाची उधारी बाकी नाही.", columnSpan: 4 }]);
  } else {
    for (const c of pendingCustomers) {
      udhaariData.push([
        { value: c.name, borderColor: "#D8D1C0", borderStyle: "thin" },
        { value: c.village || "-", borderColor: "#D8D1C0", borderStyle: "thin" },
        { value: c.phone || "-", borderColor: "#D8D1C0", borderStyle: "thin" },
        {
          value: c.pendingDue,
          type: Number,
          fontWeight: "bold",
          textColor: "#B91C1C",
          borderColor: "#D8D1C0",
          borderStyle: "thin",
        },
      ]);
    }
    udhaariData.push([
      {
        value: "एकूण ग्राहक उधारी बाकी",
        fontWeight: "bold",
        backgroundColor: "#FDECEC",
        columnSpan: 3,
      },
      null,
      null,
      {
        value: br.totalPendingCredit,
        type: Number,
        fontWeight: "bold",
        backgroundColor: "#FDECEC",
        textColor: "#B91C1C",
      },
    ]);
  }

  await writeXlsxFile([
    {
      sheet: "मासिक अहवाल",
      data: reportData,
      columns: [
        { width: 16 },
        { width: 24 },
        { width: 18 },
        { width: 20 },
        { width: 16 },
        { width: 16 },
        { width: 18 },
        { width: 22 },
      ],
    },
    {
      sheet: "ग्राहक उधारी",
      data: udhaariData,
      columns: [{ width: 26 }, { width: 20 }, { width: 18 }, { width: 20 }],
    },
  ]).toFile(`gavranfarm-report-${ym}.xlsx`);
}
