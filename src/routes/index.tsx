import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Building2,
  CalendarClock,
  Check,
  ChevronRight,
  Clock,
  Egg,
  FlaskConical,
  HelpCircle,
  Layers,
  Lock,
  Package,
  Pencil,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
  TrendingUp,
  Wheat,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import hensBannerImg from "@/assets/images/gavran_farm_hens_banner_1796918114620.jpg";
import { DeleteBatchDialog } from "@/components/farm/batches";
import { EggChart } from "@/components/farm/egg-chart";
import { useForms } from "@/components/farm/forms-context";
import { useIsProLocked } from "@/components/farm/pro-activation";
import { Panel, SectionHeader, VetDisclaimer } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  batchBirds,
  batchKind,
  eggPeriodSummary,
  eggStock,
  feedStock,
  hatchTotals,
  incubatingEggs,
  isBatchActive,
  meatDashboardStats,
  pendingCredit,
  pendingPayable,
  pendingTasks,
  periodStats,
  type PeriodSpan,
} from "@/lib/farm/calc";
import { syncFarmNameToUserProfile } from "@/lib/farm/cloud-sync";
import { addDays, formatDate } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, setDemoMode, useDemoMode, useFarm, useFarms } from "@/lib/farm/store";
import { BATCH_KIND_LABELS, normalizeFarmType, type Batch } from "@/lib/farm/types";
import { useToday } from "@/lib/farm/use-today";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "मुख्य | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content: "आजचा फार्म आढावा: अंडी, उत्पादन दर, खाद्य साठा, आजची कामे आणि आर्थिक हिशोब.",
      },
      { property: "og:title", content: "मुख्य | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "आजचा फार्म आढावा: अंडी, उत्पादन दर, खाद्य साठा, आजची कामे आणि आर्थिक हिशोब.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const SPAN_OPTIONS: { id: PeriodSpan; label: string }[] = [
  { id: "today", label: "आज" },
  { id: "7d", label: "7 दिवस" },
  { id: "month", label: "महिना" },
];

const HOME_TABS = ["अंडी", "मांस", "हॅचरी"] as const;
type HomeTab = (typeof HOME_TABS)[number];

function Home() {
  const [tab, setTab] = useState<HomeTab>("अंडी");
  const [span, setSpan] = useState<PeriodSpan>("today");
  const [switchOpen, setSwitchOpen] = useState(false);
  const [deleteBatchTarget, setDeleteBatchTarget] = useState<Batch | null>(null);
  const [editNameOpen, setEditNameOpen] = useState(false);
  const [farmNameDraft, setFarmNameDraft] = useState("");

  const d = useFarm();
  const farmsMeta = useFarms();
  const demo = useDemoMode();
  const lang = useLang();
  const today = useToday();
  const locked = useIsProLocked();
  const { open, openAllEntries, openFarmType, openProLock } = useForms();

  const stats = today
    ? periodStats(d, today, span)
    : {
        eggs: 0,
        brokenEggs: 0,
        mortality: 0,
        layRate: 0,
        birds: 0,
        eggsSold: 0,
        salesTotal: 0,
        expensesTotal: 0,
        profit: 0,
      };

  const stockEggs = eggStock(d);
  const feed = feedStock(d);
  const hatch = hatchTotals(d);
  const incubating = incubatingEggs(d);
  const firstIncubating = d.hatches.find(
    (h) => h.status === "incubating" || (h.status === undefined && h.hatched === 0),
  );
  const meat = meatDashboardStats(d);
  const tasks = today ? pendingTasks(d, today, 7) : [];
  const vaccineAlerts = tasks.filter((t) => t.kind === "vaccine");
  const nextVaccineAlert = vaccineAlerts[0];
  const batchName = (id: string) => d.batches.find((b) => b.id === id)?.name ?? "";
  const chart7 = today ? eggPeriodSummary(d, today, 7) : null;
  const lowFeed = d.feedPurchases.length > 0 && feed < 50;

  const receivable = pendingCredit(d);
  const payable = pendingPayable(d);
  const spanLabel = span === "today" ? "आज" : span === "7d" ? "7 दिवस" : "महिना";
  const farmTypeLabel = normalizeFarmType(d.settings.farmType);
  const farmDisplayName = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";
  const openEditFarmName = () => {
    setFarmNameDraft(farmDisplayName);
    setEditNameOpen(true);
  };

  return (
    <div className="grid w-full min-w-0 gap-3 sm:gap-5">
      {/* Main Hero Green Dashboard Card */}
      <section className="relative overflow-hidden rounded-3xl border border-primary-deep bg-pine p-3 text-pine-foreground shadow-card animate-rise sm:p-5">
        <img
          src={hensBannerImg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full scale-105 object-cover object-center opacity-35 blur-[2px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0D2920]/94 via-[#133B2E]/88 to-[#133B2E]/96"
        />

        <div className="relative z-10 grid gap-2 sm:gap-3.5">
          {/* Date & Farm Greeting */}
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-medium text-pine-foreground/80">
                {today ? formatDate(today) : ""}
              </div>
              <h1 className="mt-0.5 font-display text-xl font-extrabold leading-tight text-pine-foreground sm:text-2xl">
                नमस्कार,{" "}
                <button
                  type="button"
                  onClick={openEditFarmName}
                  title="फार्मचे नाव बदला"
                  aria-label={`फार्मचे नाव बदला: ${farmDisplayName}`}
                  className="group inline-flex max-w-full items-center gap-1.5 rounded-lg text-left underline-offset-4 transition-colors hover:text-gold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <span data-no-translate className="break-words">
                    {farmDisplayName}
                  </span>
                  <Pencil
                    className="size-4 shrink-0 text-gold/85 transition-transform group-hover:scale-110 group-hover:text-gold"
                    aria-hidden="true"
                  />
                </button>
              </h1>
            </div>
          </div>

          {/* Farm Type Switcher + Timeframe Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={openFarmType}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-pine-foreground backdrop-blur-xs transition-colors hover:bg-white/20"
              >
                <span>{farmTypeLabel}</span>
                <span className="text-gold">· बदला</span>
              </button>
              {farmsMeta.farms.length > 1 ? (
                <button
                  type="button"
                  onClick={() => setSwitchOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-pine-foreground/90 hover:bg-white/20"
                >
                  <Building2 className="size-3.5" />
                  फार्म बदला
                </button>
              ) : null}
            </div>

            <div
              role="group"
              aria-label="कालावधी निवडा"
              className="inline-flex rounded-full border border-white/15 bg-[#0D2920]/80 p-0.5 text-xs font-bold"
            >
              {SPAN_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={span === opt.id}
                  onClick={() => setSpan(opt.id)}
                  className={`whitespace-nowrap rounded-full px-3 py-1 transition-colors ${
                    span === opt.id
                      ? "bg-gold text-gold-foreground"
                      : "text-pine-foreground/80 hover:text-pine-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Division Tabs: अंडी | मांस | हॅचरी */}
          <div
            role="tablist"
            aria-label="फार्म विभाग"
            className="grid grid-cols-3 gap-1 rounded-2xl bg-[#0D2920]/80 p-1"
          >
            {HOME_TABS.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={tab === item}
                onClick={() => setTab(item)}
                className={`min-w-0 rounded-xl px-1.5 py-2 text-xs font-extrabold transition-colors @xs:px-3 @xs:text-sm ${
                  tab === item
                    ? "bg-gold text-gold-foreground shadow-sm"
                    : "text-pine-foreground/80 hover:text-pine-foreground"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {/* Top 5 Summary Cards (अंडी) */}
          {tab === "अंडी" ? (
            <div className="grid grid-cols-2 gap-2.5 pt-0.5 lg:grid-cols-3 xl:grid-cols-5 sm:gap-3">
              <div className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F3226]/95 via-[#0B261E]/95 to-[#071A14]/95 p-2.5 shadow-sm backdrop-blur-xs sm:p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 break-words text-xs font-bold leading-snug text-white/95">
                    {span === "today"
                      ? "आजची अंडी"
                      : span === "7d"
                        ? "7 दिवसांची अंडी"
                        : "महिन्याची अंडी"}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-lg"
                  >
                    🥚
                  </span>
                </div>
                <div className="mt-1.5 break-words font-display text-2xl font-extrabold leading-none text-amber-300 tabular-nums sm:mt-2 sm:text-[1.75rem]">
                  {fmtNum(stats.eggs)}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F3226]/95 via-[#0B261E]/95 to-[#071A14]/95 p-2.5 shadow-sm backdrop-blur-xs sm:p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 break-words text-xs font-bold leading-snug text-white/95">
                    उत्पादन दर
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 text-lg"
                  >
                    💰
                  </span>
                </div>
                <div className="mt-1.5 break-words font-display text-2xl font-extrabold leading-none text-white tabular-nums sm:mt-2 sm:text-[1.75rem]">
                  {stats.layRate}%
                </div>
                <div className="mt-1 text-[11px] font-bold text-emerald-300 tabular-nums">
                  · {fmtNum(stats.birds)} पक्ष्यांमागे
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F3226]/95 via-[#0B261E]/95 to-[#071A14]/95 p-2.5 shadow-sm backdrop-blur-xs sm:p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 break-words text-xs font-bold leading-snug text-white/95">
                    अंडी शिल्लक
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/20 text-lg"
                  >
                    📋
                  </span>
                </div>
                <div className="mt-1.5 break-words font-display text-2xl font-extrabold leading-none text-white tabular-nums sm:mt-2 sm:text-[1.75rem]">
                  {fmtNum(stockEggs)}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F3226]/95 via-[#0B261E]/95 to-[#071A14]/95 p-2.5 shadow-sm backdrop-blur-xs sm:p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 break-words text-xs font-bold leading-snug text-white/95">
                    खाद्य शिल्लक
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 text-lg"
                  >
                    🌿
                  </span>
                </div>
                <div className="mt-1.5 break-words font-display text-xl font-extrabold leading-tight text-yellow-300 tabular-nums sm:mt-2 sm:text-2xl">
                  {fmtKg(feed, lang)}
                </div>
              </div>

              <div className="col-span-2 min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F3226]/95 via-[#0B261E]/95 to-[#071A14]/95 p-2.5 shadow-sm backdrop-blur-xs lg:col-span-1 sm:p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 break-words text-xs font-bold leading-snug text-white/95">
                    {span === "today"
                      ? "आजची मरतूक"
                      : span === "7d"
                        ? "7 दिवसांची मरतूक"
                        : "महिन्याची मरतूक"}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-400/20 text-lg"
                  >
                    💉
                  </span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-2 sm:mt-2 lg:block">
                  <div className="break-words font-display text-2xl font-extrabold leading-none text-white tabular-nums sm:text-[1.75rem]">
                    {fmtNum(stats.mortality)}
                  </div>
                  <div className="text-[11px] font-bold text-rose-300 lg:mt-1.5">पक्षी</div>
                </div>
              </div>
            </div>
          ) : null}

          {tab === "मांस" ? (
            <div className="grid grid-cols-2 gap-2.5 pt-0.5 lg:grid-cols-4 sm:gap-3">
              <div className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F3226]/95 via-[#0B261E]/95 to-[#071A14]/95 p-2.5 shadow-sm backdrop-blur-xs sm:p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 break-words text-xs font-bold leading-snug text-white/95">
                    मांस बॅच पक्षी
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
                    <Layers className="size-4.5" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-1.5 break-words font-display text-2xl font-extrabold leading-none text-amber-300 tabular-nums sm:mt-2">
                  {fmtNum(meat.birds)}
                </div>
                <div className="mt-1 text-[11px] font-bold text-white/85">
                  बॅचेस: {fmtNum(meat.batchCount)}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F3226]/95 via-[#0B261E]/95 to-[#071A14]/95 p-2.5 shadow-sm backdrop-blur-xs sm:p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 break-words text-xs font-bold leading-snug text-white/95">
                    सरासरी वजन
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                    <TrendingUp className="size-4.5" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-1.5 break-words font-display text-xl font-extrabold leading-none text-white tabular-nums sm:mt-2 sm:text-2xl">
                  {meat.avgWeightG > 0 ? `${fmtNum(meat.avgWeightG)} ग्रॅम` : "0 ग्रॅम"}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F3226]/95 via-[#0B261E]/95 to-[#071A14]/95 p-2.5 shadow-sm backdrop-blur-xs sm:p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 break-words text-xs font-bold leading-snug text-white/95">
                    मृत्यू प्रमाण
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400">
                    <ShieldAlert className="size-4.5" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-1.5 break-words font-display text-2xl font-extrabold leading-none text-white tabular-nums sm:mt-2">
                  {meat.mortalityPct}%
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F3226]/95 via-[#0B261E]/95 to-[#071A14]/95 p-2.5 shadow-sm backdrop-blur-xs sm:p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 break-words text-xs font-bold leading-snug text-white/95">
                    खाद्य शिल्लक
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-yellow-500/20 text-yellow-400">
                    <Wheat className="size-4.5" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-1.5 break-words font-display text-xl font-extrabold leading-tight text-yellow-300 tabular-nums sm:mt-2 sm:text-2xl">
                  {fmtKg(feed, lang)}
                </div>
              </div>
            </div>
          ) : null}

          {tab === "हॅचरी" ? (
            <div className="grid gap-2.5 pt-0.5">
              <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
                <div className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F3226]/95 via-[#0B261E]/95 to-[#071A14]/95 p-2.5 shadow-sm backdrop-blur-xs sm:p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 break-words text-xs font-bold leading-snug text-white/95">
                      इनक्युबेटरमधील अंडी
                    </span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
                      <Egg className="size-4.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-1.5 font-display text-2xl font-extrabold leading-none text-amber-300 tabular-nums sm:mt-2">
                    {fmtNum(incubating)}
                  </div>
                </div>

                <div className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F3226]/95 via-[#0B261E]/95 to-[#071A14]/95 p-2.5 shadow-sm backdrop-blur-xs sm:p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 break-words text-xs font-bold leading-snug text-white/95">
                      अंडी शिल्लक
                    </span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400">
                      <Package className="size-4.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-1.5 font-display text-2xl font-extrabold leading-none text-white tabular-nums sm:mt-2">
                    {fmtNum(stockEggs)}
                  </div>
                  <div className="mt-1 text-[11px] font-bold text-sky-300">
                    एकूण सेट: {fmtNum(hatch.eggsSet)}
                  </div>
                </div>

                <div className="col-span-2 min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F3226]/95 via-[#0B261E]/95 to-[#071A14]/95 p-2.5 shadow-sm backdrop-blur-xs lg:col-span-1 sm:p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 break-words text-xs font-bold leading-snug text-white/95">
                      जिवंत पिल्ले
                    </span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                      <FlaskConical className="size-4.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-1.5 font-display text-2xl font-extrabold leading-none text-emerald-300 tabular-nums sm:mt-2">
                    {fmtNum(hatch.hatched)}
                  </div>
                  <Link
                    to="/lab"
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-white/90 underline"
                  >
                    <FlaskConical className="size-3" />
                    नोंदी पहा
                  </Link>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => (locked ? openProLock("हॅचरी") : open("hatch"))}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-3 py-1.5 text-xs font-extrabold text-gold-foreground shadow-sm"
                >
                  <Plus className="size-3.5" />
                  <span>अंडी सेट करा</span>
                  {locked ? <Lock className="size-3 text-pine" /> : null}
                </button>
                {firstIncubating ? (
                  <button
                    type="button"
                    onClick={() =>
                      locked
                        ? openProLock("हॅचरी")
                        : open("hatch", { editId: firstIncubating.id, hatchAction: "complete" })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-pine-foreground hover:bg-white/20"
                  >
                    <Check className="size-3.5 text-gold" />
                    <span>Hatch Complete</span>
                    {locked ? <Lock className="size-3 text-gold" /> : null}
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Actionable Alerts Banner (Low Feed & Upcoming Vaccinations) */}
      {lowFeed || nextVaccineAlert ? (
        <section
          aria-label="तातडीच्या सूचना"
          className="grid gap-2 rounded-2xl border border-alert-line bg-alert p-3 shadow-card sm:p-3.5"
        >
          {lowFeed ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-tint-rose-ink">
              <div className="flex min-w-0 items-center gap-2 font-semibold">
                <span aria-hidden="true" className="text-base">
                  🌿
                </span>
                <span className="min-w-0 break-words">
                  खाद्य फक्त {fmtKg(feed, lang)} शिल्लक आहे — लवकर खरेदी करा.
                </span>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="shrink-0 border-destructive/35 bg-card text-xs font-bold text-tint-rose-ink hover:bg-tint-rose"
                onClick={() => (locked ? openProLock("खाद्य खरेदी") : open("feed"))}
              >
                खाद्य भरा
              </Button>
            </div>
          ) : null}

          {nextVaccineAlert ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-alert-ink">
              <div className="flex min-w-0 items-center gap-2 font-semibold">
                <span aria-hidden="true" className="text-base">
                  💉
                </span>
                <span className="min-w-0 break-words">
                  लसीकरण स्मरणपत्र: {nextVaccineAlert.title}
                  {nextVaccineAlert.kind === "vaccine" && batchName(nextVaccineAlert.batchId)
                    ? ` (${batchName(nextVaccineAlert.batchId)})`
                    : ""}{" "}
                  · {formatDate(nextVaccineAlert.dueDate)}
                  {vaccineAlerts.length > 1 ? ` (+${vaccineAlerts.length - 1} अधिक)` : ""}
                </span>
              </div>
              <Button asChild size="sm" variant="outline" className="shrink-0 bg-card text-xs">
                <Link to="/feed-health">लसीकरण पहा</Link>
              </Button>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Quick Entry Grid: 4 Distinct Action Cards */}
      <Panel className="p-2.5 sm:p-4">
        <SectionHeader
          title="एका क्लिकमध्ये नोंद"
          sub="रोजच्या नोंदी, साठा, विक्री आणि खर्च झटपट भरा"
          right={
            <button
              type="button"
              onClick={() => (locked ? openProLock("सर्व नोंदी") : openAllEntries())}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              {locked ? <Lock className="size-3 text-gold-deep" /> : null}
              <span aria-hidden="true">📋</span>
              <span>सर्व नोंदी</span>
              <ChevronRight className="size-3.5" />
            </button>
          }
        />
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 sm:gap-3">
          <button
            type="button"
            onClick={() => (locked ? openProLock("रोजची नोंद") : open("daily"))}
            className="relative flex min-h-[76px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border border-amber-200/80 bg-gradient-to-b from-white to-amber-50/60 p-2.5 text-center shadow-xs transition-all hover:border-amber-400 hover:shadow-sm active:scale-[0.98] sm:min-h-[92px] sm:p-3"
          >
            {locked ? (
              <Lock
                className="absolute right-2 top-2 size-3.5 text-gold-deep sm:right-2.5 sm:top-2.5"
                aria-label="PRO लॉक"
              />
            ) : null}
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-xl sm:h-11 sm:w-11 sm:text-2xl"
            >
              🥚
            </span>
            <div className="min-w-0">
              <div className="break-words text-xs font-extrabold leading-tight text-foreground sm:text-sm">
                रोजची नोंद
              </div>
              <div className="mt-0.5 break-words text-[10.5px] font-medium text-muted-foreground sm:text-[11px]">
                अंडी व मरतूक
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => (locked ? openProLock("अंडी / खाद्य") : open("eggsFeed"))}
            className="relative flex min-h-[76px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border border-emerald-200/80 bg-gradient-to-b from-white to-emerald-50/60 p-2.5 text-center shadow-xs transition-all hover:border-emerald-400 hover:shadow-sm active:scale-[0.98] sm:min-h-[92px] sm:p-3"
          >
            {locked ? (
              <Lock
                className="absolute right-2 top-2 size-3.5 text-gold-deep sm:right-2.5 sm:top-2.5"
                aria-label="PRO लॉक"
              />
            ) : null}
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xl sm:h-11 sm:w-11 sm:text-2xl"
            >
              🌿
            </span>
            <div className="min-w-0">
              <div className="break-words text-xs font-extrabold leading-tight text-foreground sm:text-sm">
                अंडी / खाद्य
              </div>
              <div className="mt-0.5 break-words text-[10.5px] font-medium text-muted-foreground sm:text-[11px]">
                खाद्य वापर व साठा
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => (locked ? openProLock("विक्री") : open("sale"))}
            className="relative flex min-h-[76px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border border-blue-200/80 bg-gradient-to-b from-white to-blue-50/60 p-2.5 text-center shadow-xs transition-all hover:border-blue-400 hover:shadow-sm active:scale-[0.98] sm:min-h-[92px] sm:p-3"
          >
            {locked ? (
              <Lock
                className="absolute right-2 top-2 size-3.5 text-gold-deep sm:right-2.5 sm:top-2.5"
                aria-label="PRO लॉक"
              />
            ) : null}
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-xl sm:h-11 sm:w-11 sm:text-2xl"
            >
              💰
            </span>
            <div className="min-w-0">
              <div className="break-words text-xs font-extrabold leading-tight text-foreground sm:text-sm">
                विक्री
              </div>
              <div className="mt-0.5 break-words text-[10.5px] font-medium text-muted-foreground sm:text-[11px]">
                नगद व उधारी
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => (locked ? openProLock("खर्च") : open("expense"))}
            className="relative flex min-h-[76px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border border-rose-200/80 bg-gradient-to-b from-white to-rose-50/60 p-2.5 text-center shadow-xs transition-all hover:border-rose-400 hover:shadow-sm active:scale-[0.98] sm:min-h-[92px] sm:p-3"
          >
            {locked ? (
              <Lock
                className="absolute right-2 top-2 size-3.5 text-gold-deep sm:right-2.5 sm:top-2.5"
                aria-label="PRO लॉक"
              />
            ) : null}
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-xl sm:h-11 sm:w-11 sm:text-2xl"
            >
              📋
            </span>
            <div className="min-w-0">
              <div className="break-words text-xs font-extrabold leading-tight text-foreground sm:text-sm">
                खर्च
              </div>
              <div className="mt-0.5 break-words text-[10.5px] font-medium text-muted-foreground sm:text-[11px]">
                खाद्य व इतर खर्च
              </div>
            </div>
          </button>
        </div>
      </Panel>

      {/* My Batches (With Friendly Onboarding Empty State) */}
      <Panel>
        <SectionHeader
          title="माझ्या बॅचेस"
          sub="सुरू असलेल्या बॅचेस, पक्षी संख्या व व्यवस्थापन"
          right={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="soft"
                onClick={() => (locked ? openProLock("बॅचेस") : open("batch"))}
              >
                <Plus />
                <span>नवीन बॅच</span>
                {locked ? <Lock className="size-3 text-gold-deep" /> : null}
              </Button>
              <Link
                to="/batches"
                onClick={(e) => {
                  if (locked) {
                    e.preventDefault();
                    openProLock("बॅचेस");
                  }
                }}
                className="inline-flex items-center gap-0.5 text-xs font-bold text-primary hover:underline"
              >
                सर्व पहा <ChevronRight className="size-3.5" />
              </Link>
            </div>
          }
        />
        {d.batches.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-gold/55 bg-tint-amber/25 px-4 py-6 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-tint-amber text-tint-amber-ink">
              <Layers className="size-6" />
            </span>
            <h3 className="mt-3 font-display text-base font-extrabold text-foreground">
              अजून कोणतीही बॅच जोडलेली नाही
            </h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
              सुरुवात करण्यासाठी तुमची पहिली बॅच जोडा. पक्षी संख्या आणि लसीकरण स्मरणपत्रे आपोआप तयार होतील.
            </p>
            <Button
              type="button"
              size="lg"
              className="mt-4"
              onClick={() => (locked ? openProLock("बॅचेस") : open("batch"))}
            >
              <Plus />
              <span>+ पहिली बॅच जोडा</span>
              {locked ? <Lock className="size-3.5 text-gold" /> : null}
            </Button>
          </div>
        ) : (
          <ul className="divide-y">
            {d.batches.map((b) => {
              const active = isBatchActive(b);
              const liveCount = batchBirds(d, b.id);
              return (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-2.5 py-3">
                  <div className="min-w-0 flex-1 basis-[140px]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="break-words text-sm font-bold text-foreground">
                        {b.name}
                      </span>
                      {b.breed ? (
                        <span className="text-xs font-semibold text-muted-foreground">
                          · {b.breed}
                        </span>
                      ) : null}
                      <span
                        className={
                          active
                            ? "rounded-md bg-tint-green px-1.5 py-0.5 text-[10px] font-bold text-tint-green-ink"
                            : "rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground"
                        }
                      >
                        {active ? "सुरू" : "पूर्ण"}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {BATCH_KIND_LABELS[batchKind(b)]} · सध्याचे पक्षी:{" "}
                      <span className="font-bold text-primary tabular-nums">
                        {fmtNum(liveCount)}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 px-2.5 text-xs"
                      onClick={() =>
                        locked ? openProLock("बॅच दुरुस्त करा") : open("batch", { editId: b.id })
                      }
                    >
                      <Pencil className="size-3.5 shrink-0" />
                      <span>दुरुस्त करा</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => (locked ? openProLock("बॅच रद्द करा") : setDeleteBatchTarget(b))}
                    >
                      <Trash2 className="size-3.5 shrink-0" />
                      <span>रद्द करा</span>
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      {/* Today's Tasks & Reminders */}
      <Panel>
        <SectionHeader
          title="आजची कामे व स्मरणपत्रे"
          sub="प्रत्येक कामापुढे पूर्ण किंवा पुढे ढकला निवडा"
          right={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="soft"
                onClick={() => (locked ? openProLock("काम जोडा") : open("task"))}
              >
                <Plus />
                <span>काम जोडा</span>
                {locked ? <Lock className="size-3 text-gold-deep" /> : null}
              </Button>
              <Link
                to="/tasks"
                className="inline-flex items-center gap-0.5 text-xs font-bold text-primary hover:underline"
              >
                सर्व पहा <ChevronRight className="size-3.5" />
              </Link>
            </div>
          }
        />

        {tasks.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed bg-muted/45 px-4 py-5 text-center">
            <CalendarClock className="size-7 text-primary/70" />
            <p className="mt-2 text-sm font-semibold text-foreground">आज कोणतेही बाकी काम नाही.</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              पाणी, स्वच्छता किंवा लसीकरणाची आठवण ठेवण्यासाठी काम जोडा.
            </p>
            <Button
              type="button"
              size="sm"
              variant="soft"
              className="mt-3"
              onClick={() => (locked ? openProLock("काम जोडा") : open("task"))}
            >
              <Plus />
              <span>नवीन काम जोडा</span>
            </Button>
          </div>
        ) : (
          <ul className="divide-y">
            {tasks.map((item) => {
              const isOverdue = today ? item.dueDate < today : false;
              const nextDate = addDays(
                item.dueDate < (today || item.dueDate) ? today || item.dueDate : item.dueDate,
                1,
              );
              return (
                <li
                  key={`${item.kind}-${item.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0 flex-1 basis-[140px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="break-words text-sm font-semibold text-foreground">
                        {item.title}
                      </span>
                      {item.kind === "vaccine" ? (
                        <span className="rounded-md bg-tint-amber px-1.5 py-0.5 text-[11px] font-bold text-tint-amber-ink">
                          लसीकरण{batchName(item.batchId) ? ` · ${batchName(item.batchId)}` : ""}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <CalendarClock className="size-3.5 shrink-0" />
                      <span>{formatDate(item.dueDate)}</span>
                      {isOverdue ? (
                        <span className="font-semibold text-destructive">· उशीर</span>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        const done = today || item.dueDate;
                        if (item.kind === "vaccine") farm.setVaccineDone(item.id, done);
                        else farm.setTaskDone(item.id, done);
                        toast.success("काम पूर्ण झाले");
                      }}
                    >
                      <Check />
                      पूर्ण
                    </Button>
                    <Button
                      size="sm"
                      variant="soft"
                      onClick={() => {
                        if (item.kind === "vaccine") farm.postponeVaccine(item.id, nextDate);
                        else farm.postponeTask(item.id, nextDate);
                        toast.success("काम पुढे ढकलले");
                      }}
                    >
                      <Clock />
                      पुढे ढकला
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {tasks.some((t) => t.kind === "vaccine") ? <VetDisclaimer /> : null}
      </Panel>

      {/* Responsive Finance Cards (1-col Mobile, 2-col Tablet, 3-to-5 col Desktop) */}
      <section className="grid gap-2.5">
        <SectionHeader
          title="आर्थिक झलक"
          right={
            <span className="inline-flex items-center gap-1 font-display text-xs font-bold text-primary tabular-nums sm:text-sm">
              <span aria-hidden="true">💰</span>
              नफा: {fmtRupee(stats.profit)}
            </span>
          }
        />
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 sm:gap-3">
          <Link
            to="/accounts"
            onClick={(e) => {
              if (locked) {
                e.preventDefault();
                openProLock("हिशोब");
              }
            }}
            className="min-w-0 rounded-2xl border border-card-line bg-card p-2.5 shadow-card transition-colors hover:border-emerald-400 sm:p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1 break-words text-xs font-bold text-muted-foreground">
                <span>विक्री · {spanLabel}</span>
                {locked ? <Lock className="size-3 shrink-0 text-gold-deep" /> : null}
              </span>
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-lg"
              >
                💰
              </span>
            </div>
            <div className="mt-1.5 font-display text-xl font-extrabold text-primary tabular-nums sm:mt-2 sm:text-2xl">
              {fmtRupee(stats.salesTotal)}
            </div>
          </Link>

          <Link
            to="/reports"
            className="min-w-0 rounded-2xl border border-card-line bg-card p-2.5 shadow-card transition-colors hover:border-amber-400 sm:p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="min-w-0 break-words text-xs font-bold text-muted-foreground">
                विकलेली अंडी · {spanLabel}
              </span>
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-lg"
              >
                🥚
              </span>
            </div>
            <div className="mt-1.5 font-display text-xl font-extrabold text-foreground tabular-nums sm:mt-2 sm:text-2xl">
              {fmtNum(stats.eggsSold)}
            </div>
          </Link>

          <Link
            to="/credits"
            onClick={(e) => {
              if (locked) {
                e.preventDefault();
                openProLock("ग्राहक / उधारी");
              }
            }}
            className="min-w-0 rounded-2xl border border-card-line bg-card p-2.5 shadow-card transition-colors hover:border-violet-400 sm:p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1 break-words text-xs font-bold text-muted-foreground">
                <span>ग्राहकांकडून येणे</span>
                {locked ? <Lock className="size-3 shrink-0 text-gold-deep" /> : null}
              </span>
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-lg"
              >
                📋
              </span>
            </div>
            <div className="mt-1.5 font-display text-xl font-extrabold text-foreground tabular-nums sm:mt-2 sm:text-2xl">
              {fmtRupee(receivable)}
            </div>
          </Link>

          <Link
            to="/accounts"
            onClick={(e) => {
              if (locked) {
                e.preventDefault();
                openProLock("हिशोब");
              }
            }}
            className="min-w-0 rounded-2xl border border-card-line bg-card p-2.5 shadow-card transition-colors hover:border-rose-400 sm:p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1 break-words text-xs font-bold text-muted-foreground">
                <span>खर्च · {spanLabel}</span>
                {locked ? <Lock className="size-3 shrink-0 text-gold-deep" /> : null}
              </span>
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-lg"
              >
                📋
              </span>
            </div>
            <div className="mt-1.5 font-display text-xl font-extrabold text-destructive tabular-nums sm:mt-2 sm:text-2xl">
              {fmtRupee(stats.expensesTotal)}
            </div>
          </Link>

          <Link
            to="/suppliers"
            onClick={(e) => {
              if (locked) {
                e.preventDefault();
                openProLock("पुरवठादार / देणी");
              }
            }}
            className="col-span-2 min-w-0 rounded-2xl border border-card-line bg-card p-2.5 shadow-card transition-colors hover:border-sky-400 xl:col-span-1 sm:p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1 break-words text-xs font-bold text-muted-foreground">
                <span>पुरवठादार देणे</span>
                {locked ? <Lock className="size-3 shrink-0 text-gold-deep" /> : null}
              </span>
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-lg"
              >
                💰
              </span>
            </div>
            <div className="mt-1.5 font-display text-xl font-extrabold text-foreground tabular-nums sm:mt-2 sm:text-2xl">
              {fmtRupee(payable)}
            </div>
          </Link>
        </div>
      </section>

      {/* 7-Day Egg Production Chart */}
      <Panel>
        <SectionHeader
          title="मागील 7 दिवस: अंडी"
          sub={
            chart7
              ? `${fmtNum(chart7.eggs)} अंडी · सरासरी ${chart7.layRate}% उत्पादन`
              : "दैनिक अंडी उत्पादन"
          }
          right={
            <Link
              to="/reports"
              className="inline-flex items-center gap-0.5 text-xs font-bold text-primary hover:underline"
            >
              पूर्ण आढावा <ChevronRight className="size-3.5" />
            </Link>
          }
        />
        <EggChart
          data={(chart7?.rows ?? []).map((r) => ({ label: r.date.slice(8), eggs: r.eggs }))}
        />
      </Panel>

      {/* Clear Demo Mode Toggle & Practice Card */}
      <Panel className="bg-tint-amber/20 border-gold/45">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <Sparkles className="size-4 shrink-0 text-gold-deep" />
              <h2 className="font-display text-sm font-extrabold text-foreground sm:text-base">
                नमुना माहिती (Demo Mode) चालू करा
              </h2>
              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label="Demo Mode माहिती"
                      className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <HelpCircle className="size-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs text-xs leading-relaxed">
                    सरावासाठी नमुना फार्म माहिती (पक्षी, अंडी, विक्री) दाखवली जाते. तुमचा खरा डेटा सुरक्षित
                    राहतो.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              सरावासाठी नमुना फार्म माहिती (पक्षी, अंडी, विक्री) दाखवली जाते — तुमच्या खऱ्या नोंदींवर परिणाम
              होत नाही.
            </p>
          </div>
          <button
            type="button"
            aria-pressed={demo}
            onClick={() => setDemoMode(!demo)}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-3.5 text-xs font-extrabold transition-colors md:min-h-9 ${
              demo
                ? "border-gold bg-pine text-pine-foreground"
                : "border-card-line bg-card text-primary hover:bg-secondary"
            }`}
          >
            <span>{demo ? "चालू आहे · बंद करा" : "चालू करा"}</span>
          </button>
        </div>

        {demo ? (
          <div className="mt-3 break-words rounded-xl border border-gold/40 bg-tint-amber px-3 py-2 text-xs font-semibold text-tint-amber-ink">
            नमुना माहिती चालू · {fmtNum(stats.birds)} पक्षी · {fmtNum(stats.eggs)} अंडी ·{" "}
            {fmtRupee(stats.salesTotal)} विक्री · {fmtRupee(stats.expensesTotal)} खर्च ·{" "}
            {fmtRupee(stats.profit)} नफा
          </div>
        ) : null}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gold/25 pt-3">
          <Link
            to="/demo"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary hover:underline"
          >
            <Sparkles className="size-3.5 text-gold-deep" />
            <span>सराव डेमो (Interactive Coach) — 6 पायऱ्यांत शिका</span>
            <ChevronRight className="size-3.5" />
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/monthly"
              onClick={(e) => {
                if (locked) {
                  e.preventDefault();
                  openProLock("मासिक अहवाल");
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg border bg-card px-2.5 py-1.5 text-xs font-bold text-primary hover:bg-secondary"
            >
              {locked ? <Lock className="size-3 text-gold-deep" /> : null}
              <span>मासिक अहवाल</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </Panel>

      {/* Farm Type & Farm Switcher Dialog */}
      <Dialog open={switchOpen} onOpenChange={setSwitchOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="tracking-normal">फार्म प्रकार आणि फार्म बदला</DialogTitle>
            <DialogDescription>तुमच्या फार्मचा प्रकार किंवा सक्रिय फार्म निवडा.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="flex items-center justify-between rounded-xl border bg-muted/40 px-3 py-2.5">
              <div>
                <div className="text-xs text-muted-foreground">फार्मचा प्रकार</div>
                <div className="text-sm font-bold text-foreground">{farmTypeLabel}</div>
              </div>
              <Button
                size="sm"
                variant="soft"
                onClick={() => {
                  setSwitchOpen(false);
                  openFarmType();
                }}
              >
                प्रकार बदला
              </Button>
            </div>

            <div className="grid gap-2 border-t pt-3">
              <span className="text-xs font-bold text-muted-foreground">माझे फार्म्स</span>
              <div className="grid gap-1.5">
                {farmsMeta.farms.map((f) => {
                  const active = f.id === farmsMeta.activeId;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        if (!active) {
                          farm.switchFarm(f.id);
                          toast.success(`${f.name} सुरू केले`);
                        }
                        setSwitchOpen(false);
                      }}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-sm font-semibold ${
                        active ? "border-pine bg-tint-green text-primary" : "bg-background"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Building2 className="size-4" />
                        {f.name}
                      </span>
                      {active ? <Check className="size-4" /> : null}
                    </button>
                  );
                })}
              </div>
              <Button variant="outline" size="sm" asChild onClick={() => setSwitchOpen(false)}>
                <Link to="/more">नवीन फार्म जोडा किंवा सेटिंग्ज बदला</Link>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={editNameOpen} onOpenChange={setEditNameOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="tracking-normal">तुमच्या पोल्ट्री फार्मचे नाव टाका</DialogTitle>
            <DialogDescription>हे नाव डॅशबोर्ड, बिले आणि अहवालांवर दिसेल.</DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const savedName = farm.saveFarmName(farmNameDraft);
              void syncFarmNameToUserProfile(savedName);
              toast.success("फार्मचे नाव सेव्ह झाले!");
              setEditNameOpen(false);
            }}
          >
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold">पोल्ट्री फार्मचे नाव</span>
              <input
                type="text"
                className="field"
                value={farmNameDraft}
                onChange={(e) => setFarmNameDraft(e.target.value)}
                placeholder="उदा. सह्याद्री गावरान पोल्ट्री फार्म"
                maxLength={60}
                autoFocus
              />
            </label>
            <div className="flex items-center justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditNameOpen(false)}>
                रद्द करा
              </Button>
              <Button type="submit">सेव्ह करा</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteBatchDialog batch={deleteBatchTarget} onClose={() => setDeleteBatchTarget(null)} />
    </div>
  );
}
