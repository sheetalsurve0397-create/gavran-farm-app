import type { FarmData } from "./types";
import { customerLedger, monthReportBreakdown, monthSummary } from "./calc";
import { formatDate, monthKey } from "./dates";
import { fmtKg, fmtNum, fmtRupee } from "./format";

/** Lines drawn on an A4 page. Drawn on a canvas so Marathi text renders correctly. */
type Line = { text: string; right?: string; bold?: boolean; size?: number; gap?: number };

async function savePdf(title: string, lines: Line[], file: string, d: FarmData) {
  const { jsPDF } = await import("jspdf");
  const W = 1240,
    H = 1754,
    M = 90;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) throw new Error("canvas unavailable");
  const farmTitle = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";
  const subParts = [
    d.settings.ownerName?.trim(),
    d.settings.village?.trim(),
    d.settings.phone?.trim() ? `मो. ${d.settings.phone.trim()}` : "",
  ].filter(Boolean);

  g.fillStyle = "#fffdf6";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#1f5a2e";
  g.fillRect(0, 0, W, 200);
  g.fillStyle = "#ffffff";
  let titleSize = 54;
  g.font = `800 ${titleSize}px 'Baloo 2', Mukta, sans-serif`;
  while (titleSize > 32 && g.measureText(farmTitle).width > W - M * 2) {
    titleSize -= 4;
    g.font = `800 ${titleSize}px 'Baloo 2', Mukta, sans-serif`;
  }
  g.fillText(farmTitle, M, 95);
  g.fillStyle = "#ffffff";
  g.font = "500 26px Mukta, sans-serif";
  g.fillText(subParts.join(" · "), M, 145);
  if (d.settings.upiId) g.fillText(`UPI: ${d.settings.upiId}`, M, 178);
  let y = 270;
  g.fillStyle = "#1f2a1f";
  g.font = "700 42px Mukta, sans-serif";
  g.fillText(title, M, y);
  y += 30;
  for (const l of lines) {
    const size = l.size ?? 28;
    y += l.gap ?? size + 22;
    if (y > H - 120) break;
    g.font = `${l.bold ? 700 : 400} ${size}px Mukta, sans-serif`;
    g.fillStyle = "#1f2a1f";
    g.fillText(l.text, M, y);
    if (l.right) {
      g.textAlign = "right";
      g.fillText(l.right, W - M, y);
      g.textAlign = "left";
    }
    if (l.bold) {
      g.strokeStyle = "#d8cfae";
      g.beginPath();
      g.moveTo(M, y + 14);
      g.lineTo(W - M, y + 14);
      g.stroke();
    }
  }
  g.font = "400 22px Mukta, sans-serif";
  g.fillStyle = "#6b6b5a";
  g.fillText(`${farmTitle} · GavRan Farm Smart Tracker`, M, H - 60);
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  pdf.addImage(c.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 595.28, 841.89);
  pdf.save(file);
}

export async function customerBillPdf(d: FarmData, customerId: string) {
  const c = d.customers.find((x) => x.id === customerId);
  if (!c) return;
  const led = customerLedger(d, customerId);
  const farmTitle = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";
  const lines: Line[] = [
    { text: `ग्राहक: ${c.name}`, bold: true },
    { text: `मोबाईल: ${c.phone || "-"}   गाव: ${c.village || "-"}` },
    { text: "तारीख / तपशील", right: "रक्कम", bold: true, gap: 70 },
  ];
  for (const s of d.sales
    .filter((x) => x.customerId === customerId)
    .sort((a, b) => a.date.localeCompare(b.date)))
    lines.push({
      text: `${formatDate(s.date)} · विक्री ${fmtNum(s.qty)} × ${fmtRupee(s.rate)} (जमा ${fmtRupee(s.paid)})`,
      right: fmtRupee(s.total),
    });
  for (const p of d.payments.filter((x) => x.customerId === customerId))
    lines.push({ text: `${formatDate(p.date)} · उधारी वसुली`, right: `− ${fmtRupee(p.amount)}` });
  lines.push({ text: "एकूण बिल", right: fmtRupee(led.total), bold: true, gap: 70 });
  lines.push({ text: "जमा", right: fmtRupee(led.paid) });
  lines.push({ text: "येणे बाकी", right: fmtRupee(led.due), bold: true });
  await savePdf(`ग्राहक बिल · ${farmTitle}`, lines, `bill-${c.name}.pdf`, d);
}

export async function monthlyPdf(d: FarmData, ym: string) {
  const m = monthSummary(d, ym);
  const br = monthReportBreakdown(d, ym);
  const sales = d.sales.filter((s) => monthKey(s.date) === ym);
  const farmTitle = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";
  const lines: Line[] = [
    { text: "महिन्याचा उत्पादन सारांश", bold: true },
    { text: "एकूण अंडी", right: fmtNum(m.eggs) },
    { text: "फुटलेली अंडी", right: fmtNum(m.brokenEggs) },
    { text: "विकलेली अंडी", right: fmtNum(m.eggsSold) },
    { text: "वापरलेले खाद्य", right: fmtKg(m.feedUsedKg) },
    { text: "मृत पक्षी", right: fmtNum(m.mortality) },
    { text: "आर्थिक विभागवार हिशोब", bold: true, gap: 60 },
    { text: "एकूण विक्री", right: fmtRupee(br.salesTotal) },
    { text: "प्रत्यक्ष वसुली (रोख + बँक)", right: fmtRupee(br.actualRecovery) },
    { text: "या महिन्याची उधारी", right: fmtRupee(br.monthCreditDue) },
    { text: "एकूण उधारी बाकी", right: fmtRupee(br.totalPendingCredit) },
    { text: "एकूण खर्च", right: fmtRupee(br.totalExpenses) },
    { text: "निव्वळ नफा / तोटा", right: fmtRupee(br.profit), bold: true },
    { text: "उरलेला स्टॉक", bold: true, gap: 60 },
    { text: "उरलेली विक्रीयोग्य अंडी", right: fmtNum(br.remainingEggs) },
    { text: "उरलेले खाद्य", right: fmtKg(br.remainingFeedKg) },
    { text: "सध्याचे जिवंत पक्षी", right: fmtNum(br.remainingBirds) },
    { text: `विक्री नोंदी (${sales.length})`, bold: true, gap: 60 },
    ...sales.map((s) => ({
      text: `${formatDate(s.date)} · ${d.customers.find((c) => c.id === s.customerId)?.name ?? "रोख"}`,
      right: fmtRupee(s.total),
    })),
  ];
  await savePdf(`मासिक हिशोब · ${ym} · ${farmTitle}`, lines, `report-${ym}.pdf`, d);
}

export type PosBillPayload = {
  billNo: string;
  date: string;
  customerName: string;
  customerPhone: string;
  itemLabel: string;
  qtyLabel: string;
  rateLabel: string;
  total: number;
  paid: number;
  due: number;
  paymentStatusLabel: string;
  note?: string;
};

export async function posBillPdf(d: FarmData, bill: PosBillPayload) {
  const farmTitle = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";
  const lines: Line[] = [
    { text: `बिल क्र.: ${bill.billNo}`, right: `तारीख: ${formatDate(bill.date)}`, bold: true },
    {
      text: `ग्राहक: ${bill.customerName || "रोख ग्राहक"}`,
      right: bill.customerPhone ? `मो.: ${bill.customerPhone}` : "",
    },
    { text: "तपशील", right: "रक्कम", bold: true, gap: 65 },
    {
      text: `${bill.itemLabel} (${bill.qtyLabel} × ${bill.rateLabel})`,
      right: fmtRupee(bill.total),
    },
    { text: `पेमेंट स्थिती: ${bill.paymentStatusLabel}`, right: `जमा: ${fmtRupee(bill.paid)}` },
    { text: "एकूण बिल", right: fmtRupee(bill.total), bold: true, gap: 65 },
    { text: "मिळालेली रक्कम", right: fmtRupee(bill.paid) },
    { text: "उधारी बाकी", right: fmtRupee(bill.due), bold: true },
  ];
  if (bill.note?.trim()) {
    lines.push({ text: `टीप: ${bill.note.trim()}`, gap: 55 });
  }
  lines.push({ text: "धन्यवाद! पुन्हा भेट द्या.", gap: 70 });
  const safeName = (bill.customerName || "cash").replace(/[^\p{L}\p{N}_-]+/gu, "-");
  await savePdf(`विक्री पावती · ${farmTitle}`, lines, `bill-${bill.billNo}-${safeName}.pdf`, d);
}
