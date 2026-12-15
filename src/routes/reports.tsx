import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Egg,
  EggOff,
  Skull,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wheat,
} from "lucide-react";
import { useEffect, useState } from "react";
import { EggChart } from "@/components/farm/egg-chart";
import { useForms } from "@/components/farm/forms-context";
import { OfflineQueuedBadge } from "@/components/farm/pwa-install";
import { ReportExportBar } from "@/components/farm/report-export-bar";
import { RowActions } from "@/components/farm/row-actions";
import { SalesExpenseChart } from "@/components/farm/sales-expense-chart";
import {
  EmptyNote,
  PageTitle,
  Panel,
  SectionHeader,
  VetDisclaimer,
} from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import {
  lastNDaysEggs,
  monthlyComparisonRows,
  monthSummary,
  salesExpenseSeries,
  smart7DayPulse,
  totalBirds,
} from "@/lib/farm/calc";
import { formatDate, marathiMonth, monthKey, shortMarathiMonth } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { SALE_ITEM_LABELS } from "@/lib/farm/types";
import { useToday } from "@/lib/farm/use-today";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "आढावा | GavRan Farm · Smart Tracker" },
      { name: "description", content: "महिन्याचा अंडी उत्पादन, खाद्य वापर, विक्री आणि खर्चाचा आढावा." },
      { property: "og:title", content: "आढावा | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "महिन्याचा अंडी उत्पादन, खाद्य वापर, विक्री आणि खर्चाचा आढावा.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Reports,
});

function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  const t = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1 + delta, 1));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}`;
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex w-full min-w-0 flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 py-2 text-sm">
      <span className="min-w-0 flex-1 basis-[130px] leading-snug text-muted-foreground">
        {label}
      </span>
      <span
        className={cn(
          "shrink-0 whitespace-nowrap text-right tabular-nums",
          strong ? "font-display text-base font-bold text-primary" : "font-semibold",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function PulseDelta({
  diff,
  pct,
  isRupee,
}: {
  diff: number;
  pct: number | null;
  isRupee?: boolean;
}) {
  const positive = diff >= 0;
  const Icon = positive ? TrendingUp : TrendingDown;
  const formattedDiff = isRupee
    ? `${positive ? "+" : "-"}${fmtRupee(Math.abs(diff))}`
    : `${positive ? "+" : "-"}${fmtNum(Math.abs(diff))}`;
  return (
    <div
      className={cn(
        "mt-1.5 inline-flex max-w-full flex-wrap items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
        positive ? "bg-gold/20 text-gold" : "bg-rose-500/25 text-rose-100",
      )}
    >
      <Icon className="size-3" />
      <span>
        {formattedDiff}
        {pct !== null ? ` (${pct >= 0 ? "+" : ""}${pct}%)` : ""}
      </span>
    </div>
  );
}

function Reports() {
  const d = useFarm();
  const today = useToday();
  const lang = useLang();
  const { open } = useForms();
  const [ym, setYm] = useState("");
  const [chartDays, setChartDays] = useState<7 | 30>(7);

  useEffect(() => {
    if (today && !ym) setYm(monthKey(today));
  }, [today, ym]);

  const series = today ? salesExpenseSeries(d, today, chartDays) : [];
  const totalChartSales = series.reduce((a, b) => a + b.sales, 0);
  const totalChartExpenses = series.reduce((a, b) => a + b.expenses, 0);
  const pulse = today ? smart7DayPulse(d, today) : null;
  const comparisonRows = monthlyComparisonRows(d, ym, 6);

  const s = monthSummary(d, ym);
  const birds = totalBirds(d);
  const week = today
    ? lastNDaysEggs(d, today, 7).map((x) => ({
        label: formatDate(x.date).slice(0, 2),
        eggs: x.eggs,
      }))
    : [];
  const weekEggs = week.reduce((a, b) => a + b.eggs, 0);
  const layRate = birds > 0 && week.length ? Math.round((weekEggs / 7 / birds) * 100) : 0;
  const net = s.cashReceived - s.feedCost;

  const entries = d.daily
    .filter((e) => monthKey(e.date) === ym)
    .sort((a, b) => b.date.localeCompare(a.date));
  const purchases = d.feedPurchases
    .filter((p) => monthKey(p.date) === ym)
    .sort((a, b) => b.date.localeCompare(a.date));
  const expenses = (d.expenses ?? [])
    .filter((ex) => monthKey(ex.date) === ym)
    .sort((a, b) => b.date.localeCompare(a.date));
  const sales = d.sales
    .filter((x) => monthKey(x.date) === ym)
    .sort((a, b) => b.date.localeCompare(a.date));
  const payments = d.payments
    .filter((x) => monthKey(x.date) === ym)
    .sort((a, b) => b.date.localeCompare(a.date));
  const batchName = (id: string) => d.batches.find((b) => b.id === id)?.name ?? "";
  const customerName = (id: string) => d.customers.find((c) => c.id === id)?.name ?? "रोख ग्राहक";
  const hasHealthExpense = expenses.some(
    (ex) =>
      ex.category === "औषध" ||
      ex.category === "लस" ||
      ex.category === "औषध / लस" ||
      ex.category === "हर्बल / आयुर्वेदिक",
  );

  const farmDisplayName = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";

  return (
    <div className="grid w-full min-w-0 gap-5">
      <PageTitle title="आढावा" sub={`${farmDisplayName} · उत्पादन, विक्री, खर्च आणि मासिक तुलना`} />

      {/* 1. विक्री आणि खर्च विश्लेषण (7 / 30 days) */}
      <Panel>
        <SectionHeader
          title="विक्री आणि खर्च विश्लेषण"
          sub={`मागील ${chartDays === 7 ? "7 दिवस" : "30 दिवस"} · विक्री ${fmtRupee(totalChartSales)} · खर्च ${fmtRupee(totalChartExpenses)}`}
          right={
            <div
              role="group"
              aria-label="कालावधी निवडा"
              className="inline-flex rounded-xl border bg-muted p-0.5 text-xs font-bold"
            >
              {([7, 30] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  aria-pressed={chartDays === days}
                  onClick={() => setChartDays(days)}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-2.5 py-1 transition-colors",
                    chartDays === days
                      ? "bg-pine text-pine-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {days === 7 ? "7 दिवस" : "30 दिवस"}
                </button>
              ))}
            </div>
          }
        />
        <ClientOnly fallback={<div className="h-52" />}>
          <SalesExpenseChart data={series} />
        </ClientOnly>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-xs">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <span className="size-2.5 rounded-xs bg-[var(--chart-1)]" />
              विक्री: {fmtRupee(totalChartSales)}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <span className="size-2.5 rounded-xs bg-[var(--chart-4)]" />
              खर्च: {fmtRupee(totalChartExpenses)}
            </span>
          </div>
          <span
            className={cn(
              "font-bold tabular-nums",
              totalChartSales - totalChartExpenses >= 0 ? "text-primary" : "text-destructive",
            )}
          >
            फरक: {fmtRupee(totalChartSales - totalChartExpenses)}
          </span>
        </div>
      </Panel>

      {/* 2. स्मार्ट 7-दिवसांचा फार्म पल्स dark green card */}
      <section className="w-full min-w-0 overflow-hidden rounded-3xl border border-primary-deep bg-pine p-3.5 text-pine-foreground shadow-card sm:p-5">
        <div className="flex items-start gap-2.5">
          <Sparkles className="mt-0.5 size-5 shrink-0 text-gold" />
          <div className="min-w-0">
            <h2 className="font-display text-base font-extrabold leading-snug sm:text-lg">
              स्मार्ट 7-दिवसांचा फार्म पल्स
            </h2>
            <p className="text-xs text-pine-foreground/80">(या आठवड्याच्या नोंदी विरुद्ध मागील आठवडा)</p>
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-2.5 @sm:grid-cols-2 @xl:grid-cols-3">
          <div className="min-w-0 rounded-2xl border border-white/15 bg-white/10 p-3">
            <div className="text-xs font-semibold text-pine-foreground/80">उत्पादित अंडी</div>
            <div className="mt-1 break-words font-display text-xl font-extrabold text-gold tabular-nums @sm:text-2xl">
              {fmtNum(pulse?.eggs.current ?? 0)}
            </div>
            <div className="mt-0.5 text-[11px] text-pine-foreground/75">
              मागील 7 दिवस: {fmtNum(pulse?.eggs.previous ?? 0)}
            </div>
            {pulse ? <PulseDelta diff={pulse.eggs.diff} pct={pulse.eggs.pct} /> : null}
          </div>

          <div className="min-w-0 rounded-2xl border border-white/15 bg-white/10 p-3">
            <div className="text-xs font-semibold text-pine-foreground/80">विक्री बिल</div>
            <div className="mt-1 break-words font-display text-xl font-extrabold text-pine-foreground tabular-nums @sm:text-2xl">
              {fmtRupee(pulse?.salesBilled.current ?? 0)}
            </div>
            <div className="mt-0.5 text-[11px] text-pine-foreground/75">
              मागील 7 दिवस: {fmtRupee(pulse?.salesBilled.previous ?? 0)}
            </div>
            {pulse ? (
              <PulseDelta diff={pulse.salesBilled.diff} pct={pulse.salesBilled.pct} isRupee />
            ) : null}
          </div>

          <div className="min-w-0 rounded-2xl border border-white/15 bg-white/10 p-3 @sm:col-span-2 @xl:col-span-1">
            <div className="text-xs font-semibold text-pine-foreground/80">मिळालेले पैसे</div>
            <div className="mt-1 break-words font-display text-xl font-extrabold text-gold tabular-nums @sm:text-2xl">
              {fmtRupee(pulse?.cashCollected.current ?? 0)}
            </div>
            <div className="mt-0.5 text-[11px] text-pine-foreground/75">
              मागील 7 दिवस: {fmtRupee(pulse?.cashCollected.previous ?? 0)}
            </div>
            {pulse ? (
              <PulseDelta diff={pulse.cashCollected.diff} pct={pulse.cashCollected.pct} isRupee />
            ) : null}
          </div>
        </div>
      </section>

      {/* 3. पुढील सोपी पायरी */}
      <Panel>
        <SectionHeader title="पुढील सोपी पायरी" sub="ताज्या नोंदी भरा किंवा पूर्ण 30 दिवसांचा अहवाल पहा" />
        <div className="grid grid-cols-1 gap-2.5 @sm:grid-cols-2">
          <Button
            asChild
            size="lg"
            className="h-auto min-h-11 w-full min-w-0 justify-between gap-2 rounded-2xl py-2.5 text-left whitespace-normal"
          >
            <Link to="/entry">
              <span className="min-w-0 break-words">नोंद भरा</span>
              <ArrowUpRight className="size-4 shrink-0" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="gold"
            className="h-auto min-h-11 w-full min-w-0 justify-between gap-2 rounded-2xl py-2.5 text-left whitespace-normal"
          >
            <Link to="/monthly">
              <span className="min-w-0 break-words">संपूर्ण 30 दिवसांचा अहवाल</span>
              <ArrowUpRight className="size-4 shrink-0" />
            </Link>
          </Button>
        </div>
      </Panel>

      {/* 4. Month switcher & 7-column मासिक अहवाल table */}
      <div className="flex items-center justify-between rounded-2xl border bg-card p-2 shadow-card">
        <button
          type="button"
          aria-label="मागील महिना"
          className="grid size-10 place-items-center rounded-xl hover:bg-muted"
          onClick={() => ym && setYm(shiftMonth(ym, -1))}
        >
          <ChevronLeft className="size-5" />
        </button>
        <div className="text-center">
          <div className="font-display text-lg font-bold">
            {ym ? shortMarathiMonth(ym, lang) : ""}
          </div>
          <div className="text-[11px] text-muted-foreground">
            {ym ? marathiMonth(ym, lang) : ""}
          </div>
        </div>
        <button
          type="button"
          aria-label="पुढील महिना"
          className="grid size-10 place-items-center rounded-xl hover:bg-muted"
          onClick={() => ym && setYm(shiftMonth(ym, 1))}
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <Panel>
        <SectionHeader
          title="मासिक अहवाल"
          sub={ym ? `${shortMarathiMonth(ym, lang)} आणि मागील महिन्यांची तुलना` : ""}
        />
        <div className="w-full max-w-full overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b text-xs font-bold text-muted-foreground">
                <th className="py-2 pr-3">महिना</th>
                <th className="py-2 pr-3 text-right">मिळालेली अंडी</th>
                <th className="py-2 pr-3 text-right">विकलेली अंडी</th>
                <th className="py-2 pr-3 text-right">विक्री</th>
                <th className="py-2 pr-3 text-right">खर्च</th>
                <th className="py-2 pr-3 text-right">विक्री - खर्च</th>
                <th className="py-2 text-right">खाद्य (किलो)</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {comparisonRows.map((row) => (
                <tr
                  key={row.ym}
                  className={cn(
                    "align-middle",
                    row.ym === ym ? "bg-tint-green/35 font-semibold" : "",
                  )}
                >
                  <td className="whitespace-nowrap py-2.5 pr-3 font-bold text-foreground">
                    {shortMarathiMonth(row.ym, lang)}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums">
                    {fmtNum(row.eggs)}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums">
                    {fmtNum(row.eggsSold)}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pr-3 text-right font-semibold tabular-nums text-primary">
                    {fmtRupee(row.salesTotal)}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums text-destructive">
                    {fmtRupee(row.expensesTotal)}
                  </td>
                  <td
                    className={cn(
                      "whitespace-nowrap py-2.5 pr-3 text-right font-bold tabular-nums",
                      row.net >= 0 ? "text-primary" : "text-destructive",
                    )}
                  >
                    {fmtRupee(row.net)}
                  </td>
                  <td className="whitespace-nowrap py-2.5 text-right tabular-nums">
                    {fmtNum(row.feedUsedKg)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ReportExportBar ym={ym} />
      </Panel>

      {/* Preserved 7-Day Egg Chart & Detailed Monthly Editable Records */}
      <Panel>
        <SectionHeader
          title="मागील 7 दिवस अंडी"
          sub={`एकूण ${fmtNum(weekEggs)} अंडी · सरासरी उत्पादन ${layRate}%`}
        />
        <ClientOnly fallback={<div className="h-44" />}>
          <EggChart data={week} />
        </ClientOnly>
      </Panel>

      <Panel>
        <SectionHeader title="महिन्याचा सारांश" />
        <div className="divide-y">
          <Row label="एकूण अंडी" value={fmtNum(s.eggs)} />
          <Row label="फुटलेली अंडी" value={fmtNum(s.brokenEggs)} />
          <Row label="विकलेली अंडी" value={fmtNum(s.eggsSold)} />
          <Row label="खाद्य वापर" value={fmtKg(s.feedUsedKg, lang)} />
          <Row
            label="खाद्य खरेदी"
            value={`${fmtKg(s.feedBoughtKg, lang)} · ${fmtRupee(s.feedCost)}`}
          />
          <Row label="मृत पक्षी" value={fmtNum(s.mortality)} />
          <Row label="एकूण विक्री" value={fmtRupee(s.salesTotal)} />
          <Row label="मिळालेली रोख रक्कम" value={fmtRupee(s.cashReceived)} />
          <Row label="रोख जमा − खर्च" value={fmtRupee(net)} strong />
        </div>
      </Panel>

      <Panel>
        <SectionHeader title="रोजच्या नोंदी" sub="या महिन्यातील अंडी / खाद्य नोंदी" />
        {entries.length === 0 ? (
          <EmptyNote>या महिन्यात अजून नोंद नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {entries.map((e) => (
              <li
                key={e.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold">
                    {formatDate(e.date)}
                    {e.batchId ? (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        · {batchName(e.batchId)}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Egg className="size-3" />
                      {fmtNum(e.eggs)}
                    </span>
                    {e.brokenEggs ? (
                      <span className="inline-flex items-center gap-1 text-tint-rose-ink">
                        <EggOff className="size-3" />
                        {fmtNum(e.brokenEggs)} फुटली
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1">
                      <Wheat className="size-3" />
                      {fmtKg(e.feedUsedKg, lang)}
                    </span>
                    {e.mortality ? (
                      <span className="inline-flex items-center gap-1 text-destructive">
                        <Skull className="size-3" />
                        {fmtNum(e.mortality)}
                      </span>
                    ) : null}
                  </div>
                  <OfflineQueuedBadge recordId={e.id} />
                </div>
                <RowActions
                  onEdit={() => open("daily", { editId: e.id })}
                  onDelete={() => farm.deleteDaily(e.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel>
        <SectionHeader title="खाद्य खरेदी" />
        {purchases.length === 0 ? (
          <EmptyNote>या महिन्यात खाद्य खरेदी नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {purchases.map((p) => (
              <li
                key={p.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {p.feedType} · {fmtKg(p.qtyKg, lang)}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {formatDate(p.date)} · {fmtRupee(p.total)}
                    {p.supplier ? ` · ${p.supplier}` : ""}
                  </div>
                  <OfflineQueuedBadge recordId={p.id} />
                </div>
                <RowActions
                  onEdit={() => open("feed", { editId: p.id })}
                  onDelete={() => farm.deleteFeedPurchase(p.id)}
                  confirmText="ही खरेदी नोंद काढायची?"
                />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel>
        <SectionHeader title="खर्च नोंदी" />
        {expenses.length === 0 ? (
          <EmptyNote>या महिन्यात इतर खर्च नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {expenses.map((ex) => (
              <li
                key={ex.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {ex.title} · {fmtRupee(ex.amount)}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {formatDate(ex.date)} · {ex.category}
                    {ex.supplier ? ` · ${ex.supplier}` : ""}
                  </div>
                  <OfflineQueuedBadge recordId={ex.id} />
                </div>
                <RowActions
                  onEdit={() => open("expense", { editId: ex.id })}
                  onDelete={() => farm.deleteExpense(ex.id)}
                />
              </li>
            ))}
          </ul>
        )}
        {hasHealthExpense ? <VetDisclaimer /> : null}
      </Panel>

      <Panel>
        <SectionHeader title="विक्री नोंदी" />
        {sales.length === 0 ? (
          <EmptyNote>या महिन्यात विक्री नोंद नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {sales.map((x) => {
              const due = Math.max(0, x.total - x.paid);
              return (
                <li
                  key={x.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">
                      {SALE_ITEM_LABELS[x.item]} · {fmtRupee(x.total)}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {formatDate(x.date)} · {customerName(x.customerId)} · जमा {fmtRupee(x.paid)}
                      {due > 0 ? ` · उधारी ${fmtRupee(due)}` : ""}
                    </div>
                    <OfflineQueuedBadge recordId={x.id} />
                  </div>
                  <RowActions
                    onEdit={() => open("sale", { editId: x.id })}
                    onDelete={() => farm.deleteSale(x.id)}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Panel>
        <SectionHeader title="उधारी वसुली नोंदी" />
        {payments.length === 0 ? (
          <EmptyNote>या महिन्यात उधारी वसुली नोंद नाही.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {payments.map((p) => (
              <li
                key={p.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {customerName(p.customerId)} · {fmtRupee(p.amount)}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {formatDate(p.date)}
                    {p.note ? ` · ${p.note}` : ""}
                  </div>
                  <OfflineQueuedBadge recordId={p.id} />
                </div>
                <RowActions
                  onEdit={() => open("payment", { editId: p.id })}
                  onDelete={() => farm.deletePayment(p.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
