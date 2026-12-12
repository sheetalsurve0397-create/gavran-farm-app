import { createFileRoute } from "@tanstack/react-router";
import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  HandCoins,
  MessageCircle,
  Phone,
  Plus,
  Search,
  X,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ProRouteGuard } from "@/components/farm/pro-activation";
import { RowActions } from "@/components/farm/row-actions";
import { EmptyNote, PageTitle, Panel, SectionHeader, StatCard } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  batchBirds,
  isBatchActive,
  normalizeWaPhoneNumber,
  ORDER_ITEM_LABELS,
  ordersSummary,
  orderUnitLabel,
  sortedOrders,
} from "@/lib/farm/calc";
import { addDays, formatDate, todayStr } from "@/lib/farm/dates";
import { fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import type { FarmOrder, OrderItemKind, OrderUnit, PayMode } from "@/lib/farm/types";
import { useToday } from "@/lib/farm/use-today";
import { cn } from "@/lib/utils";

const DESC = "ग्राहकांचे अ‍ॅडव्हान्स ऑर्डर्स, डिलिव्हरी वेळापत्रक, जमा अ‍ॅडव्हान्स व स्टॉक बिलिंग.";

export const Route = createFileRoute("/showcase")({
  head: () => ({
    meta: [
      { title: "ऑर्डर्स व डिलिव्हरी | GavRan Farm · Smart Tracker" },
      { name: "description", content: DESC },
      { property: "og:title", content: "ऑर्डर्स व डिलिव्हरी | GavRan Farm · Smart Tracker" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrdersPage,
});

type StatusFilter = "all" | "pending" | "delivered";

const DEFAULT_UNIT_BY_KIND: Record<OrderItemKind, OrderUnit> = {
  eggs: "tray",
  live_birds: "piece",
  chicks: "piece",
  manure: "bag",
};

const ORDER_ITEM_OPTIONS: { kind: OrderItemKind; label: string }[] = [
  { kind: "eggs", label: "अंडी (ट्रे / नग)" },
  { kind: "live_birds", label: "जिवंत पक्षी (नग / किलो)" },
  { kind: "chicks", label: "पिल्ले (Chicks)" },
  { kind: "manure", label: "कोंबडी खत (गोणी)" },
];

function num(v: string): number {
  const parsed = Number(v);
  return Number.isFinite(parsed) ? parsed : 0;
}

function OrdersPage() {
  const d = useFarm();
  const today = useToday();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<FarmOrder | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  // Order form state
  const [customerId, setCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [itemKind, setItemKind] = useState<OrderItemKind>("eggs");
  const [unit, setUnit] = useState<OrderUnit>("tray");
  const [batchId, setBatchId] = useState("");
  const [birdHeadCount, setBirdHeadCount] = useState("");
  const [qty, setQty] = useState("");
  const [rate, setRate] = useState("");
  const [advancePaid, setAdvancePaid] = useState("");
  const [payMode, setPayMode] = useState<PayMode>("cash");
  const [deliveryDate, setDeliveryDate] = useState(todayStr());
  const [note, setNote] = useState("");

  const activeBatches = d.batches.filter(isBatchActive);
  const summary = ordersSummary(d, today);
  const allOrders = useMemo(() => sortedOrders(d), [d]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allOrders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = [
        o.customerName,
        o.customerPhone,
        ORDER_ITEM_LABELS[o.itemKind],
        o.deliveryDate,
        formatDate(o.deliveryDate),
        o.note,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allOrders, search, statusFilter]);

  const qtyVal = Math.max(0, num(qty));
  const rateVal = Math.max(0, num(rate));
  const totalVal = Math.round(qtyVal * rateVal * 100) / 100;
  const advanceVal = Math.min(totalVal, Math.max(0, num(advancePaid)));
  const remainingVal = Math.max(0, Math.round((totalVal - advanceVal) * 100) / 100);

  function openNewOrder() {
    const defaultDate = today || todayStr();
    setEditingOrder(null);
    setCustomerId("");
    setCustomerName("");
    setCustomerPhone("");
    setItemKind("eggs");
    setUnit("tray");
    setBatchId("");
    setBirdHeadCount("");
    setQty("");
    setRate("");
    setAdvancePaid("");
    setPayMode("cash");
    setDeliveryDate(defaultDate);
    setNote("");
    setModalOpen(true);
  }

  function openEditOrder(o: FarmOrder) {
    setEditingOrder(o);
    setCustomerId(o.customerId);
    setCustomerName(o.customerName);
    setCustomerPhone(o.customerPhone);
    setItemKind(o.itemKind);
    setUnit(o.unit);
    setBatchId(o.batchId ?? "");
    setBirdHeadCount(o.birdHeadCount ? String(o.birdHeadCount) : "");
    setQty(String(o.qty));
    setRate(String(o.rate));
    setAdvancePaid(o.advancePaid > 0 ? String(o.advancePaid) : "");
    setPayMode(o.payMode ?? "cash");
    setDeliveryDate(o.deliveryDate);
    setNote(o.note);
    setModalOpen(true);
  }

  function handleCustomerPick(pickedId: string) {
    setCustomerId(pickedId);
    if (!pickedId) return;
    const found = d.customers.find((c) => c.id === pickedId);
    if (found) {
      setCustomerName(found.name);
      setCustomerPhone(found.phone);
    }
  }

  function handleItemKindChange(nextKind: OrderItemKind) {
    setItemKind(nextKind);
    setUnit(DEFAULT_UNIT_BY_KIND[nextKind]);
    if (nextKind === "eggs" || nextKind === "manure") {
      setBatchId("");
      setBirdHeadCount("");
    }
  }

  function handleSaveOrder(e: FormEvent) {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();

    if (!cleanName) {
      toast.error("ग्राहकाचे नाव भरा");
      return;
    }
    if (qtyVal <= 0 || rateVal <= 0) {
      toast.error("प्रमाण आणि दर (₹) भरा");
      return;
    }
    if (!deliveryDate) {
      toast.error("डिलिव्हरी तारीख निवडा");
      return;
    }
    if (num(advancePaid) > totalVal && totalVal > 0) {
      toast.error("अ‍ॅडव्हान्स रक्कम एकूण रकमेपेक्षा जास्त असू शकत नाही");
      return;
    }

    const headCountVal =
      itemKind === "live_birds" && unit === "kg" ? Math.max(0, Math.round(num(birdHeadCount))) : 0;

    const payload: Omit<FarmOrder, "id"> = {
      orderDate: editingOrder?.orderDate ?? (today || todayStr()),
      deliveryDate,
      customerId,
      customerName: cleanName,
      customerPhone: cleanPhone,
      itemKind,
      unit,
      qty: qtyVal,
      ...(headCountVal > 0 ? { birdHeadCount: headCountVal } : {}),
      ...(batchId && (itemKind === "live_birds" || itemKind === "chicks") ? { batchId } : {}),
      rate: rateVal,
      total: totalVal,
      advancePaid: advanceVal,
      payMode,
      status: editingOrder?.status ?? "pending",
      ...(editingOrder?.deliveredDate ? { deliveredDate: editingOrder.deliveredDate } : {}),
      ...(editingOrder?.saleId ? { saleId: editingOrder.saleId } : {}),
      note: note.trim(),
    };

    if (editingOrder) {
      farm.updateOrder(editingOrder.id, payload);
      toast.success("ऑर्डर अपडेट झाली");
    } else {
      farm.addOrder(payload);
      toast.success("नवीन ऑर्डर नोंदवली");
    }
    setModalOpen(false);
  }

  function handleCompleteOrder(order: FarmOrder) {
    const remaining = Math.max(0, Math.round((order.total - order.advancePaid) * 100) / 100);
    const unitText = orderUnitLabel(order.itemKind, order.unit);
    const res = farm.completeOrder(order.id, today || todayStr());
    if (!res.ok) {
      toast.error("ही ऑर्डर आधीच पूर्ण झाली आहे");
      return;
    }
    toast.success(
      `डिलिव्हरी पूर्ण! ${fmtNum(order.qty)} ${unitText} स्टॉक मधून वजा व ${
        remaining > 0 ? `बाकी ${fmtRupee(remaining)}` : fmtRupee(order.total)
      } हिशोबात जमा झाले`,
    );
  }

  const farmName = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";

  function orderWhatsappUrl(o: FarmOrder): string {
    const unitText = orderUnitLabel(o.itemKind, o.unit);
    const rem = Math.max(0, Math.round((o.total - o.advancePaid) * 100) / 100);
    const text = [
      `नमस्कार ${o.customerName} जी,`,
      `${farmName} तर्फे ऑर्डर माहिती:`,
      `प्रकार: ${ORDER_ITEM_LABELS[o.itemKind]} · ${fmtNum(o.qty)} ${unitText}`,
      `डिलिव्हरी तारीख: ${formatDate(o.deliveryDate)}`,
      `एकूण रक्कम: ${fmtRupee(o.total)}`,
      o.advancePaid > 0 ? `जमा अ‍ॅडव्हान्स: ${fmtRupee(o.advancePaid)}` : "",
      rem > 0 ? `बाकी रक्कम: ${fmtRupee(rem)}` : "पूर्ण जमा",
      `धन्यवाद!`,
    ]
      .filter(Boolean)
      .join("\n");
    const waPhone = normalizeWaPhoneNumber(o.customerPhone);
    const encoded = encodeURIComponent(text);
    return waPhone ? `https://wa.me/${waPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }

  const baseDate = today || todayStr();

  return (
    <div className="grid w-full min-w-0 gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageTitle
          title="ऑर्डर्स व डिलिव्हरी"
          sub="अ‍ॅडव्हान्स ऑर्डर बुकिंग, डिलिव्हरी तारीख व थेट स्टॉक बिलिंग"
        />
        <Button onClick={openNewOrder} className="shrink-0">
          <Plus className="size-4" />+ नवीन ऑर्डर नोंदवा
        </Button>
      </div>

      <ProRouteGuard feature="ऑर्डर्स">
        <div className="grid grid-cols-1 gap-3 @md:grid-cols-3">
          <StatCard
            label="प्रलंबित ऑर्डर्स (Pending)"
            value={fmtNum(summary.pendingCount)}
            icon={ClipboardList}
            tint="amber"
            featured
            sub={`पूर्ण: ${fmtNum(summary.deliveredCount)}`}
          />
          <StatCard
            label="आजची डिलिव्हरी (Today's Delivery)"
            value={fmtNum(summary.todayDelivery)}
            icon={CalendarCheck}
            tint="sky"
            sub={baseDate ? formatDate(baseDate) : ""}
          />
          <StatCard
            label="मिळालेला अ‍ॅडव्हान्स (₹)"
            value={fmtRupee(summary.advanceTotal)}
            icon={HandCoins}
            tint="green"
            sub="प्रलंबित ऑर्डर्सवरील जमा"
          />
        </div>

        <Panel className="grid gap-4">
          <SectionHeader
            title="ऑर्डर्स यादी"
            sub="डिलिव्हरी तारखेनुसार सर्व सक्रिय व पूर्ण झालेल्या ऑर्डर्स"
            right={
              <span className="text-xs font-bold tabular-nums text-muted-foreground">
                {fmtNum(filteredOrders.length)} ऑर्डर्स
              </span>
            }
          />

          <div className="grid gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ग्राहकाचे नाव, मोबाईल, प्रकार किंवा तारीख शोधा..."
                aria-label="ऑर्डर शोधा"
                className="field pl-9 pr-9"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="शोध साफ करा"
                  className="absolute top-1/2 right-2.5 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="ऑर्डर स्थिती फिल्टर">
              {(
                [
                  { id: "all", label: "सर्व" },
                  { id: "pending", label: "बाकी / Pending" },
                  { id: "delivered", label: "पूर्ण / Delivered" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    "rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors",
                    statusFilter === tab.id
                      ? "border-pine bg-pine text-pine-foreground"
                      : "bg-background text-muted-foreground hover:bg-muted",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {allOrders.length === 0 ? (
            <EmptyNote>
              अजून कोणतीही ऑर्डर नोंदवलेली नाही. वरून &quot;+ नवीन ऑर्डर नोंदवा&quot; दाबून पहिली अ‍ॅडव्हान्स
              ऑर्डर भरा.
            </EmptyNote>
          ) : filteredOrders.length === 0 ? (
            <EmptyNote>या शोध किंवा फिल्टरसाठी ऑर्डर सापडली नाही.</EmptyNote>
          ) : (
            <ul className="grid gap-3">
              {filteredOrders.map((order) => {
                const isPending = order.status === "pending";
                const isToday = isPending && baseDate && order.deliveryDate === baseDate;
                const isOverdue = isPending && baseDate && order.deliveryDate < baseDate;
                const unitText = orderUnitLabel(order.itemKind, order.unit);
                const remaining = Math.max(
                  0,
                  Math.round((order.total - order.advancePaid) * 100) / 100,
                );

                return (
                  <li
                    key={order.id}
                    className={cn(
                      "grid gap-3 rounded-2xl border p-3.5 sm:p-4",
                      isPending ? "border-card-line bg-card" : "border-border bg-muted/40",
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-bold text-foreground">
                            {order.customerName}
                          </span>
                          {order.customerPhone ? (
                            <span className="text-xs font-medium text-muted-foreground tabular-nums">
                              {order.customerPhone}
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-1 text-sm font-semibold text-primary">
                          {ORDER_ITEM_LABELS[order.itemKind]} · {fmtNum(order.qty)} {unitText}
                          {order.birdHeadCount
                            ? ` (${fmtNum(order.birdHeadCount)} पक्षी)`
                            : ""} × {fmtRupee(order.rate)}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {isToday ? (
                          <span className="rounded-lg bg-tint-sky px-2 py-0.5 text-[11px] font-bold text-tint-sky-ink">
                            आजची डिलिव्हरी
                          </span>
                        ) : isOverdue ? (
                          <span className="rounded-lg bg-tint-rose px-2 py-0.5 text-[11px] font-bold text-tint-rose-ink">
                            मुदत उलटली
                          </span>
                        ) : null}
                        <span
                          className={cn(
                            "rounded-lg px-2.5 py-0.5 text-[11px] font-bold",
                            isPending
                              ? "bg-tint-amber text-tint-amber-ink"
                              : "bg-tint-green text-tint-green-ink",
                          )}
                        >
                          {isPending ? "बाकी / Pending" : "पूर्ण / Delivered"}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted/70 p-2.5 text-xs @sm:grid-cols-4">
                      <div className="min-w-0">
                        <div className="text-muted-foreground">डिलिव्हरी तारीख</div>
                        <div className="font-bold text-foreground">
                          {formatDate(order.deliveryDate)}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-muted-foreground">एकूण रक्कम</div>
                        <div className="font-bold tabular-nums text-foreground">
                          {fmtRupee(order.total)}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-muted-foreground">जमा अ‍ॅडव्हान्स</div>
                        <div className="font-bold tabular-nums text-success">
                          {fmtRupee(order.advancePaid)}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-muted-foreground">
                          {isPending ? "बाकी रक्कम" : "डिलिव्हरी स्थिती"}
                        </div>
                        <div
                          className={cn(
                            "font-bold tabular-nums",
                            isPending && remaining > 0 ? "text-destructive" : "text-success",
                          )}
                        >
                          {isPending
                            ? fmtRupee(remaining)
                            : order.deliveredDate
                              ? `पूर्ण (${formatDate(order.deliveredDate)})`
                              : "पूर्ण जमा"}
                        </div>
                      </div>
                    </div>

                    {order.note ? (
                      <p className="text-xs text-muted-foreground">टीप: {order.note}</p>
                    ) : null}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {isPending ? (
                          <Button size="sm" onClick={() => handleCompleteOrder(order)}>
                            <CheckCircle2 className="size-4" />
                            डिलिव्हरी पूर्ण करा (Complete &amp; Bill)
                          </Button>
                        ) : null}

                        {order.customerPhone ? (
                          <>
                            <Button
                              size="sm"
                              asChild
                              className="bg-whatsapp font-bold text-white hover:brightness-95"
                            >
                              <a
                                href={orderWhatsappUrl(order)}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <MessageCircle className="size-4" />
                                WhatsApp
                              </a>
                            </Button>
                            <Button size="sm" variant="soft" asChild>
                              <a href={`tel:${order.customerPhone}`}>
                                <Phone className="size-4" />
                                कॉल
                              </a>
                            </Button>
                          </>
                        ) : null}
                      </div>

                      {isPending ? (
                        <RowActions
                          onEdit={() => openEditOrder(order)}
                          onDelete={() => farm.deleteOrder(order.id)}
                          confirmText="ही ऑर्डर काढायची?"
                        />
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() =>
                            window.confirm("ही पूर्ण झालेली ऑर्डर यादीतून काढायची?") &&
                            farm.deleteOrder(order.id)
                          }
                        >
                          काढा
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </ProRouteGuard>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-bold tracking-normal text-primary">
              {editingOrder ? "ऑर्डर संपादित करा" : "+ नवीन ऑर्डर नोंदवा"}
            </DialogTitle>
            <DialogDescription>
              अ‍ॅडव्हान्स ऑर्डर तपशील, प्रमाण, जमा रक्कम आणि डिलिव्हरी तारीख भरा.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveOrder} className="grid gap-3.5">
            {d.customers.length > 0 ? (
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">
                  जुन्या ग्राहकातून निवडा (ऐच्छिक)
                </span>
                <select
                  className="field"
                  value={customerId}
                  onChange={(e) => handleCustomerPick(e.target.value)}
                >
                  <option value="">नवीन ग्राहक भरा</option>
                  {d.customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                      {c.phone ? ` (${c.phone})` : ""}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">ग्राहकाचे नाव *</span>
                <input
                  required
                  className="field"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (customerId) setCustomerId("");
                  }}
                  placeholder="उदा. रमेश पाटील"
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">मोबाईल नंबर</span>
                <input
                  type="tel"
                  inputMode="tel"
                  className="field"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="उदा. 9876543210"
                />
              </label>
            </div>

            <div className="grid gap-1.5">
              <span className="text-sm font-semibold text-foreground">ऑर्डरचा प्रकार</span>
              <div className="grid grid-cols-2 gap-1.5">
                {ORDER_ITEM_OPTIONS.map((opt) => (
                  <button
                    key={opt.kind}
                    type="button"
                    onClick={() => handleItemKindChange(opt.kind)}
                    className={cn(
                      "rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition-colors",
                      itemKind === opt.kind
                        ? "border-pine bg-pine text-pine-foreground"
                        : "bg-background text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {itemKind === "eggs" ? (
              <div className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">मोजणी एकक</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: "tray", label: "ट्रे (1 ट्रे = 30 अंडी)" },
                      { id: "piece", label: "नग (सुट्टी अंडी)" },
                    ] as const
                  ).map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setUnit(u.id)}
                      className={cn(
                        "h-10 rounded-xl border text-xs font-bold transition-colors",
                        unit === u.id
                          ? "border-pine bg-pine text-pine-foreground"
                          : "bg-background text-muted-foreground",
                      )}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {itemKind === "live_birds" ? (
              <div className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">मोजणी एकक</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: "piece", label: "नग (पक्षी)" },
                      { id: "kg", label: "किलो (वजन)" },
                    ] as const
                  ).map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setUnit(u.id)}
                      className={cn(
                        "h-10 rounded-xl border text-xs font-bold transition-colors",
                        unit === u.id
                          ? "border-pine bg-pine text-pine-foreground"
                          : "bg-background text-muted-foreground",
                      )}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {itemKind === "live_birds" || itemKind === "chicks" ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {activeBatches.length > 0 ? (
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-foreground">बॅच (ऐच्छिक)</span>
                    <select
                      className="field"
                      value={batchId}
                      onChange={(e) => setBatchId(e.target.value)}
                    >
                      <option value="">मुख्य साठा (सर्व पक्षी)</option>
                      {activeBatches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({fmtNum(batchBirds(d, b.id))} पक्षी)
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}

                {itemKind === "live_birds" && unit === "kg" ? (
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-foreground">
                      अंदाजे पक्षी संख्या (स्टॉकसाठी)
                    </span>
                    <input
                      type="number"
                      min="1"
                      inputMode="numeric"
                      className="field"
                      value={birdHeadCount}
                      onChange={(e) => setBirdHeadCount(e.target.value)}
                      placeholder="उदा. 10"
                    />
                  </label>
                ) : null}
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">
                  प्रमाण ({orderUnitLabel(itemKind, unit)}) *
                </span>
                <input
                  required
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  className="field"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  placeholder="0"
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">
                  दर (₹ / {orderUnitLabel(itemKind, unit)}) *
                </span>
                <input
                  required
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  className="field"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  placeholder="0"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">जमा अ‍ॅडव्हान्स (₹)</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  className="field"
                  value={advancePaid}
                  onChange={(e) => setAdvancePaid(e.target.value)}
                  placeholder="0"
                />
              </label>

              <div className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">पेमेंट प्रकार</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: "cash", label: "रोख" },
                      { id: "bank", label: "ऑनलाईन / UPI" },
                    ] as const
                  ).map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPayMode(pm.id)}
                      className={cn(
                        "h-11 rounded-xl border text-xs font-bold transition-colors",
                        payMode === pm.id
                          ? "border-pine bg-pine text-pine-foreground"
                          : "bg-background text-muted-foreground",
                      )}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-muted p-3 text-center text-xs">
              <div className="min-w-0">
                <div className="text-muted-foreground">एकूण रक्कम ₹</div>
                <div className="mt-0.5 font-display text-sm font-bold tabular-nums text-foreground">
                  {fmtRupee(totalVal)}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-muted-foreground">जमा अ‍ॅडव्हान्स ₹</div>
                <div className="mt-0.5 font-display text-sm font-bold tabular-nums text-success">
                  {fmtRupee(advanceVal)}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-muted-foreground">बाकी रक्कम ₹</div>
                <div className="mt-0.5 font-display text-sm font-bold tabular-nums text-destructive">
                  {fmtRupee(remainingVal)}
                </div>
              </div>
            </div>

            <div className="grid gap-1.5">
              <span className="text-sm font-semibold text-foreground">डिलिव्हरी तारीख *</span>
              <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-1.5">
                <input
                  required
                  type="date"
                  className="field"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="soft"
                  className="h-11"
                  onClick={() => setDeliveryDate(baseDate)}
                >
                  आज
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="soft"
                  className="h-11"
                  onClick={() => setDeliveryDate(addDays(baseDate, 1))}
                >
                  उद्या
                </Button>
              </div>
            </div>

            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-foreground">टीप (ऐच्छिक)</span>
              <input
                className="field"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="उदा. सकाळी 8 वाजता पोहोचवायचे"
              />
            </label>

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                रद्द करा
              </Button>
              <Button type="submit">{editingOrder ? "ऑर्डर अपडेट करा" : "ऑर्डर जतन करा"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
