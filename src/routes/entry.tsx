import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Banknote,
  Bird,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Egg,
  FlaskConical,
  HandCoins,
  Receipt,
  Scale,
  ShoppingCart,
  Syringe,
  UserCheck,
  UserPlus,
  Wallet,
  Wheat,
} from "lucide-react";
import { useState } from "react";
import { useForms, type FormKind } from "@/components/farm/forms-context";
import { ProRouteGuard } from "@/components/farm/pro-activation";
import { OfflineQueuedBadge } from "@/components/farm/pwa-install";
import { RowActions } from "@/components/farm/row-actions";
import { EmptyNote, Panel, SectionHeader, tintClasses, type Tint } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useEditHistory, useFarm } from "@/lib/farm/store";
import { normalizeFarmType, SALE_ITEM_LABELS } from "@/lib/farm/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/entry")({
  head: () => ({
    meta: [
      { title: "नोंदी भरा | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content: "अंडी, पक्षी, विक्री, खर्च, वजन, लसीकरण, हॅचरी आणि उधारी वसुलीच्या नोंदी भरा.",
      },
      { property: "og:title", content: "नोंदी भरा | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "अंडी, पक्षी, विक्री, खर्च, वजन, लसीकरण, हॅचरी आणि उधारी वसुलीच्या नोंदी भरा.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EntryPage,
});

type ActionTile = {
  kind: FormKind;
  label: string;
  sub: string;
  icon: typeof Egg;
  tint: Tint;
};

const DAILY_WORK_TILES: ActionTile[] = [
  {
    kind: "daily",
    label: "रोजची नोंद",
    sub: "अंडी, खाद्य वापर, मरतूक",
    icon: Egg,
    tint: "amber",
  },
  {
    kind: "loose",
    label: "नवीन पक्षी आले",
    sub: "पिल्ले खरेदी, घरची उबवण व साठा",
    icon: Bird,
    tint: "green",
  },
  {
    kind: "sale",
    label: "विक्री नोंदवा",
    sub: "अंडी, पक्षी, खत विक्री",
    icon: ShoppingCart,
    tint: "green",
  },
  {
    kind: "expense",
    label: "खरेदी / खर्च",
    sub: "खाद्य, औषध, मजुरी, वीज",
    icon: Receipt,
    tint: "rose",
  },
  {
    kind: "weight",
    label: "बॅच वय व वजन",
    sub: "सरासरी वजन नोंदवा",
    icon: Scale,
    tint: "sky",
  },
  {
    kind: "vaccine",
    label: "आरोग्य / लसीकरण",
    sub: "लस दिलेली व पुढील तारीख",
    icon: Syringe,
    tint: "rose",
  },
  {
    kind: "hatch",
    label: "उबवणी व हॅचरी",
    sub: "अंडी सेट करा व पिल्ले मोजा",
    icon: FlaskConical,
    tint: "amber",
  },
];

const MONEY_WORK_TILES: ActionTile[] = [
  {
    kind: "payment",
    label: "ग्राहकाकडून उधारी मिळाली",
    sub: "बाकी येणे जमा करा",
    icon: HandCoins,
    tint: "lilac",
  },
  {
    kind: "supplierPayment",
    label: "पुरवठादाराचे बाकी पैसे दिले",
    sub: "दुकानाचे देणे चुकते करा",
    icon: Wallet,
    tint: "amber",
  },
  {
    kind: "cash",
    label: "स्वतःचे पैसे / हस्तांतरण",
    sub: "रोख व बँक शिल्लक जुळवा",
    icon: ArrowLeftRight,
    tint: "sky",
  },
];

const EXTRA_TOOLS: { kind: FormKind; label: string; icon: typeof Egg }[] = [
  { kind: "batch", label: "नवीन बॅच", icon: Bird },
  { kind: "feed", label: "खाद्य साठा खरेदी", icon: Wheat },
  { kind: "eggsFeed", label: "स्टॉक दुरुस्ती (अंडी / खाद्य)", icon: Egg },
  { kind: "customer", label: "नवीन ग्राहक", icon: UserPlus },
  { kind: "task", label: "काम / आठवण जोडा", icon: CheckSquare },
  { kind: "owner", label: "मालकाची नोंद / घरगुती", icon: UserCheck },
];

type RecentEntryRow = {
  id: string;
  rawId: string;
  date: string;
  recordType: string;
  info: string;
  amountLabel: string;
  edit: () => void;
  remove: () => void;
};

function EntryPage() {
  const d = useFarm();
  const editHistory = useEditHistory();
  const { open, openFarmType } = useForms();
  const [extrasOpen, setExtrasOpen] = useState(false);

  const farmTypeLabel = normalizeFarmType(d.settings.farmType);
  const customerName = (id: string) => d.customers.find((c) => c.id === id)?.name ?? "रोख ग्राहक";

  const recentRows: RecentEntryRow[] = [
    ...d.daily.map((e) => ({
      id: `daily-${e.id}`,
      rawId: e.id,
      date: e.date,
      recordType: "रोजची नोंद",
      info: [
        `अंडी ${fmtNum(e.eggs)}`,
        `खाद्य ${fmtKg(e.feedUsedKg)}`,
        e.brokenEggs ? `फुटली ${fmtNum(e.brokenEggs)}` : "",
        e.mortality ? `मरतूक ${fmtNum(e.mortality)}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
      amountLabel: "—",
      edit: () => open("daily", { editId: e.id }),
      remove: () => farm.deleteDaily(e.id),
    })),
    ...d.sales.map((s) => ({
      id: `sale-${s.id}`,
      rawId: s.id,
      date: s.date,
      recordType: "विक्री",
      info: `${SALE_ITEM_LABELS[s.item]} · ${customerName(s.customerId)}${
        s.total - s.paid > 0 ? ` (बाकी ${fmtRupee(s.total - s.paid)})` : ""
      }`,
      amountLabel: fmtRupee(s.total),
      edit: () => open("sale", { editId: s.id }),
      remove: () => farm.deleteSale(s.id),
    })),
    ...d.feedPurchases.map((p) => ({
      id: `feed-${p.id}`,
      rawId: p.id,
      date: p.date,
      recordType: "खाद्य खरेदी",
      info: `${p.feedType} · ${fmtKg(p.qtyKg)}${p.supplier ? ` · ${p.supplier}` : ""}`,
      amountLabel: fmtRupee(p.total),
      edit: () => open("feed", { editId: p.id }),
      remove: () => farm.deleteFeedPurchase(p.id),
    })),
    ...(d.expenses ?? []).map((ex) => ({
      id: `exp-${ex.id}`,
      rawId: ex.id,
      date: ex.date,
      recordType: "खर्च",
      info: `${ex.category} · ${ex.title}${ex.supplier ? ` (${ex.supplier})` : ""}`,
      amountLabel: fmtRupee(ex.amount),
      edit: () => open("expense", { editId: ex.id }),
      remove: () => farm.deleteExpense(ex.id),
    })),
    ...d.payments.map((p) => ({
      id: `pay-${p.id}`,
      rawId: p.id,
      date: p.date,
      recordType: "उधारी वसुली",
      info: `${customerName(p.customerId)}${p.note ? ` · ${p.note}` : ""}`,
      amountLabel: fmtRupee(p.amount),
      edit: () => open("payment", { editId: p.id }),
      remove: () => farm.deletePayment(p.id),
    })),
    ...(d.supplierPayments ?? []).map((sp) => ({
      id: `spay-${sp.id}`,
      rawId: sp.id,
      date: sp.date,
      recordType: "पुरवठादार देणे",
      info: `${sp.supplier}${sp.note ? ` · ${sp.note}` : ""}`,
      amountLabel: fmtRupee(sp.amount),
      edit: () => open("supplierPayment", { editId: sp.id }),
      remove: () => farm.deleteSupplierPayment(sp.id),
    })),
    ...d.hatches.map((h) => ({
      id: `hatch-${h.id}`,
      rawId: h.id,
      date: h.setDate,
      recordType: "हॅचरी",
      info:
        h.status === "incubating" || (h.status === undefined && h.hatched === 0)
          ? `${fmtNum(h.eggsSet)} अंडी उबवणीत`
          : `${fmtNum(h.eggsSet)} अंड्यांतून ${fmtNum(h.hatched)} पिल्ले`,
      amountLabel: "—",
      edit: () =>
        open("hatch", {
          editId: h.id,
          ...(h.status === "completed" ? { hatchAction: "complete" } : {}),
        }),
      remove: () => farm.deleteHatch(h.id),
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 30);

  return (
    <ProRouteGuard feature="नोंदी भरा">
      <div className="grid w-full min-w-0 gap-5">
        {/* Dark green hero banner */}
        <section className="w-full min-w-0 rounded-3xl border border-primary-deep bg-pine p-4 text-pine-foreground shadow-card sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-gold">GAVRAN FARM · {farmTypeLabel}</div>
              <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
                नोंदी भरा
              </h1>
              <p className="mt-1 text-sm text-pine-foreground/85">
                काम निवडा. एकच व्यवहार एकदाच नोंदवा.
              </p>
            </div>
            <Button variant="gold" size="sm" onClick={openFarmType} className="shrink-0">
              फार्म प्रकार बदला
            </Button>
          </div>
        </section>

        {/* Section 1: फार्मची रोजची कामे (7 cards) */}
        <section className="grid w-full min-w-0 gap-2.5">
          <SectionHeader title="फार्मची रोजची कामे" sub="दैनिक उत्पादन, पक्षी, विक्री, खर्च व हॅचरी" />
          <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2 @xl:grid-cols-3">
            {DAILY_WORK_TILES.map((t) => {
              const c = tintClasses(t.tint);
              return (
                <button
                  key={t.kind}
                  type="button"
                  onClick={() => open(t.kind)}
                  className="relative w-full min-w-0 overflow-hidden rounded-2xl border border-card-line bg-card p-3.5 text-left shadow-card transition-transform hover:border-primary/40 active:scale-[0.98]"
                >
                  <div className={cn("corner-blob opacity-60", c.bg)} />
                  <span
                    className={cn(
                      "relative grid size-10 place-items-center rounded-xl",
                      c.bg,
                      c.ink,
                    )}
                  >
                    <t.icon className="size-5" />
                  </span>
                  <div className="relative mt-2.5 break-words font-display text-sm font-extrabold leading-snug text-foreground sm:text-base">
                    {t.label}
                  </div>
                  <div className="relative mt-0.5 break-words text-xs text-muted-foreground">
                    {t.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: पैशांचे बाकी व्यवहार (3 cards) */}
        <section className="grid w-full min-w-0 gap-2.5">
          <SectionHeader title="पैशांचे बाकी व्यवहार" sub="उधारी वसुली, पुरवठादार देणी व रोख-बँक" />
          <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2 @xl:grid-cols-3">
            {MONEY_WORK_TILES.map((t) => {
              const c = tintClasses(t.tint);
              return (
                <button
                  key={t.kind}
                  type="button"
                  onClick={() => open(t.kind)}
                  className="relative flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-2xl border border-card-line bg-card p-3.5 text-left shadow-card transition-transform hover:border-primary/40 active:scale-[0.98]"
                >
                  <span
                    className={cn(
                      "grid size-11 shrink-0 place-items-center rounded-xl",
                      c.bg,
                      c.ink,
                    )}
                  >
                    <t.icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="break-words font-display text-sm font-extrabold leading-snug text-foreground">
                      {t.label}
                    </div>
                    <div className="mt-0.5 break-words text-xs text-muted-foreground">{t.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Collapsible इतर सुविधा व दुरुस्ती */}
        <Panel>
          <button
            type="button"
            aria-expanded={extrasOpen}
            onClick={() => setExtrasOpen((v) => !v)}
            className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 text-left"
          >
            <span className="inline-flex min-w-0 items-center gap-1.5 font-display text-base font-extrabold text-primary">
              {extrasOpen ? (
                <ChevronDown className="size-4 shrink-0" />
              ) : (
                <ChevronRight className="size-4 shrink-0" />
              )}
              <span className="break-words">▸ इतर सुविधा व दुरुस्ती</span>
            </span>
            <span className="shrink-0 text-xs font-semibold text-muted-foreground">
              {extrasOpen ? "बंद करा" : "उघडा"}
            </span>
          </button>

          {extrasOpen ? (
            <div className="mt-3 grid grid-cols-1 gap-2 border-t pt-3 @sm:grid-cols-2 @xl:grid-cols-3">
              {EXTRA_TOOLS.map((tool) => (
                <Button
                  key={tool.kind}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-auto min-h-10 w-full min-w-0 justify-start gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold whitespace-normal"
                  onClick={() => open(tool.kind)}
                >
                  <tool.icon className="size-4 shrink-0 text-primary" />
                  <span className="min-w-0 break-words leading-snug">{tool.label}</span>
                </Button>
              ))}
            </div>
          ) : null}
        </Panel>

        {/* Section 4: अलीकडील नोंदी table */}
        <Panel>
          <SectionHeader
            title="अलीकडील नोंदी"
            sub="चुकीची नोंद असल्यास दुरुस्ती (Edit) किंवा हटवा (Delete) वापरा"
          />
          {recentRows.length === 0 ? (
            <EmptyNote>अजून कोणतीही नोंद नाही. वरून पहिली नोंद भरा.</EmptyNote>
          ) : (
            <div className="w-full max-w-full overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b text-xs font-bold text-muted-foreground">
                    <th className="py-2 pr-3">तारीख</th>
                    <th className="py-2 pr-3">प्रकार</th>
                    <th className="py-2 pr-3">माहिती</th>
                    <th className="py-2 pr-3 text-right">रक्कम</th>
                    <th className="py-2 text-right">दुरुस्ती</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recentRows.map((row) => (
                    <tr key={row.id} className="align-middle">
                      <td className="whitespace-nowrap py-2.5 pr-3 font-medium text-muted-foreground">
                        {formatDate(row.date)}
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-3 font-bold text-foreground">
                        {row.recordType}
                      </td>
                      <td className="max-w-[230px] py-2.5 pr-3 text-foreground">
                        <div>{row.info}</div>
                        <OfflineQueuedBadge recordId={row.rawId} />
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-3 text-right font-bold tabular-nums text-primary">
                        {row.amountLabel}
                      </td>
                      <td className="py-2.5 text-right">
                        <div className="inline-flex justify-end">
                          <RowActions onEdit={row.edit} onDelete={row.remove} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        {/* Section 5: दुरुस्ती इतिहास table */}
        <Panel>
          <SectionHeader
            title="दुरुस्ती इतिहास"
            sub="नोंदींमध्ये केलेल्या बदल आणि हटवलेल्या नोंदींची यादी"
            right={
              <span className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
                <Banknote className="size-3.5" />
                {fmtNum(editHistory.length)} नोंदी
              </span>
            }
          />
          {editHistory.length === 0 ? (
            <EmptyNote>अजून कोणतीही दुरुस्ती नोंदलेली नाही.</EmptyNote>
          ) : (
            <div className="w-full max-w-full overflow-x-auto">
              <table className="w-full min-w-[460px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b text-xs font-bold text-muted-foreground">
                    <th className="py-2 pr-3">तारीख / वेळ</th>
                    <th className="py-2 pr-3">प्रकार</th>
                    <th className="py-2 pr-3">माहिती</th>
                    <th className="py-2 text-right">कृती</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {editHistory.slice(0, 30).map((item) => (
                    <tr key={item.id} className="align-middle">
                      <td className="whitespace-nowrap py-2 pr-3 text-muted-foreground">
                        {formatDate(item.date)} · {item.time}
                      </td>
                      <td className="whitespace-nowrap py-2 pr-3 font-bold text-foreground">
                        {item.recordType}
                      </td>
                      <td className="py-2 pr-3 text-foreground">{item.summary}</td>
                      <td className="whitespace-nowrap py-2 text-right">
                        <span
                          className={cn(
                            "inline-block rounded-md px-2 py-0.5 text-[11px] font-bold",
                            item.action === "हटवले"
                              ? "bg-tint-rose text-tint-rose-ink"
                              : item.action === "पूर्ण"
                                ? "bg-tint-green text-tint-green-ink"
                                : "bg-tint-amber text-tint-amber-ink",
                          )}
                        >
                          {item.action}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </ProRouteGuard>
  );
}
