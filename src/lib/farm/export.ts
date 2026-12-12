import { customerBalance, inferPayMode } from "./calc";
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
