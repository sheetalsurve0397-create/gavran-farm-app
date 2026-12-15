import { createFileRoute } from "@tanstack/react-router";
import {
  Bird,
  CheckCircle2,
  Egg,
  Feather,
  FileDown,
  MessageCircle,
  Package,
  Plus,
  Printer,
  Receipt,
  RotateCcw,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { ProRouteGuard } from "@/components/farm/pro-activation";
import { OfflineQueuedBadge } from "@/components/farm/pwa-install";
import { RowActions } from "@/components/farm/row-actions";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { VoiceMicButton } from "@/components/farm/voice-input";
import { Button } from "@/components/ui/button";
import { batchBirds, eggStock, isBatchActive, totalBirds } from "@/lib/farm/calc";
import { formatDate, todayStr } from "@/lib/farm/dates";
import { fmtNum, fmtRupee } from "@/lib/farm/format";
import { formatSaveToast } from "@/lib/farm/offline-queue";
import { posBillPdf, type PosBillPayload } from "@/lib/farm/pdf";
import { farm, useFarm } from "@/lib/farm/store";
import { SALE_ITEM_LABELS, SALE_ITEM_UNITS, type PayMode, type Sale } from "@/lib/farm/types";
import { useToday } from "@/lib/farm/use-today";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pos")({
  head: () => ({
    meta: [
      { title: "बिलिंग (POS) | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content:
          "अंडी, जिवंत पक्षी, पिल्ले व कोंबडी खताचे झटपट मराठी विक्री बिल तयार करा — WhatsApp शेअर व PDF पावतीसह.",
      },
      { property: "og:title", content: "बिलिंग (POS) | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content:
          "अंडी, जिवंत पक्षी, पिल्ले व कोंबडी खताचे झटपट मराठी विक्री बिल तयार करा — WhatsApp शेअर व PDF पावतीसह.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PosPage,
});

type PosItemKind = "eggs" | "live_birds" | "chicks" | "manure";
type PayStatus = "cash" | "upi" | "credit";

const POS_ITEMS: {
  id: PosItemKind;
  label: string;
  icon: typeof Egg;
}[] = [
  { id: "eggs", label: "अंडी (नग / ट्रे)", icon: Egg },
  { id: "live_birds", label: "जिवंत पक्षी (नग / किलो)", icon: Bird },
  { id: "chicks", label: "पिल्ले (Chicks)", icon: Feather },
  { id: "manure", label: "कोंबडी खत (गोणी)", icon: Package },
];

const PAY_OPTIONS: { id: PayStatus; label: string }[] = [
  { id: "cash", label: "रोख जमा" },
  { id: "upi", label: "ऑनलाईन / UPI" },
  { id: "credit", label: "उधारी बाकी" },
];

function makeBillNo(salesCount: number, date: string) {
  const ymd = date ? date.replaceAll("-", "").slice(2) : "------";
  return `GF-${ymd}-${String(salesCount + 1).padStart(3, "0")}`;
}

function normalizeWaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  return "";
}

function saleToBillPayload(
  s: Sale,
  customers: { id: string; name: string; phone: string }[],
  indexFallback: number,
): PosBillPayload {
  const cust = customers.find((c) => c.id === s.customerId);
  const due = Math.max(0, s.total - s.paid);
  const statusLabel =
    due > 0
      ? s.paid > 0
        ? "अंशतः जमा · उधारी बाकी"
        : "उधारी बाकी"
      : s.payMode === "bank"
        ? "ऑनलाईन / UPI जमा"
        : "रोख जमा";

  const itemLabel = s.itemLabel || SALE_ITEM_LABELS[s.item];
  const qtyLabel =
    s.unitQty && s.unitLabel
      ? `${fmtNum(s.unitQty)} ${s.unitLabel}`
      : `${fmtNum(s.qty)} ${SALE_ITEM_UNITS[s.item]}`;
  const rateLabel = s.unitRate
    ? fmtRupee(s.unitRate)
    : s.rate
      ? fmtRupee(s.rate)
      : fmtRupee(s.qty > 0 ? s.total / s.qty : s.total);

  return {
    billNo: s.billNo || makeBillNo(indexFallback, s.date),
    date: s.date,
    customerName: cust?.name || "रोख ग्राहक",
    customerPhone: cust?.phone || "",
    itemLabel,
    qtyLabel,
    rateLabel,
    total: s.total,
    paid: s.paid,
    due,
    paymentStatusLabel: statusLabel,
    ...(s.note ? { note: s.note } : {}),
  };
}

function PosPage() {
  const d = useFarm();
  const today = useToday();
  const activeBatches = d.batches.filter(isBatchActive);
  const selectableBatches = activeBatches.length > 0 ? activeBatches : d.batches;

  const [date, setDate] = useState("");
  useEffect(() => {
    if (today && !date) setDate(today);
  }, [today, date]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [posItem, setPosItem] = useState<PosItemKind>("eggs");
  const [eggUnit, setEggUnit] = useState<"tray" | "piece">("tray");
  const [birdUnit, setBirdUnit] = useState<"piece" | "kg">("kg");
  const [batchId, setBatchId] = useState(() => selectableBatches[0]?.id ?? "");
  const [birdHeadCount, setBirdHeadCount] = useState("");

  const [qty, setQty] = useState("");
  const [rate, setRate] = useState("");
  const [payStatus, setPayStatus] = useState<PayStatus>("cash");
  const [advancePaid, setAdvancePaid] = useState("");
  const [note, setNote] = useState("");

  const { open } = useForms();
  const [generatedBill, setGeneratedBill] = useState<PosBillPayload | null>(null);

  const eggsAvailable = Math.max(0, eggStock(d));
  const totalLiveBirds = Math.max(0, totalBirds(d));
  const effectiveBatchId =
    posItem === "live_birds" ? batchId || selectableBatches[0]?.id || "" : batchId;
  const selectedBatchStock = effectiveBatchId
    ? Math.max(0, batchBirds(d, effectiveBatchId))
    : totalLiveBirds;

  const qtyNum = Math.max(0, Number(qty) || 0);
  const rateNum = Math.max(0, Number(rate) || 0);
  const totalAmount = Math.round(qtyNum * rateNum * 100) / 100;

  const paidAmount =
    payStatus === "credit"
      ? Math.min(totalAmount, Math.max(0, Number(advancePaid) || 0))
      : totalAmount;
  const dueAmount = Math.max(0, Math.round((totalAmount - paidAmount) * 100) / 100);

  // Stock unit conversions
  const stockEggsToDeduct =
    posItem === "eggs" ? Math.round(eggUnit === "tray" ? qtyNum * 30 : qtyNum) : 0;
  const stockBirdsToDeduct =
    posItem === "live_birds"
      ? birdUnit === "kg"
        ? Math.max(0, Math.round(Number(birdHeadCount) || 0))
        : Math.round(qtyNum)
      : posItem === "chicks"
        ? Math.round(qtyNum)
        : 0;
  const updatedEggsStock = eggsAvailable - stockEggsToDeduct;
  const updatedBirdsStock = selectedBatchStock - stockBirdsToDeduct;

  const draftItemLabel = POS_ITEMS.find((p) => p.id === posItem)?.label ?? "विक्री";
  const draftUnitLabel =
    posItem === "eggs"
      ? eggUnit === "tray"
        ? "ट्रे"
        : "नग"
      : posItem === "live_birds"
        ? birdUnit === "kg"
          ? "किलो"
          : "पक्षी"
        : posItem === "chicks"
          ? "पिल्ले"
          : "गोणी";

  const draftBill: PosBillPayload = useMemo(
    () => ({
      billNo: makeBillNo(d.sales.length, date),
      date,
      customerName: customerName.trim() || "रोख ग्राहक",
      customerPhone: customerPhone.trim(),
      itemLabel: draftItemLabel,
      qtyLabel:
        posItem === "eggs" && eggUnit === "tray" && qtyNum > 0
          ? `${fmtNum(qtyNum)} ट्रे (${fmtNum(stockEggsToDeduct)} अंडी)`
          : posItem === "live_birds" && birdUnit === "kg" && stockBirdsToDeduct > 0
            ? `${fmtNum(qtyNum)} किलो (${fmtNum(stockBirdsToDeduct)} पक्षी)`
            : `${fmtNum(qtyNum)} ${draftUnitLabel}`,
      rateLabel: `${fmtRupee(rateNum)} / ${draftUnitLabel}`,
      total: totalAmount,
      paid: paidAmount,
      due: dueAmount,
      paymentStatusLabel:
        payStatus === "cash"
          ? "रोख जमा"
          : payStatus === "upi"
            ? "ऑनलाईन / UPI जमा"
            : dueAmount > 0
              ? "उधारी बाकी"
              : "रोख जमा",
      ...(note.trim() ? { note: note.trim() } : {}),
    }),
    [
      d.sales.length,
      date,
      customerName,
      customerPhone,
      draftItemLabel,
      posItem,
      eggUnit,
      qtyNum,
      stockEggsToDeduct,
      birdUnit,
      stockBirdsToDeduct,
      draftUnitLabel,
      rateNum,
      totalAmount,
      paidAmount,
      dueAmount,
      payStatus,
      note,
    ],
  );

  const activeReceipt = generatedBill ?? draftBill;

  const farmTitle = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";
  const farmVillage = d.settings.village?.trim() || "";
  const farmPhone = d.settings.phone?.trim() || "";
  const farmUpi = d.settings.upiId?.trim() || "";

  const whatsappUrl = useMemo(() => {
    const b = activeReceipt;
    const lines = [
      `*${farmTitle}*`,
      farmVillage ? farmVillage : "",
      `----------------`,
      `*विक्री पावती (Bill)*`,
      `बिल क्र.: ${b.billNo}`,
      `तारीख: ${formatDate(b.date)}`,
      `ग्राहक: ${b.customerName}${b.customerPhone ? ` (${b.customerPhone})` : ""}`,
      `तपशील: ${b.itemLabel}`,
      `प्रमाण: ${b.qtyLabel}`,
      `दर: ${b.rateLabel}`,
      `*एकूण रक्कम: ${fmtRupee(b.total)}*`,
      `मिळालेली रक्कम: ${fmtRupee(b.paid)} (${b.paymentStatusLabel})`,
      b.due > 0 ? `*उधारी बाकी: ${fmtRupee(b.due)}*` : "",
      b.due > 0 && farmUpi ? `UPI ID: ${farmUpi}` : "",
      `----------------`,
      `धन्यवाद! पुन्हा भेट द्या.`,
    ]
      .filter(Boolean)
      .join("\n");

    const waPhone = normalizeWaPhone(b.customerPhone);
    const encoded = encodeURIComponent(lines);
    return waPhone ? `https://wa.me/${waPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }, [activeReceipt, farmTitle, farmVillage, farmUpi]);

  const recentSales = useMemo(
    () =>
      [...d.sales]
        .map((s, idx) => ({ sale: s, idx }))
        .sort((a, b) => b.sale.date.localeCompare(a.sale.date))
        .slice(0, 15),
    [d.sales],
  );

  const handleSelectExistingCustomer = (id: string) => {
    setSelectedCustomerId(id);
    if (!id) {
      setCustomerName("");
      setCustomerPhone("");
      return;
    }
    const cust = d.customers.find((c) => c.id === id);
    if (cust) {
      setCustomerName(cust.name);
      setCustomerPhone(cust.phone);
    }
  };

  const resetForNewBill = () => {
    setGeneratedBill(null);
    setSelectedCustomerId("");
    setCustomerName("");
    setCustomerPhone("");
    setQty("");
    setRate("");
    setBirdHeadCount("");
    setAdvancePaid("");
    setNote("");
    setPayStatus("cash");
  };

  const handleCreateBill = (e: React.FormEvent) => {
    e.preventDefault();

    if (qtyNum <= 0) {
      toast.error("कृपया प्रमाण भरा");
      return;
    }
    if (rateNum <= 0) {
      toast.error("कृपया प्रति नग / किलो / ट्रे दर (₹) भरा");
      return;
    }
    if (posItem === "live_birds" && birdUnit === "kg" && stockBirdsToDeduct <= 0) {
      toast.error("स्टॉक मधून वजा करण्यासाठी पक्षी संख्या (नग) भरा");
      return;
    }
    if (payStatus === "credit" && dueAmount > 0 && !customerName.trim()) {
      toast.error("उधारी बिलासाठी ग्राहकाचे नाव भरणे आवश्यक आहे");
      return;
    }

    if (posItem === "eggs" && stockEggsToDeduct > eggsAvailable) {
      toast.error(`उपलब्ध साठ्यात फक्त ${fmtNum(eggsAvailable)} अंडी आहेत`);
      return;
    }
    if (
      (posItem === "live_birds" || posItem === "chicks") &&
      stockBirdsToDeduct > selectedBatchStock
    ) {
      toast.error(`निवडलेल्या साठ्यात फक्त ${fmtNum(selectedBatchStock)} पक्षी उपलब्ध आहेत`);
      return;
    }

    // Match existing customer or create a new customer when name/phone is given
    let finalCustomerId = selectedCustomerId;
    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();

    if (finalCustomerId) {
      const existing = d.customers.find((c) => c.id === finalCustomerId);
      if (existing && (existing.name !== cleanName || existing.phone !== cleanPhone)) {
        // User edited name/phone to a different person -> resolve or create
        finalCustomerId = "";
      }
    }

    if (!finalCustomerId && cleanName) {
      const match = d.customers.find(
        (c) =>
          c.name.trim().toLowerCase() === cleanName.toLowerCase() &&
          (!cleanPhone || c.phone.trim() === cleanPhone),
      );
      if (match) {
        finalCustomerId = match.id;
      } else {
        finalCustomerId = farm.addCustomer({
          name: cleanName,
          phone: cleanPhone,
          village: "",
        });
      }
    }

    const saleItem = posItem === "eggs" ? "eggs" : posItem === "manure" ? "manure" : "birds";
    const storedQty =
      posItem === "eggs"
        ? stockEggsToDeduct
        : posItem === "manure"
          ? Math.round(qtyNum)
          : stockBirdsToDeduct;
    const perStockRate =
      storedQty > 0 ? Math.round((totalAmount / storedQty) * 100) / 100 : rateNum;
    const storedPayMode: PayMode = payStatus === "upi" ? "bank" : "cash";

    const effectiveDate = date || today || todayStr();
    const billNo = makeBillNo(d.sales.length, effectiveDate);
    const payLabel = payStatus === "upi" ? "ऑनलाईन-UPI" : payStatus === "credit" ? "उधारी" : "रोख";
    const fullNote = [payLabel, `${draftItemLabel}: ${draftBill.qtyLabel}`, note.trim()]
      .filter(Boolean)
      .join(" · ");

    farm.addSale({
      date: effectiveDate,
      customerId: finalCustomerId,
      item: saleItem,
      batchId: saleItem === "birds" ? effectiveBatchId : "",
      qty: storedQty,
      rate: perStockRate,
      total: totalAmount,
      paid: paidAmount,
      payMode: storedPayMode,
      note: fullNote,
      billNo,
      itemLabel: draftItemLabel,
      unitQty: qtyNum,
      unitRate: rateNum,
      unitLabel: draftUnitLabel,
    });

    setGeneratedBill({ ...draftBill, date: effectiveDate, billNo });
    toast.success(
      formatSaveToast(
        dueAmount > 0
          ? `बिल ${billNo} तयार झाले · ${fmtRupee(dueAmount)} उधारी हिशोबात नोंदवली!`
          : `बिल ${billNo} तयार झाले व हिशोबात जमा झाले!`,
      ),
    );
  };

  return (
    <div className="grid w-full min-w-0 gap-5">
      <PageTitle
        title="बिलिंग (POS)"
        sub="ग्राहकांसाठी झटपट मराठी विक्री पावती तयार करा — साठा व हिशोब आपोआप अपडेट होईल"
      />

      <ProRouteGuard feature="बिलिंग (POS)">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* Left Panel: Fast POS Billing Form */}
          <Panel>
            <SectionHeader
              title="नवीन विक्री बिल तयार करा"
              sub="किरकोळ व घाऊक ग्राहकांसाठी पावती"
              right={
                generatedBill ? (
                  <Button type="button" size="sm" variant="soft" onClick={resetForNewBill}>
                    <Plus className="size-3.5" />
                    नवीन बिल
                  </Button>
                ) : null
              }
            />

            <form onSubmit={handleCreateBill} className="grid gap-4">
              {/* Customer Pick + Name & Mobile */}
              <div className="grid gap-2.5 rounded-2xl border border-card-line bg-muted/35 p-3">
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  <label className="grid gap-1">
                    <span className="text-xs font-bold text-muted-foreground">
                      जुन्या ग्राहकांमधून निवडा (ऐच्छिक)
                    </span>
                    <select
                      className="field"
                      value={selectedCustomerId}
                      onChange={(e) => handleSelectExistingCustomer(e.target.value)}
                    >
                      <option value="">नवीन / रोख ग्राहक</option>
                      {d.customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                          {c.phone ? ` (${c.phone})` : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="grid gap-1">
                    <span className="text-xs font-bold text-muted-foreground">बिलाची तारीख</span>
                    <input
                      type="date"
                      className="field"
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setGeneratedBill(null);
                      }}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  <label className="grid gap-1">
                    <span className="text-sm font-semibold text-foreground">ग्राहकाचे नाव</span>
                    <div className="flex min-w-0 items-center gap-1.5">
                      <input
                        type="text"
                        className="field min-w-0 flex-1"
                        placeholder="उदा. रमेश पाटील (किंवा रोख)"
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          setGeneratedBill(null);
                        }}
                      />
                      <VoiceMicButton
                        mode="text"
                        label="ग्राहकाचे नाव आवाजाने बोला"
                        onResult={(spoken) => {
                          setCustomerName(spoken);
                          setGeneratedBill(null);
                        }}
                      />
                    </div>
                  </label>
                  <label className="grid gap-1">
                    <span className="text-sm font-semibold text-foreground">मोबाईल नंबर</span>
                    <input
                      type="tel"
                      inputMode="tel"
                      className="field"
                      placeholder="10 अंकी WhatsApp नंबर"
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        setGeneratedBill(null);
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Select Item (विक्रीचा प्रकार) */}
              <div className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">विक्रीचा प्रकार</span>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  {POS_ITEMS.map((item) => {
                    const active = posItem === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setPosItem(item.id);
                          setGeneratedBill(null);
                        }}
                        className={cn(
                          "flex min-w-0 items-center gap-2 rounded-2xl border px-3 py-2.5 text-left text-xs font-bold transition-colors sm:text-sm",
                          active
                            ? "border-pine bg-pine text-pine-foreground shadow-sm"
                            : "border-card-line bg-background text-foreground hover:bg-muted/60",
                        )}
                      >
                        <item.icon
                          className={cn("size-4 shrink-0", active ? "text-gold" : "text-primary")}
                        />
                        <span className="min-w-0 break-words">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Item-specific Unit & Stock Helpers */}
              {posItem === "eggs" ? (
                <div className="grid gap-2 rounded-2xl border border-card-line bg-tint-amber/40 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span className="text-tint-amber-ink">अंडी मोजण्याचे एकक</span>
                    <span className="text-primary tabular-nums">
                      शिल्लक: {fmtNum(eggsAvailable)} अंडी ({fmtNum(Math.floor(eggsAvailable / 30))}{" "}
                      ट्रे)
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "tray", label: "ट्रे (1 ट्रे = 30 अंडी)" },
                        { id: "piece", label: "नग (सुटी अंडी)" },
                      ] as const
                    ).map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          setEggUnit(u.id);
                          setGeneratedBill(null);
                        }}
                        className={cn(
                          "rounded-xl border px-2 py-2 text-xs font-bold transition-colors",
                          eggUnit === u.id
                            ? "border-gold bg-gold text-gold-foreground"
                            : "bg-card text-foreground",
                        )}
                      >
                        {u.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {posItem === "live_birds" ? (
                <div className="grid gap-2.5 rounded-2xl border border-card-line bg-tint-green/40 p-3">
                  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                    <label className="grid gap-1">
                      <span className="text-xs font-bold text-foreground">कोणती बॅच?</span>
                      <select
                        className="field"
                        value={effectiveBatchId}
                        onChange={(e) => {
                          setBatchId(e.target.value);
                          setGeneratedBill(null);
                        }}
                      >
                        {selectableBatches.length === 0 ? (
                          <option value="">मोकळे पक्षी ({fmtNum(totalLiveBirds)})</option>
                        ) : (
                          selectableBatches.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name} · {fmtNum(Math.max(0, batchBirds(d, b.id)))} शिल्लक
                            </option>
                          ))
                        )}
                      </select>
                    </label>
                    <div className="grid gap-1">
                      <span className="text-xs font-bold text-foreground">विक्रीचे एकक</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            { id: "kg", label: "किलो (वजन)" },
                            { id: "piece", label: "नग (पक्षी)" },
                          ] as const
                        ).map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              setBirdUnit(u.id);
                              setGeneratedBill(null);
                            }}
                            className={cn(
                              "h-11 rounded-xl border px-2 text-xs font-bold transition-colors",
                              birdUnit === u.id
                                ? "border-gold bg-gold text-gold-foreground"
                                : "bg-card text-foreground",
                            )}
                          >
                            {u.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  {birdUnit === "kg" ? (
                    <label className="grid gap-1">
                      <span className="text-xs font-bold text-foreground">
                        पक्षी संख्या (साठ्यातून वजा करण्यासाठी · शिल्लक: {fmtNum(selectedBatchStock)})
                      </span>
                      <div className="flex min-w-0 items-center gap-1.5">
                        <input
                          type="number"
                          inputMode="numeric"
                          min="1"
                          step="1"
                          className="field min-w-0 flex-1"
                          placeholder="उदा. 10 पक्षी"
                          value={birdHeadCount}
                          onChange={(e) => {
                            setBirdHeadCount(e.target.value);
                            setGeneratedBill(null);
                          }}
                        />
                        <VoiceMicButton
                          mode="number"
                          label="पक्षी संख्या आवाजाने बोला"
                          onResult={(num) => {
                            setBirdHeadCount(num);
                            setGeneratedBill(null);
                          }}
                        />
                      </div>
                    </label>
                  ) : null}
                </div>
              ) : null}

              {posItem === "chicks" ? (
                <div className="grid gap-1.5 rounded-2xl border border-card-line bg-tint-sky/40 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span>कोणत्या बॅच / साठ्यातून पिल्ले?</span>
                    <span className="text-primary tabular-nums">
                      उपलब्ध पक्षी / पिल्ले: {fmtNum(selectedBatchStock)}
                    </span>
                  </div>
                  <select
                    className="field"
                    value={batchId}
                    onChange={(e) => {
                      setBatchId(e.target.value);
                      setGeneratedBill(null);
                    }}
                  >
                    <option value="">मोकळे / हॅचरी पिल्ले (एकूण साठा: {fmtNum(totalLiveBirds)})</option>
                    {selectableBatches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({fmtNum(Math.max(0, batchBirds(d, b.id)))} शिल्लक)
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {/* Quantity & Rate */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold text-foreground">
                    प्रमाण ({draftUnitLabel})
                  </span>
                  <div className="flex min-w-0 items-center gap-1.5">
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      className="field min-w-0 flex-1"
                      placeholder={`किती ${draftUnitLabel}?`}
                      value={qty}
                      onChange={(e) => {
                        setQty(e.target.value);
                        setGeneratedBill(null);
                      }}
                    />
                    <VoiceMicButton
                      mode="number"
                      label="प्रमाण आवाजाने बोला"
                      onResult={(num) => {
                        setQty(num);
                        setGeneratedBill(null);
                      }}
                    />
                  </div>
                </label>

                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold text-foreground">
                    दर ₹ (प्रति {draftUnitLabel})
                  </span>
                  <div className="flex min-w-0 items-center gap-1.5">
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      className="field min-w-0 flex-1"
                      placeholder="उदा. 210"
                      value={rate}
                      onChange={(e) => {
                        setRate(e.target.value);
                        setGeneratedBill(null);
                      }}
                    />
                    <VoiceMicButton
                      mode="number"
                      label="दर आवाजाने बोला"
                      onResult={(num) => {
                        setRate(num);
                        setGeneratedBill(null);
                      }}
                    />
                  </div>
                </label>
              </div>

              {/* Automatic Total, Udhaari & Updated Stock Calculation Banner */}
              <div className="grid grid-cols-1 gap-2 rounded-2xl border border-primary/20 bg-tint-green p-3 sm:grid-cols-3">
                <div className="rounded-xl bg-card/90 px-3 py-2">
                  <div className="text-[11px] font-bold text-tint-green-ink">एकूण रक्कम ₹</div>
                  <div className="font-display text-xl font-extrabold text-primary tabular-nums">
                    {fmtRupee(totalAmount)}
                  </div>
                </div>
                <div className="rounded-xl bg-card/90 px-3 py-2">
                  <div className="text-[11px] font-bold text-muted-foreground">उधारी बाकी ₹</div>
                  <div
                    className={cn(
                      "font-display text-xl font-extrabold tabular-nums",
                      dueAmount > 0 ? "text-destructive" : "text-primary",
                    )}
                  >
                    {fmtRupee(dueAmount)}
                  </div>
                  <div className="text-[10px] font-semibold text-muted-foreground tabular-nums">
                    जमा: {fmtRupee(paidAmount)}
                  </div>
                </div>
                <div className="rounded-xl bg-card/90 px-3 py-2">
                  <div className="text-[11px] font-bold text-muted-foreground">अपडेटेड साठा</div>
                  {posItem === "eggs" ? (
                    <>
                      <div
                        className={cn(
                          "font-display text-lg font-extrabold tabular-nums",
                          updatedEggsStock < 0 ? "text-destructive" : "text-primary",
                        )}
                      >
                        {fmtNum(updatedEggsStock)} अंडी
                      </div>
                      <div className="text-[10px] font-semibold text-muted-foreground tabular-nums">
                        {fmtNum(Math.floor(Math.max(0, updatedEggsStock) / 30))} ट्रे शिल्लक
                      </div>
                    </>
                  ) : posItem === "live_birds" || posItem === "chicks" ? (
                    <>
                      <div
                        className={cn(
                          "font-display text-lg font-extrabold tabular-nums",
                          updatedBirdsStock < 0 ? "text-destructive" : "text-primary",
                        )}
                      >
                        {fmtNum(updatedBirdsStock)} पक्षी
                      </div>
                      <div className="text-[10px] font-semibold text-muted-foreground tabular-nums">
                        आधी: {fmtNum(selectedBatchStock)}
                      </div>
                    </>
                  ) : (
                    <div className="font-display text-base font-extrabold text-foreground tabular-nums">
                      {fmtNum(Math.round(qtyNum))} गोणी
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Status */}
              <div className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">पेमेंट स्थिती</span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {PAY_OPTIONS.map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => {
                        setPayStatus(pm.id);
                        setGeneratedBill(null);
                      }}
                      className={cn(
                        "min-h-[44px] rounded-xl border px-2 py-2.5 text-xs font-bold transition-colors sm:text-sm",
                        payStatus === pm.id
                          ? "border-gold bg-gold text-gold-foreground"
                          : "bg-background text-foreground hover:bg-muted/60",
                      )}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>

              {payStatus === "credit" ? (
                <div className="grid grid-cols-1 gap-2 rounded-2xl border border-destructive/25 bg-tint-rose/30 p-3 md:grid-cols-2">
                  <label className="grid gap-1">
                    <span className="text-xs font-bold text-foreground">
                      आता जमा रक्कम ₹ (ऐच्छिक)
                    </span>
                    <div className="flex min-w-0 items-center gap-1.5">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max={totalAmount || undefined}
                        step="any"
                        className="field min-w-0 flex-1"
                        placeholder="0"
                        value={advancePaid}
                        onChange={(e) => {
                          setAdvancePaid(e.target.value);
                          setGeneratedBill(null);
                        }}
                      />
                      <VoiceMicButton
                        mode="number"
                        label="जमा रक्कम आवाजाने बोला"
                        onResult={(num) => {
                          setAdvancePaid(num);
                          setGeneratedBill(null);
                        }}
                      />
                    </div>
                  </label>
                  <div className="flex flex-col justify-center rounded-xl bg-card px-3 py-2 text-right">
                    <span className="text-[11px] font-bold text-muted-foreground">उधारी बाकी</span>
                    <span className="font-display text-lg font-extrabold text-destructive tabular-nums">
                      {fmtRupee(dueAmount)}
                    </span>
                  </div>
                </div>
              ) : null}

              <label className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">टीप (ऐच्छिक)</span>
                <div className="flex min-w-0 items-center gap-1.5">
                  <input
                    type="text"
                    className="field min-w-0 flex-1"
                    placeholder="उदा. होम डिलिव्हरी / वाहन क्र."
                    value={note}
                    onChange={(e) => {
                      setNote(e.target.value);
                      setGeneratedBill(null);
                    }}
                  />
                  <VoiceMicButton
                    mode="text"
                    label="टीप आवाजाने बोला"
                    onResult={(spoken) => {
                      setNote((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
                      setGeneratedBill(null);
                    }}
                  />
                </div>
              </label>

              <Button type="submit" size="xl" className="w-full">
                <CheckCircle2 className="size-5" />
                <span>बिल तयार करा व हिशोबात नोंदवा</span>
              </Button>
            </form>
          </Panel>

          {/* Right Panel: Printable / Shareable Marathi Bill Receipt Preview */}
          <div className="flex flex-col gap-4">
            <Panel className="border-2 border-pine/25 bg-[#FFFDF7]">
              <div className="flex items-center justify-between gap-2 border-b border-dashed border-border pb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary">
                  <Receipt className="size-4" />
                  {generatedBill ? "जतन केलेली बिल पावती" : "थेट बिल पावती झलक"}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold",
                    generatedBill
                      ? "bg-tint-green text-tint-green-ink"
                      : "bg-tint-amber text-tint-amber-ink",
                  )}
                >
                  {generatedBill ? "नोंदवलेले" : "प्रिव्ह्यू"}
                </span>
              </div>

              {/* Farm Receipt Header */}
              <div className="mt-3 rounded-2xl bg-pine p-4 text-center text-pine-foreground">
                <div data-no-translate className="font-display text-xl font-extrabold">
                  {farmTitle}
                </div>
                {farmVillage ? (
                  <div className="mt-0.5 text-xs text-pine-foreground/80">{farmVillage}</div>
                ) : null}
                <div className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-[11px] text-gold">
                  {farmPhone ? <span data-no-translate>मो.: {farmPhone}</span> : null}
                  {farmUpi ? <span data-no-translate>UPI: {farmUpi}</span> : null}
                </div>
              </div>

              {/* Bill Meta */}
              <div className="mt-3 grid grid-cols-2 gap-2 border-b border-dashed pb-3 text-xs">
                <div>
                  <div className="text-muted-foreground">बिल क्र.</div>
                  <div data-no-translate className="font-bold text-foreground">
                    {activeReceipt.billNo}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-muted-foreground">तारीख</div>
                  <div className="font-bold text-foreground">
                    {activeReceipt.date ? formatDate(activeReceipt.date) : "—"}
                  </div>
                </div>
                <div className="col-span-2 mt-1 flex flex-wrap items-center justify-between gap-1 rounded-xl bg-muted/60 px-3 py-2">
                  <span className="font-bold text-foreground">
                    ग्राहक: {activeReceipt.customerName}
                  </span>
                  {activeReceipt.customerPhone ? (
                    <span data-no-translate className="font-semibold text-primary">
                      {activeReceipt.customerPhone}
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Line Item Table */}
              <div className="mt-3 border-b border-dashed pb-3">
                <div className="flex justify-between text-[11px] font-bold text-muted-foreground">
                  <span>तपशील</span>
                  <span>रक्कम</span>
                </div>
                <div className="mt-2 flex items-start justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <div className="font-extrabold text-foreground">{activeReceipt.itemLabel}</div>
                    <div className="text-xs text-muted-foreground tabular-nums">
                      {activeReceipt.qtyLabel} × {activeReceipt.rateLabel}
                    </div>
                  </div>
                  <div className="shrink-0 font-display text-base font-extrabold text-primary tabular-nums">
                    {fmtRupee(activeReceipt.total)}
                  </div>
                </div>
                {activeReceipt.note ? (
                  <p className="mt-2 text-xs text-muted-foreground">टीप: {activeReceipt.note}</p>
                ) : null}
              </div>

              {/* Totals */}
              <div className="mt-3 grid gap-1.5 text-sm">
                <div className="flex justify-between font-extrabold text-foreground">
                  <span>एकूण बिल रक्कम</span>
                  <span className="font-display text-lg text-primary tabular-nums">
                    {fmtRupee(activeReceipt.total)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>पेमेंट स्थिती ({activeReceipt.paymentStatusLabel})</span>
                  <span className="font-bold text-foreground tabular-nums">
                    जमा: {fmtRupee(activeReceipt.paid)}
                  </span>
                </div>
                {activeReceipt.due > 0 ? (
                  <div className="flex justify-between rounded-xl bg-tint-rose px-3 py-1.5 text-xs font-extrabold text-tint-rose-ink">
                    <span>येणे उधारी बाकी</span>
                    <span className="tabular-nums">{fmtRupee(activeReceipt.due)}</span>
                  </div>
                ) : null}
              </div>

              <div className="mt-3 border-t border-dashed pt-2 text-center text-[11px] font-semibold text-muted-foreground">
                धन्यवाद! पुन्हा भेट द्या · {farmTitle}
              </div>

              {/* Share & Print / PDF Actions */}
              <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
                {activeReceipt.total > 0 ? (
                  <Button
                    asChild
                    size="lg"
                    className="w-full bg-[#1f5a2e] font-extrabold text-white hover:bg-[#184724]"
                  >
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="size-4" />
                      <span>WhatsApp वर बिल पाठवा</span>
                    </a>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="lg"
                    className="w-full bg-[#1f5a2e] font-extrabold text-white opacity-60"
                    onClick={() => toast.error("प्रथम विक्री प्रमाण व दर भरा")}
                  >
                    <MessageCircle className="size-4" />
                    <span>WhatsApp वर बिल पाठवा</span>
                  </Button>
                )}

                <Button
                  type="button"
                  size="lg"
                  variant="gold"
                  className="w-full font-extrabold"
                  onClick={() => {
                    if (activeReceipt.total <= 0) {
                      toast.error("प्रथम विक्री प्रमाण व दर भरा");
                      return;
                    }
                    void posBillPdf(d, activeReceipt);
                    toast.success("मराठी बिल PDF तयार झाले!");
                  }}
                >
                  <FileDown className="size-4" />
                  <span>प्रिंट / PDF</span>
                </Button>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-xs text-muted-foreground"
                  onClick={() => window.print()}
                >
                  <Printer className="size-3.5" />
                  थेट प्रिंट
                </Button>
                {generatedBill ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="text-xs"
                    onClick={resetForNewBill}
                  >
                    <RotateCcw className="size-3.5" />
                    नवीन बिल तयार करा
                  </Button>
                ) : null}
              </div>
            </Panel>
          </div>
        </div>

        {/* Recent POS Bills History */}
        <Panel>
          <SectionHeader
            title="अलीकडील विक्री बिले"
            sub="कोणत्याही बिलावर क्लिक करून पावती पहा, PDF काढा किंवा WhatsApp वर पाठवा"
          />

          {recentSales.length === 0 ? (
            <EmptyNote>अजून कोणतीही विक्री नोंद नाही. वरून पहिले बिल तयार करा.</EmptyNote>
          ) : (
            <>
              <ul className="grid gap-2.5 md:hidden">
                {recentSales.map(({ sale: s, idx }) => {
                  const cust = d.customers.find((c) => c.id === s.customerId);
                  const due = Math.max(0, s.total - s.paid);
                  const payload = saleToBillPayload(s, d.customers, idx);

                  return (
                    <li
                      key={`m-${s.id}`}
                      className="grid gap-2 rounded-2xl border border-card-line bg-background p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="break-words text-sm font-bold text-foreground">
                            {cust?.name || "रोख ग्राहक"}
                          </div>
                          <div className="mt-0.5 break-words text-xs font-medium text-muted-foreground">
                            {payload.itemLabel} · {payload.qtyLabel}
                          </div>
                          <div className="mt-0.5 text-[11px] text-muted-foreground">
                            {formatDate(s.date)}
                          </div>
                          <OfflineQueuedBadge recordId={s.id} />
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="font-display text-base font-extrabold tabular-nums text-primary">
                            {fmtRupee(s.total)}
                          </div>
                          <span
                            className={cn(
                              "mt-1 inline-block rounded-md px-2 py-0.5 text-[11px] font-bold",
                              due > 0
                                ? "bg-tint-rose text-tint-rose-ink"
                                : "bg-tint-green text-tint-green-ink",
                            )}
                          >
                            {due > 0
                              ? `बाकी ${fmtRupee(due)}`
                              : s.payMode === "bank"
                                ? "UPI जमा"
                                : "रोख जमा"}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="soft"
                          onClick={() => {
                            setGeneratedBill(payload);
                            toast.success(`बिल ${payload.billNo} पावती उघडली`);
                          }}
                        >
                          <Receipt className="size-3.5" />
                          पावती
                        </Button>
                        <RowActions
                          onEdit={() => open("sale", { editId: s.id })}
                          onDelete={() => {
                            farm.deleteSale(s.id);
                            toast.success("विक्री बिल हटवले व स्टॉक जुळवला");
                          }}
                          confirmText="हे विक्री बिल हटवायचे का? स्टॉक व हिशोब आपोआप जुळवला जाईल."
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="hidden w-full max-w-full overflow-x-auto md:block">
                <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b text-xs font-bold text-muted-foreground">
                      <th className="py-2 pr-3">तारीख</th>
                      <th className="py-2 pr-3">ग्राहक</th>
                      <th className="py-2 pr-3">तपशील</th>
                      <th className="py-2 pr-3 text-right">रक्कम</th>
                      <th className="py-2 pr-3">स्थिती</th>
                      <th className="py-2 text-right">पावती / दुरुस्ती</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {recentSales.map(({ sale: s, idx }) => {
                      const cust = d.customers.find((c) => c.id === s.customerId);
                      const due = Math.max(0, s.total - s.paid);
                      const payload = saleToBillPayload(s, d.customers, idx);

                      return (
                        <tr key={s.id} className="align-middle">
                          <td className="whitespace-nowrap py-2.5 pr-3 text-muted-foreground">
                            {formatDate(s.date)}
                          </td>
                          <td className="py-2.5 pr-3 font-semibold text-foreground">
                            {cust?.name || "रोख ग्राहक"}
                          </td>
                          <td className="py-2.5 pr-3 text-foreground">
                            <div>
                              {payload.itemLabel} · {payload.qtyLabel}
                            </div>
                            <OfflineQueuedBadge recordId={s.id} />
                          </td>
                          <td className="whitespace-nowrap py-2.5 pr-3 text-right font-bold tabular-nums text-primary">
                            {fmtRupee(s.total)}
                          </td>
                          <td className="whitespace-nowrap py-2.5 pr-3">
                            <span
                              className={cn(
                                "inline-block rounded-md px-2 py-0.5 text-[11px] font-bold",
                                due > 0
                                  ? "bg-tint-rose text-tint-rose-ink"
                                  : "bg-tint-green text-tint-green-ink",
                              )}
                            >
                              {due > 0
                                ? `बाकी ${fmtRupee(due)}`
                                : s.payMode === "bank"
                                  ? "UPI जमा"
                                  : "रोख जमा"}
                            </span>
                          </td>
                          <td className="whitespace-nowrap py-2.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                variant="soft"
                                className="min-h-[36px] px-2.5 text-xs"
                                onClick={() => {
                                  setGeneratedBill(payload);
                                  toast.success(`बिल ${payload.billNo} पावती उघडली`);
                                }}
                              >
                                <Receipt className="size-3.5" />
                                पावती
                              </Button>
                              <RowActions
                                onEdit={() => open("sale", { editId: s.id })}
                                onDelete={() => {
                                  farm.deleteSale(s.id);
                                  toast.success("विक्री बिल हटवले व स्टॉक जुळवला");
                                }}
                                confirmText="हे विक्री बिल हटवायचे का? स्टॉक व हिशोब आपोआप जुळवला जाईल."
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Panel>
      </ProRouteGuard>
    </div>
  );
}
