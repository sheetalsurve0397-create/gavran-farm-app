import type { FarmData } from "./types";
import {
  customerLedger,
  customerPendingUdhaariRows,
  monthReportBreakdown,
  monthSummary,
  monthlyDetailedReportRows,
} from "./calc";
import { formatDate, shortMarathiMonth } from "./dates";
import { fmtKg, fmtNum, fmtRupee } from "./format";

/** Lines or structured multi-column rows drawn on A4 canvas pages so Marathi text renders crisply. */
type TableCell = {
  text: string;
  x: number;
  w: number;
  align?: "left" | "right";
  color?: string;
  bold?: boolean;
};

type Line =
  | {
      kind?: "line";
      text: string;
      right?: string;
      bold?: boolean;
      size?: number;
      gap?: number;
      color?: string;
    }
  | {
      kind: "table";
      cells: TableCell[];
      header?: boolean;
      shaded?: boolean;
      bold?: boolean;
      size?: number;
      gap?: number;
    };

function createA4Page(
  farmTitle: string,
  subParts: string[],
  upiId: string | undefined,
  title: string,
  isContinuation: boolean,
) {
  const W = 1240;
  const H = 1754;
  const M = 76;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) throw new Error("canvas unavailable");

  g.fillStyle = "#fffdf6";
  g.fillRect(0, 0, W, H);

  if (!isContinuation) {
    g.fillStyle = "#133B2E";
    g.fillRect(0, 0, W, 215);

    g.fillStyle = "#F2C45A";
    g.font = "800 26px 'Baloo 2', Mukta, sans-serif";
    g.fillText("GAVRAN FARM · SMART TRACKER", M, 54);

    g.fillStyle = "#ffffff";
    let titleSize = 50;
    g.font = `800 ${titleSize}px 'Baloo 2', Mukta, sans-serif`;
    while (titleSize > 30 && g.measureText(farmTitle).width > W - M * 2) {
      titleSize -= 4;
      g.font = `800 ${titleSize}px 'Baloo 2', Mukta, sans-serif`;
    }
    g.fillText(farmTitle, M, 114);

    g.fillStyle = "#e6efe9";
    g.font = "500 24px Mukta, sans-serif";
    if (subParts.length > 0) g.fillText(subParts.join(" · "), M, 158);
    if (upiId) {
      g.fillStyle = "#F2C45A";
      g.fillText(`UPI: ${upiId}`, M, 192);
    }

    g.fillStyle = "#1f2a1f";
    g.font = "700 38px Mukta, sans-serif";
    g.fillText(title, M, 272);
    return { canvas: c, ctx: g, y: 304, W, H, M };
  }

  g.fillStyle = "#133B2E";
  g.fillRect(0, 0, W, 92);
  g.fillStyle = "#F2C45A";
  g.font = "800 22px 'Baloo 2', Mukta, sans-serif";
  g.fillText("GAVRAN FARM", M, 38);
  g.fillStyle = "#ffffff";
  g.font = "700 26px Mukta, sans-serif";
  g.fillText(`${farmTitle} · ${title}`, M, 72);
  return { canvas: c, ctx: g, y: 126, W, H, M };
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(`${s}…`).width > maxWidth) {
    s = s.slice(0, -1);
  }
  return s ? `${s}…` : text;
}

async function savePdf(title: string, lines: Line[], file: string, d: FarmData) {
  const { jsPDF } = await import("jspdf");
  const farmTitle = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";
  const subParts = [
    d.settings.ownerName?.trim(),
    d.settings.village?.trim(),
    d.settings.phone?.trim() ? `मो. ${d.settings.phone.trim()}` : "",
  ].filter(Boolean);

  const pages: HTMLCanvasElement[] = [];
  let page = createA4Page(farmTitle, subParts, d.settings.upiId, title, false);
  pages.push(page.canvas);

  const nextPage = () => {
    page = createA4Page(farmTitle, subParts, d.settings.upiId, title, true);
    pages.push(page.canvas);
  };

  for (const item of lines) {
    if (item.kind === "table") {
      const size = item.size ?? 21;
      const rowH = item.header ? 44 : 40;
      const gap = item.gap ?? rowH;
      if (page.y + gap > page.H - 105) {
        nextPage();
      }
      const { ctx, M, W } = page;
      const top = page.y;
      if (item.header) {
        ctx.fillStyle = "#133B2E";
        ctx.fillRect(M, top, W - M * 2, rowH);
      } else if (item.shaded) {
        ctx.fillStyle = "#f3efe2";
        ctx.fillRect(M, top, W - M * 2, rowH);
      }
      const textY = top + (item.header ? 29 : 27);
      for (const cell of item.cells) {
        ctx.font = `${item.header || item.bold || cell.bold ? 700 : 500} ${size}px Mukta, sans-serif`;
        ctx.fillStyle = item.header ? "#ffffff" : (cell.color ?? "#1f2a1f");
        const val = fitText(ctx, cell.text, cell.w);
        if (cell.align === "right") {
          ctx.textAlign = "right";
          ctx.fillText(val, cell.x + cell.w, textY);
          ctx.textAlign = "left";
        } else {
          ctx.fillText(val, cell.x, textY);
        }
      }
      if (!item.header) {
        ctx.strokeStyle = item.bold ? "#133B2E" : "#e3dccb";
        ctx.lineWidth = item.bold ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(M, top + rowH);
        ctx.lineTo(W - M, top + rowH);
        ctx.stroke();
      }
      page.y += gap;
    } else {
      const size = item.size ?? 26;
      const gap = item.gap ?? size + 22;
      if (page.y + gap > page.H - 105) {
        nextPage();
      }
      page.y += gap;
      const { ctx, M, W } = page;
      ctx.font = `${item.bold ? 700 : 400} ${size}px Mukta, sans-serif`;
      ctx.fillStyle = item.color ?? "#1f2a1f";
      ctx.fillText(item.text, M, page.y);
      if (item.right) {
        ctx.textAlign = "right";
        ctx.fillText(item.right, W - M, page.y);
        ctx.textAlign = "left";
      }
      if (item.bold) {
        ctx.strokeStyle = "#d8cfae";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(M, page.y + 13);
        ctx.lineTo(W - M, page.y + 13);
        ctx.stroke();
      }
    }
  }

  const totalPages = pages.length;
  pages.forEach((canvas, idx) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.font = "500 20px Mukta, sans-serif";
    ctx.fillStyle = "#5c645d";
    ctx.fillText(`${farmTitle} · GavRan Farm Smart Tracker`, page.M, page.H - 46);
    ctx.textAlign = "right";
    ctx.fillText(`पान ${idx + 1} / ${totalPages}`, page.W - page.M, page.H - 46);
    ctx.textAlign = "left";
  });

  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  pages.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage();
    pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 595.28, 841.89);
  });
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
    { text: "तारीख / तपशील", right: "रक्कम", bold: true, gap: 66 },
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
  lines.push({ text: "एकूण बिल", right: fmtRupee(led.total), bold: true, gap: 66 });
  lines.push({ text: "जमा", right: fmtRupee(led.paid) });
  lines.push({ text: "येणे बाकी", right: fmtRupee(led.due), bold: true });
  await savePdf(`ग्राहक बिल · ${farmTitle}`, lines, `bill-${c.name}.pdf`, d);
}

export async function monthlyPdf(d: FarmData, ym: string) {
  const m = monthSummary(d, ym);
  const br = monthReportBreakdown(d, ym);
  const dailyRows = monthlyDetailedReportRows(d, ym);
  const pendingCustomers = customerPendingUdhaariRows(d);
  const farmTitle = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";
  const monthLabel = shortMarathiMonth(ym, "mr");

  const lines: Line[] = [
    { text: `महिन्याचा सारांश (${monthLabel})`, bold: true, size: 28 },
    { text: "एकूण गोळा केलेली अंडी (Eggs Collected)", right: fmtNum(m.eggs) },
    { text: "फुटलेली अंडी", right: fmtNum(m.brokenEggs) },
    { text: "विकलेली अंडी", right: fmtNum(m.eggsSold) },
    { text: "वापरलेले खाद्य (Feed Used)", right: fmtKg(m.feedUsedKg) },
    { text: "मृत पक्षी", right: fmtNum(m.mortality) },
    { text: "एकूण विक्री (Sales)", right: fmtRupee(br.salesTotal), gap: 56 },
    { text: "प्रत्यक्ष वसुली (रोख + बँक)", right: fmtRupee(br.actualRecovery) },
    { text: "एकूण खर्च (Expenses)", right: fmtRupee(br.totalExpenses) },
    {
      text: br.profit >= 0 ? "निव्वळ नफा (Net Profit)" : "निव्वळ तोटा (Net Loss)",
      right: fmtRupee(Math.abs(br.profit)),
      bold: true,
      color: br.profit >= 0 ? "#133B2E" : "#b91c1c",
    },
    {
      text: "एकूण बाकी ग्राहक उधारी (Pending Customer Udhaari)",
      right: fmtRupee(br.totalPendingCredit),
      bold: true,
      color: br.totalPendingCredit > 0 ? "#b91c1c" : "#133B2E",
    },
    { text: "सध्याचा उरलेला स्टॉक", bold: true, gap: 56 },
    { text: "उरलेली विक्रीयोग्य अंडी", right: fmtNum(br.remainingEggs) },
    { text: "उरलेले खाद्य", right: fmtKg(br.remainingFeedKg) },
    { text: "सध्याचे जिवंत पक्षी", right: fmtNum(br.remainingBirds) },
  ];

  // Daily / Date-wise detailed table with all required columns (x=76 to x=1164, width=1088)
  lines.push({
    text: `तारीखनिहाय सविस्तर अहवाल (${dailyRows.length} दिवस)`,
    bold: true,
    size: 27,
    gap: 64,
  });

  const makeTableCells = (
    dateStr: string,
    batchStr: string,
    eggsStr: string,
    feedStr: string,
    salesStr: string,
    expStr: string,
    profitStr: string,
    udhaariStr: string,
    profitColor?: string,
  ): TableCell[] => [
    { text: dateStr, x: 84, w: 112, align: "left" },
    { text: batchStr, x: 202, w: 170, align: "left" },
    { text: eggsStr, x: 378, w: 92, align: "right" },
    { text: feedStr, x: 476, w: 108, align: "right" },
    { text: salesStr, x: 590, w: 132, align: "right" },
    { text: expStr, x: 728, w: 132, align: "right" },
    {
      text: profitStr,
      x: 866,
      w: 138,
      align: "right",
      ...(profitColor ? { color: profitColor } : {}),
    },
    { text: udhaariStr, x: 1010, w: 146, align: "right" },
  ];

  lines.push({ kind: "line", text: "", gap: 12 });
  lines.push({
    kind: "table",
    header: true,
    size: 19,
    cells: makeTableCells(
      "तारीख",
      "बॅच",
      "अंडी",
      "खाद्य (kg)",
      "विक्री ₹",
      "खर्च ₹",
      "नफा ₹",
      "नवीन उधारी ₹",
    ),
  });

  if (dailyRows.length === 0) {
    lines.push({ text: "या महिन्यात नोंदी उपलब्ध नाहीत.", gap: 44 });
  } else {
    dailyRows.forEach((r, idx) => {
      lines.push({
        kind: "table",
        shaded: idx % 2 === 1,
        size: 19,
        cells: makeTableCells(
          formatDate(r.date),
          r.batchLabel,
          fmtNum(r.eggsCollected),
          fmtNum(r.feedUsedKg),
          fmtRupee(r.salesTotal),
          fmtRupee(r.expensesTotal),
          r.netProfit >= 0 ? fmtRupee(r.netProfit) : `-${fmtRupee(Math.abs(r.netProfit))}`,
          fmtRupee(r.dayUdhaariAdded),
          r.netProfit < 0 ? "#b91c1c" : "#133B2E",
        ),
      });
    });

    const totalEggs = dailyRows.reduce((acc, r) => acc + r.eggsCollected, 0);
    const totalFeed = Math.round(dailyRows.reduce((acc, r) => acc + r.feedUsedKg, 0) * 100) / 100;
    lines.push({
      kind: "table",
      bold: true,
      shaded: true,
      size: 20,
      cells: makeTableCells(
        "एकूण",
        `${d.batches.length} बॅच`,
        fmtNum(totalEggs),
        fmtNum(totalFeed),
        fmtRupee(br.salesTotal),
        fmtRupee(br.totalExpenses),
        br.profit >= 0 ? fmtRupee(br.profit) : `-${fmtRupee(Math.abs(br.profit))}`,
        fmtRupee(br.totalPendingCredit),
        br.profit < 0 ? "#b91c1c" : "#133B2E",
      ),
    });
  }

  if (pendingCustomers.length > 0) {
    lines.push({
      text: `बाकी ग्राहक उधारी यादी (${pendingCustomers.length} ग्राहक)`,
      bold: true,
      size: 26,
      gap: 60,
    });
    for (const c of pendingCustomers.slice(0, 20)) {
      lines.push({
        text: `${c.name}${c.village ? ` (${c.village})` : ""}${c.phone ? ` · ${c.phone}` : ""}`,
        right: fmtRupee(c.pendingDue),
        color: "#b91c1c",
      });
    }
  }

  await savePdf(
    `GavRan Farm मासिक अहवाल · ${monthLabel} · ${farmTitle}`,
    lines,
    `gavranfarm-report-${ym}.pdf`,
    d,
  );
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
