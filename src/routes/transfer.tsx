import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Bird,
  Check,
  Egg,
  Landmark,
  Trash2,
  Truck,
  Wallet,
  Warehouse,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ProRouteGuard } from "@/components/farm/pro-activation";
import { EmptyNote, PageTitle, Panel, SectionHeader, StatCard } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { batchBirds, cashBankBalances, eggStock, isBatchActive, totalBirds } from "@/lib/farm/calc";
import { formatDate, todayStr } from "@/lib/farm/dates";
import { fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import type { TransferType, TransferUnit } from "@/lib/farm/types";
import { useToday } from "@/lib/farm/use-today";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/transfer")({
  head: () => ({
    meta: [
      { title: "ट्रान्स्फर | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content: "पक्षी विक्रीसाठी रवाना, शेड / बॅच बदल आणि रोख ↔ बँक पैसे ट्रान्स्फर नोंदवा.",
      },
      { property: "og:title", content: "ट्रान्स्फर | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "पक्षी विक्रीसाठी रवाना, शेड / बॅच बदल आणि रोख ↔ बँक पैसे ट्रान्स्फर नोंदवा.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TransferPage,
});

const TRANSFER_TYPES: {
  id: TransferType;
  label: string;
  shortLabel: string;
  icon: typeof Truck;
}[] = [
  {
    id: "dispatch",
    label: "पक्षी विक्रीसाठी रवाना (व्यापारी / गाडी लोडिंग)",
    shortLabel: "व्यापारी रवानगी",
    icon: Truck,
  },
  {
    id: "shed",
    label: "शेड / बॅच बदल (एका बॅचमधून दुसऱ्यात)",
    shortLabel: "शेड / बॅच बदल",
    icon: Warehouse,
  },
  {
    id: "cash_bank",
    label: "रोख ↔ बँक पैसे ट्रान्स्फर",
    shortLabel: "रोख ↔ बँक",
    icon: Landmark,
  },
];

function TransferPage() {
  const d = useFarm();
  const today = useToday();
  const [transferType, setTransferType] = useState<TransferType>("dispatch");
  const [date, setDate] = useState("");

  useEffect(() => {
    if (today && !date) setDate(today);
  }, [today, date]);

  const activeBatches = d.batches.filter(isBatchActive);
  const selectableBatches = activeBatches.length > 0 ? activeBatches : d.batches;

  const [batchId, setBatchId] = useState(() => selectableBatches[0]?.id ?? "");
  const [toBatchId, setToBatchId] = useState("");
  const [unit, setUnit] = useState<TransferUnit>("birds");
  const [qty, setQty] = useState("");
  const [avgWeightKg, setAvgWeightKg] = useState("");
  const [destination, setDestination] = useState("");
  const [cashDirection, setCashDirection] = useState<"cash_to_bank" | "bank_to_cash">(
    "cash_to_bank",
  );
  const [amount, setAmount] = useState("");
  const [vehicleOrNote, setVehicleOrNote] = useState("");
  const [filterType, setFilterType] = useState<"all" | TransferType>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const selectedBatch =
    d.batches.find((b) => b.id === batchId) ?? selectableBatches[0] ?? undefined;
  const effectiveBatchId = selectedBatch?.id ?? "";
  const availableInBatch = effectiveBatchId ? Math.max(0, batchBirds(d, effectiveBatchId)) : 0;

  const targetBatches = selectableBatches.filter((b) => b.id !== effectiveBatchId);
  const effectiveToBatchId = targetBatches.some((b) => b.id === toBatchId) ? toBatchId : "";

  const liveBirdsTotal = Math.max(0, totalBirds(d));
  const availableEggs = Math.max(0, eggStock(d));
  const balances = cashBankBalances(d);

  const qtyNum = Math.max(0, Math.round(Number(qty) || 0));
  const avgWtNum = Math.max(0, Number(avgWeightKg) || 0);
  const totalWeightKg = qtyNum > 0 && avgWtNum > 0 ? Math.round(qtyNum * avgWtNum * 100) / 100 : 0;
  const amountNum = Math.max(0, Number(amount) || 0);

  const remainingBatchAfter =
    transferType !== "cash_bank" && (transferType === "shed" || unit === "birds")
      ? availableInBatch - qtyNum
      : availableInBatch;

  const transfers = [...(d.transfers ?? [])]
    .filter((t) => filterType === "all" || t.type === filterType)
    .sort((a, b) => b.date.localeCompare(a.date));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveDate = date || today || todayStr();

    if (transferType === "cash_bank") {
      if (amountNum <= 0) {
        toast.error("ट्रान्स्फर रक्कम (₹) भरा");
        return;
      }
      const dirLabel = cashDirection === "cash_to_bank" ? "रोख → बँक" : "बँक → रोख";
      farm.addTransfer({
        date: effectiveDate,
        type: "cash_bank",
        batchId: "",
        qty: 0,
        destination: destination.trim() || dirLabel,
        cashDirection,
        amount: amountNum,
        note: vehicleOrNote.trim(),
      });
      toast.success(`${dirLabel} (${fmtRupee(amountNum)}) नोंद जतन झाली!`);
      setAmount("");
      setDestination("");
      setVehicleOrNote("");
      return;
    }

    if (qtyNum <= 0) {
      toast.error(
        unit === "trays" && transferType === "dispatch" ? "ट्रे संख्या भरा" : "पक्षी संख्या भरा",
      );
      return;
    }

    if ((transferType === "shed" || unit === "birds") && !effectiveBatchId) {
      toast.error("कृपया बॅच निवडा");
      return;
    }

    if ((transferType === "shed" || unit === "birds") && qtyNum > availableInBatch) {
      toast.error(`निवडलेल्या बॅचमध्ये सध्या फक्त ${fmtNum(availableInBatch)} पक्षी उपलब्ध आहेत`);
      return;
    }

    if (transferType === "dispatch" && unit === "trays" && qtyNum * 30 > availableEggs) {
      toast.error(`उपलब्ध साठ्यात सध्या फक्त ${fmtNum(availableEggs)} अंडी आहेत`);
      return;
    }

    const targetBatch = effectiveToBatchId
      ? d.batches.find((b) => b.id === effectiveToBatchId)
      : undefined;

    const finalDestination =
      destination.trim() ||
      (transferType === "shed" ? targetBatch?.name || "नवीन शेड / मोकळे पक्षी" : "व्यापारी रवानगी");

    farm.addTransfer({
      date: effectiveDate,
      type: transferType,
      batchId: effectiveBatchId,
      ...(transferType === "shed" && effectiveToBatchId ? { toBatchId: effectiveToBatchId } : {}),
      qty: qtyNum,
      unit: transferType === "dispatch" ? unit : "birds",
      ...(avgWtNum > 0 ? { avgWeightKg: avgWtNum, totalWeightKg } : {}),
      destination: finalDestination,
      note: vehicleOrNote.trim(),
    });

    if (transferType === "dispatch") {
      toast.success(
        unit === "trays"
          ? `${fmtNum(qtyNum)} ट्रे (${fmtNum(qtyNum * 30)} अंडी) रवाना नोंदवली!`
          : `${fmtNum(qtyNum)} पक्षी रवाना नोंदवले व बॅच संख्या अपडेट झाली!`,
      );
    } else {
      toast.success(`${fmtNum(qtyNum)} पक्षी ${finalDestination} मध्ये ट्रान्स्फर केले!`);
    }

    setQty("");
    setAvgWeightKg("");
    setDestination("");
    setVehicleOrNote("");
  };

  const batchLabel = (id: string) => d.batches.find((b) => b.id === id)?.name ?? "बॅच";

  return (
    <div className="grid w-full min-w-0 gap-5">
      <PageTitle
        title="ट्रान्स्फर"
        sub="पक्षी विक्री रवानगी, शेड / बॅच बदल आणि रोख ↔ बँक पैसे ट्रान्स्फर नोंदवा"
      />

      <ProRouteGuard feature="ट्रान्स्फर">
        {/* Live Stock & Balance Summary */}
        <div className="grid grid-cols-1 gap-3 @2xs:grid-cols-2 @xl:grid-cols-4" data-no-translate>
          <StatCard
            label="सध्याचे जिवंत पक्षी"
            value={fmtNum(liveBirdsTotal)}
            icon={Bird}
            tint="green"
            featured
          />
          <StatCard
            label="उपलब्ध अंडी"
            value={fmtNum(availableEggs)}
            icon={Egg}
            tint="amber"
            sub={`${fmtNum(Math.floor(availableEggs / 30))} ट्रे + ${fmtNum(availableEggs % 30)} नग`}
          />
          <StatCard
            label="रोख शिल्लक"
            value={fmtRupee(balances.cashBalance)}
            icon={Wallet}
            tint="sky"
          />
          <StatCard
            label="बँक / UPI शिल्लक"
            value={fmtRupee(balances.bankBalance)}
            icon={Landmark}
            tint="lilac"
          />
        </div>

        {/* New Transfer Entry Form */}
        <Panel>
          <SectionHeader
            title="नवीन ट्रान्स्फर / रवानगी नोंदवा"
            sub="योग्य प्रकार निवडा — बॅच पक्षी संख्या व शिल्लक आपोआप अपडेट होईल"
          />

          <form onSubmit={handleSave} className="grid gap-4">
            {/* Transfer Type Selector */}
            <div className="grid gap-1.5">
              <span className="text-sm font-semibold text-foreground">प्रकार निवडा</span>
              <div className="grid grid-cols-1 gap-2 @md:grid-cols-3">
                {TRANSFER_TYPES.map((opt) => {
                  const active = transferType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setTransferType(opt.id);
                        if (opt.id !== "dispatch") setUnit("birds");
                      }}
                      className={cn(
                        "flex min-w-0 items-center gap-2.5 rounded-2xl border p-3 text-left text-xs font-bold transition-colors sm:text-sm",
                        active
                          ? "border-pine bg-pine text-pine-foreground shadow-sm"
                          : "border-card-line bg-background text-foreground hover:bg-muted/60",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-9 shrink-0 place-items-center rounded-xl",
                          active ? "bg-gold text-gold-foreground" : "bg-tint-green text-primary",
                        )}
                      >
                        <opt.icon className="size-4" />
                      </span>
                      <span className="min-w-0 break-words leading-snug">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {transferType === "cash_bank" ? (
              <>
                <div className="grid gap-1.5">
                  <span className="text-sm font-semibold text-foreground">ट्रान्स्फर दिशा</span>
                  <div className="grid grid-cols-1 gap-2 @xs:grid-cols-2">
                    {(
                      [
                        { id: "cash_to_bank", label: "रोख → बँक जमा (Bank Deposit)" },
                        { id: "bank_to_cash", label: "बँक → रोख काढले (Cash Withdrawal)" },
                      ] as const
                    ).map((dir) => (
                      <button
                        key={dir.id}
                        type="button"
                        onClick={() => setCashDirection(dir.id)}
                        className={cn(
                          "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors sm:text-sm",
                          cashDirection === dir.id
                            ? "border-gold bg-gold text-gold-foreground"
                            : "bg-background text-foreground hover:bg-muted/60",
                        )}
                      >
                        <ArrowLeftRight className="size-4 shrink-0" />
                        <span>{dir.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 @sm:grid-cols-3">
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-foreground">रक्कम (₹)</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      className="field"
                      placeholder="उदा. 5000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-foreground">तारीख</span>
                    <input
                      type="date"
                      className="field"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-foreground">
                      खाते / बँकेचे नाव (ऐच्छिक)
                    </span>
                    <input
                      type="text"
                      className="field"
                      placeholder="उदा. SBI / PhonePe खाते"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                    />
                  </label>
                </div>

                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold text-foreground">तपशील / टीप (ऐच्छिक)</span>
                  <input
                    type="text"
                    className="field"
                    placeholder="उदा. आठवड्याची रोख रक्कम बँकेत भरली"
                    value={vehicleOrNote}
                    onChange={(e) => setVehicleOrNote(e.target.value)}
                  />
                </label>
              </>
            ) : (
              <>
                {/* Batch & Unit / Target selection */}
                <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-foreground">बॅच निवडा</span>
                    <select
                      className="field"
                      value={effectiveBatchId}
                      onChange={(e) => setBatchId(e.target.value)}
                    >
                      {selectableBatches.length === 0 ? (
                        <option value="">कोणतीही बॅच उपलब्ध नाही</option>
                      ) : (
                        selectableBatches.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name} · {fmtNum(Math.max(0, batchBirds(d, b.id)))} पक्षी शिल्लक
                          </option>
                        ))
                      )}
                    </select>
                  </label>

                  {transferType === "shed" ? (
                    <label className="grid gap-1.5">
                      <span className="text-sm font-semibold text-foreground">
                        कोणत्या बॅच / शेडमध्ये?
                      </span>
                      <select
                        className="field"
                        value={effectiveToBatchId}
                        onChange={(e) => setToBatchId(e.target.value)}
                      >
                        <option value="">नवीन शेड / मोकळे पक्षी (नाव खाली लिहा)</option>
                        {targetBatches.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name} ({fmtNum(Math.max(0, batchBirds(d, b.id)))} पक्षी)
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <div className="grid gap-1.5">
                      <span className="text-sm font-semibold text-foreground">एकक निवडा</span>
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            { id: "birds", label: "पक्षी संख्या" },
                            { id: "trays", label: "अंडी ट्रे (30/ट्रे)" },
                          ] as const
                        ).map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => setUnit(u.id)}
                            className={cn(
                              "h-11 rounded-xl border px-2 text-xs font-bold transition-colors sm:text-sm",
                              unit === u.id
                                ? "border-gold bg-gold text-gold-foreground"
                                : "bg-background text-foreground hover:bg-muted/60",
                            )}
                          >
                            {u.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Quantity, Avg Weight, Destination */}
                <div className="grid grid-cols-1 gap-3 @sm:grid-cols-3">
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-foreground">
                      {transferType === "dispatch" && unit === "trays"
                        ? "ट्रे संख्या (पक्षी संख्या / ट्रे)"
                        : "पक्षी संख्या / ट्रे"}
                    </span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="1"
                      step="1"
                      className="field"
                      placeholder={unit === "trays" ? "उदा. 10 ट्रे" : "उदा. 50 पक्षी"}
                      value={qty}
                      onChange={(e) => setQty(e.target.value)}
                    />
                  </label>

                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-foreground">
                      सरासरी वजन किलो (ऐच्छिक)
                    </span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      className="field"
                      placeholder="उदा. 1.35"
                      value={avgWeightKg}
                      onChange={(e) => setAvgWeightKg(e.target.value)}
                    />
                  </label>

                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-foreground">
                      {transferType === "shed" ? "शेड / बॅचचे नाव" : "व्यापारी किंवा शेडचे नाव"}
                    </span>
                    <input
                      type="text"
                      className="field"
                      placeholder={
                        transferType === "shed"
                          ? "उदा. शेड क्र. 2 (बॅच B)"
                          : "उदा. सह्याद्री ट्रेडर्स, सातारा"
                      }
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                    />
                  </label>
                </div>

                {/* Live Impact Strip */}
                {effectiveBatchId || qtyNum > 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/20 bg-tint-green px-3.5 py-2.5 text-xs font-bold text-tint-green-ink">
                    <span>
                      {transferType === "dispatch" && unit === "trays" ? (
                        <>
                          एकूण अंडी रवाना: <b>{fmtNum(qtyNum * 30)} नग</b> · शिल्लक राहतील:{" "}
                          <b>{fmtNum(Math.max(0, availableEggs - qtyNum * 30))} अंडी</b>
                        </>
                      ) : (
                        <>
                          बॅचमधील सध्याचे पक्षी: <b>{fmtNum(availableInBatch)}</b> → ट्रान्स्फरनंतर शिल्लक:{" "}
                          <b>{fmtNum(Math.max(0, remainingBatchAfter))} पक्षी</b>
                        </>
                      )}
                    </span>
                    {totalWeightKg > 0 ? (
                      <span className="rounded-lg bg-white/70 px-2 py-0.5 text-primary tabular-nums">
                        एकूण अंदाजित वजन: {fmtNum(totalWeightKg)} किलो
                      </span>
                    ) : null}
                  </div>
                ) : null}

                {/* Date & Vehicle / Notes */}
                <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-foreground">तारीख</span>
                    <input
                      type="date"
                      className="field"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-foreground">
                      तारीख व तपशील (गाडी क्र. / वाहन / टीप)
                    </span>
                    <input
                      type="text"
                      className="field"
                      placeholder="उदा. गाडी क्र. MH-11-AB-4512 · सकाळी लोडिंग"
                      value={vehicleOrNote}
                      onChange={(e) => setVehicleOrNote(e.target.value)}
                    />
                  </label>
                </div>
              </>
            )}

            <Button type="submit" size="lg" className="w-full sm:w-auto sm:justify-self-start">
              <Check className="size-4" />
              <span>ट्रान्स्फर नोंद जतन करा</span>
            </Button>
          </form>
        </Panel>

        {/* Transfer History Table */}
        <Panel>
          <SectionHeader
            title="मागील ट्रान्स्फर व रवानगी नोंदी"
            sub={`एकूण ${fmtNum(transfers.length)} नोंदी`}
            right={
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    ["all", "सर्व"],
                    ["dispatch", "रवानगी"],
                    ["shed", "शेड बदल"],
                    ["cash_bank", "रोख ↔ बँक"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setFilterType(val)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-bold transition-colors",
                      filterType === val
                        ? "bg-pine text-pine-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            }
          />

          {transfers.length === 0 ? (
            <EmptyNote>अजून कोणतीही ट्रान्स्फर नोंद नाही. वरून पहिली नोंद करा.</EmptyNote>
          ) : (
            <div className="w-full max-w-full overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b text-xs font-bold text-muted-foreground">
                    <th className="py-2 pr-3">तारीख</th>
                    <th className="py-2 pr-3">प्रकार</th>
                    <th className="py-2 pr-3">बॅच / दिशा</th>
                    <th className="py-2 pr-3">संख्या / वजन</th>
                    <th className="py-2 pr-3">व्यापारी / शेड</th>
                    <th className="py-2 pr-3">तपशील</th>
                    <th className="py-2 text-right">हटवा</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {transfers.map((tr) => {
                    const typeBadge =
                      tr.type === "dispatch"
                        ? { label: "रवानगी", cls: "bg-tint-amber text-tint-amber-ink" }
                        : tr.type === "shed"
                          ? { label: "शेड बदल", cls: "bg-tint-green text-tint-green-ink" }
                          : { label: "रोख ↔ बँक", cls: "bg-tint-sky text-tint-sky-ink" };

                    const batchCol =
                      tr.type === "cash_bank"
                        ? tr.cashDirection === "cash_to_bank"
                          ? "रोख → बँक"
                          : "बँक → रोख"
                        : tr.type === "shed"
                          ? `${batchLabel(tr.batchId)} → ${
                              tr.toBatchId ? batchLabel(tr.toBatchId) : tr.destination
                            }`
                          : batchLabel(tr.batchId);

                    const qtyCol =
                      tr.type === "cash_bank"
                        ? fmtRupee(tr.amount ?? 0)
                        : `${fmtNum(tr.qty)} ${tr.unit === "trays" ? "ट्रे" : "पक्षी"}${
                            tr.avgWeightKg ? ` · ${tr.avgWeightKg} कि.` : ""
                          }`;

                    return (
                      <tr key={tr.id} className="align-middle">
                        <td className="whitespace-nowrap py-2.5 pr-3 text-muted-foreground">
                          {formatDate(tr.date)}
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-3">
                          <span
                            className={cn(
                              "inline-block rounded-md px-2 py-0.5 text-[11px] font-bold",
                              typeBadge.cls,
                            )}
                          >
                            {typeBadge.label}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 font-semibold text-foreground">{batchCol}</td>
                        <td className="whitespace-nowrap py-2.5 pr-3 font-bold tabular-nums text-primary">
                          {qtyCol}
                        </td>
                        <td className="py-2.5 pr-3 text-foreground">{tr.destination}</td>
                        <td className="max-w-[180px] truncate py-2.5 pr-3 text-muted-foreground">
                          {tr.note || "—"}
                        </td>
                        <td className="whitespace-nowrap py-2.5 text-right">
                          {confirmDeleteId === tr.id ? (
                            <span className="inline-flex items-center gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                className="h-7 px-2 text-xs"
                                onClick={() => {
                                  farm.deleteTransfer(tr.id);
                                  setConfirmDeleteId(null);
                                  toast.success("ट्रान्स्फर नोंद हटवली व साठा जुळवला");
                                }}
                              >
                                हो
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="soft"
                                className="h-7 px-2 text-xs"
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                नाही
                              </Button>
                            </span>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              aria-label="ट्रान्स्फर हटवा"
                              className="h-8 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => setConfirmDeleteId(tr.id)}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </ProRouteGuard>
    </div>
  );
}
