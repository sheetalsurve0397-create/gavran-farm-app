import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowUpRight,
  Bird,
  Building2,
  CalendarClock,
  Check,
  ChevronRight,
  Clock,
  Egg,
  FlaskConical,
  HandCoins,
  Lock,
  Pencil,
  Plus,
  Receipt,
  ShoppingCart,
  Sparkles,
  Trash2,
  TrendingUp,
  Wallet,
  Wheat,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import hensBannerImg from "@/assets/images/gavran_farm_hens_banner_1796918114620.jpg";
import { DeleteBatchDialog } from "@/components/farm/batches";
import { EggChart } from "@/components/farm/egg-chart";
import { useForms } from "@/components/farm/forms-context";
import { useIsProLocked } from "@/components/farm/pro-activation";
import { EmptyNote, Panel, SectionHeader, VetDisclaimer } from "@/components/farm/ui-bits";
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
import { addDays, formatDate } from "@/lib/farm/dates";
import { syncFarmNameToUserProfile } from "@/lib/farm/cloud-sync";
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
  const [showMorePro, setShowMorePro] = useState(false);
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
    <div className="grid w-full min-w-0 gap-5">
      {/* Main Hero Green Dashboard Card */}
      <section className="relative overflow-hidden rounded-3xl border border-primary-deep bg-pine p-3.5 text-pine-foreground shadow-card animate-rise sm:p-6">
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

        <div className="relative z-10 grid gap-4">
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

          {/* Farm Type Switcher + Timeframe Pill Tabs */}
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

          {/* Hero Big Golden & White Metrics */}
          {tab === "अंडी" ? (
            <div className="grid grid-cols-1 gap-2.5 pt-1 @2xs:grid-cols-2 @xl:grid-cols-4 sm:gap-3">
              <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-xs sm:p-3">
                <div className="text-xs font-semibold text-pine-foreground/75">
                  {span === "today" ? "आजची अंडी" : span === "7d" ? "7 दिवसांची अंडी" : "महिन्याची अंडी"}
                </div>
                <div className="mt-1 break-words font-display text-xl font-extrabold leading-none text-gold tabular-nums @sm:text-2xl @lg:text-3xl">
                  {fmtNum(stats.eggs)}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-xs sm:p-3">
                <div className="text-xs font-semibold text-pine-foreground/75">उत्पादन दर</div>
                <div className="mt-1 break-words font-display text-xl font-extrabold leading-none text-pine-foreground tabular-nums @sm:text-2xl @lg:text-3xl">
                  {stats.layRate}%
                </div>
                <div className="mt-1 text-[11px] font-medium text-gold/90 tabular-nums">
                  · {fmtNum(stats.birds)} पक्ष्यांमागे
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-xs sm:p-3">
                <div className="text-xs font-semibold text-pine-foreground/75">अंडी शिल्लक</div>
                <div className="mt-1 break-words font-display text-xl font-extrabold leading-none text-pine-foreground tabular-nums @sm:text-2xl @lg:text-3xl">
                  {fmtNum(stockEggs)}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-xs sm:p-3">
                <div className="text-xs font-semibold text-pine-foreground/75">खाद्य शिल्लक</div>
                <div className="mt-1 break-words font-display text-lg font-extrabold leading-tight text-gold tabular-nums @sm:text-xl @lg:text-2xl">
                  {fmtKg(feed, lang)}
                </div>
              </div>
            </div>
          ) : null}

          {tab === "मांस" ? (
            <div className="grid grid-cols-1 gap-2.5 pt-1 @2xs:grid-cols-2 @xl:grid-cols-4 sm:gap-3">
              <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-xs sm:p-3">
                <div className="text-xs font-semibold text-pine-foreground/75">मांस बॅच पक्षी</div>
                <div className="mt-1 break-words font-display text-xl font-extrabold leading-none text-gold tabular-nums @sm:text-2xl @lg:text-3xl">
                  {fmtNum(meat.birds)}
                </div>
                <div className="mt-1 text-[11px] font-medium text-pine-foreground/75">
                  बॅचेस: {fmtNum(meat.batchCount)}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-xs sm:p-3">
                <div className="text-xs font-semibold text-pine-foreground/75">सरासरी वजन</div>
                <div className="mt-1 break-words font-display text-lg font-extrabold leading-none text-pine-foreground tabular-nums @sm:text-2xl @lg:text-3xl">
                  {meat.avgWeightG > 0 ? `${fmtNum(meat.avgWeightG)} ग्रॅम` : "0 ग्रॅम"}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-xs sm:p-3">
                <div className="text-xs font-semibold text-pine-foreground/75">मृत्यू प्रमाण</div>
                <div className="mt-1 break-words font-display text-xl font-extrabold leading-none text-pine-foreground tabular-nums @sm:text-2xl @lg:text-3xl">
                  {meat.mortalityPct}%
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-xs sm:p-3">
                <div className="text-xs font-semibold text-pine-foreground/75">खाद्य शिल्लक</div>
                <div className="mt-1 break-words font-display text-lg font-extrabold leading-tight text-gold tabular-nums @sm:text-xl @lg:text-2xl">
                  {fmtKg(feed, lang)}
                </div>
              </div>
            </div>
          ) : null}

          {tab === "हॅचरी" ? (
            <div className="grid gap-2.5 pt-1">
              <div className="grid grid-cols-1 gap-2.5 @2xs:grid-cols-2 @md:grid-cols-3">
                <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-xs sm:p-3">
                  <div className="text-xs font-semibold text-pine-foreground/75">
                    इनक्युबेटरमधील अंडी
                  </div>
                  <div className="mt-1 font-display text-xl font-extrabold leading-none text-gold tabular-nums @sm:text-2xl @lg:text-3xl">
                    {fmtNum(incubating)}
                  </div>
                </div>

                <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-xs sm:p-3">
                  <div className="text-xs font-semibold text-pine-foreground/75">अंडी शिल्लक</div>
                  <div className="mt-1 font-display text-xl font-extrabold leading-none text-pine-foreground tabular-nums @sm:text-2xl @lg:text-3xl">
                    {fmtNum(stockEggs)}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-gold/90">
                    एकूण सेट: {fmtNum(hatch.eggsSet)}
                  </div>
                </div>

                <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-2.5 backdrop-blur-xs @2xs:col-span-2 @md:col-span-1 sm:p-3">
                  <div className="text-xs font-semibold text-pine-foreground/75">जिवंत पिल्ले</div>
                  <div className="mt-1 font-display text-xl font-extrabold leading-none text-gold tabular-nums @sm:text-2xl @lg:text-3xl">
                    {fmtNum(hatch.hatched)}
                  </div>
                  <Link
                    to="/lab"
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-pine-foreground/90 underline"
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

      {/* Compact Demo Mode Toggle Strip */}
      <div className="grid min-w-0 gap-2">
        <button
          type="button"
          aria-pressed={demo}
          onClick={() => setDemoMode(!demo)}
          className={`flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 text-left text-xs font-bold shadow-card transition-colors sm:px-4 sm:text-sm ${
            demo
              ? "border-gold bg-pine text-pine-foreground"
              : "border-card-line bg-card text-primary"
          }`}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2 break-words">
            <Sparkles className="size-4 shrink-0 text-gold-deep" />
            <span className="min-w-0 break-words">नमुना डेटा (Demo Mode)</span>
          </span>
          <span
            className={`shrink-0 rounded-lg px-2.5 py-0.5 text-xs font-extrabold ${
              demo ? "bg-gold text-gold-foreground" : "bg-secondary text-primary"
            }`}
          >
            {demo ? "चालू" : "बंद"}
          </span>
        </button>

        {demo ? (
          <div className="break-words rounded-xl border border-gold/40 bg-tint-amber px-3 py-2 text-xs font-semibold text-tint-amber-ink">
            नमुना डेटा चालू · {fmtNum(stats.birds)} पक्षी · {fmtNum(stats.eggs)} अंडी ·{" "}
            {fmtRupee(stats.salesTotal)} विक्री · {fmtRupee(stats.expensesTotal)} खर्च ·{" "}
            {fmtRupee(stats.profit)} नफा
          </div>
        ) : null}

        <Link
          to="/demo"
          className="flex min-w-0 items-center justify-between gap-2 rounded-2xl border border-gold/50 bg-tint-amber/45 px-3 py-2.5 text-xs font-extrabold text-primary transition-colors hover:bg-tint-amber/75 sm:px-4 sm:text-sm"
        >
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <Sparkles className="size-4 shrink-0 text-gold-deep" />
            <span className="min-w-0 break-words">
              सराव डेमो (Interactive Coach) — 6 पायऱ्यांत शिका
            </span>
          </span>
          <ChevronRight className="size-4 shrink-0" />
        </Link>
      </div>

      {/* One-Click Entry: 4 Icon Cards */}
      <Panel>
        <SectionHeader
          title="एका क्लिकमध्ये नोंद"
          right={
            <button
              type="button"
              onClick={() => (locked ? openProLock("सर्व नोंदी") : openAllEntries())}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              {locked ? <Lock className="size-3 text-gold-deep" /> : null}
              <span>सर्व नोंदी</span>
              <ChevronRight className="size-3.5" />
            </button>
          }
        />
        <div className="grid grid-cols-1 gap-2 @2xs:grid-cols-2 @lg:grid-cols-4 sm:gap-3">
          <button
            type="button"
            onClick={() => (locked ? openProLock("रोजची नोंद") : open("daily"))}
            className="relative flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border border-card-line bg-background px-2 py-3 text-center transition-transform hover:bg-tint-amber/40 active:scale-[0.98]"
          >
            {locked ? (
              <Lock
                className="absolute right-1.5 top-1.5 size-3 text-gold-deep"
                aria-label="PRO लॉक"
              />
            ) : null}
            <span className="grid size-10 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
              <Egg className="size-5" />
            </span>
            <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
              रोजची नोंद
            </span>
          </button>

          <button
            type="button"
            onClick={() => (locked ? openProLock("अंडी / खाद्य") : open("eggsFeed"))}
            className="relative flex flex-col items-center gap-1.5 rounded-2xl border border-card-line bg-background px-1.5 py-3 text-center transition-transform hover:bg-tint-sky/40 active:scale-[0.98]"
          >
            {locked ? (
              <Lock
                className="absolute right-1.5 top-1.5 size-3 text-gold-deep"
                aria-label="PRO लॉक"
              />
            ) : null}
            <span className="grid size-10 place-items-center rounded-xl bg-tint-sky text-tint-sky-ink">
              <Wheat className="size-5" />
            </span>
            <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
              अंडी / खाद्य
            </span>
          </button>

          <button
            type="button"
            onClick={() => (locked ? openProLock("विक्री") : open("sale"))}
            className="relative flex flex-col items-center gap-1.5 rounded-2xl border border-card-line bg-background px-1.5 py-3 text-center transition-transform hover:bg-tint-green/40 active:scale-[0.98]"
          >
            {locked ? (
              <Lock
                className="absolute right-1.5 top-1.5 size-3 text-gold-deep"
                aria-label="PRO लॉक"
              />
            ) : null}
            <span className="grid size-10 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
              <ShoppingCart className="size-5" />
            </span>
            <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
              विक्री
            </span>
          </button>

          <button
            type="button"
            onClick={() => (locked ? openProLock("खर्च") : open("expense"))}
            className="relative flex flex-col items-center gap-1.5 rounded-2xl border border-card-line bg-background px-1.5 py-3 text-center transition-transform hover:bg-tint-rose/40 active:scale-[0.98]"
          >
            {locked ? (
              <Lock
                className="absolute right-1.5 top-1.5 size-3 text-gold-deep"
                aria-label="PRO लॉक"
              />
            ) : null}
            <span className="grid size-10 place-items-center rounded-xl bg-tint-rose text-tint-rose-ink">
              <Receipt className="size-5" />
            </span>
            <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
              खर्च
            </span>
          </button>
        </div>
      </Panel>

      {/* Today's Tasks */}
      <Panel>
        <SectionHeader
          title="आजची कामे"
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

        {lowFeed ? (
          <div className="mb-3 flex flex-wrap items-center gap-2.5 rounded-2xl bg-tint-rose p-3 text-sm text-tint-rose-ink">
            <AlertTriangle className="size-5 shrink-0" />
            <span className="min-w-0 flex-1">खाद्य फक्त {fmtKg(feed, lang)} शिल्लक आहे.</span>
            <button
              type="button"
              className="shrink-0 font-bold underline"
              onClick={() => open("feed")}
            >
              अंडी / खाद्य
            </button>
          </div>
        ) : null}

        {tasks.length === 0 ? (
          <EmptyNote>आज कोणतेही बाकी काम नाही.</EmptyNote>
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

      {/* Dashboard Batch List with Edit & Delete */}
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
          <EmptyNote>अजून कोणतीही बॅच जोडलेली नाही.</EmptyNote>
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

      {/* Horizontally Scrollable Finance Cards */}
      <section className="grid gap-2.5">
        <SectionHeader
          title="आर्थिक झलक"
          right={
            <span className="inline-flex items-center gap-1 font-display text-xs font-bold text-primary tabular-nums sm:text-sm">
              <TrendingUp className="size-4" />
              नफा: {fmtRupee(stats.profit)}
            </span>
          }
        />
        <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2">
          <Link
            to="/accounts"
            onClick={(e) => {
              if (locked) {
                e.preventDefault();
                openProLock("हिशोब");
              }
            }}
            className="min-w-[162px] shrink-0 snap-start rounded-2xl border border-card-line bg-card p-3.5 shadow-card transition-colors hover:border-primary/40 sm:min-w-[185px]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                <span>विक्री · {spanLabel}</span>
                {locked ? <Lock className="size-3 text-gold-deep" /> : null}
              </span>
              <span className="grid size-7 place-items-center rounded-lg bg-tint-green text-tint-green-ink">
                <ShoppingCart className="size-3.5" />
              </span>
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold text-primary tabular-nums">
              {fmtRupee(stats.salesTotal)}
            </div>
          </Link>

          <Link
            to="/reports"
            className="min-w-[162px] shrink-0 snap-start rounded-2xl border border-card-line bg-card p-3.5 shadow-card transition-colors hover:border-primary/40 sm:min-w-[185px]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">
                विकलेली अंडी · {spanLabel}
              </span>
              <span className="grid size-7 place-items-center rounded-lg bg-tint-amber text-tint-amber-ink">
                <Egg className="size-3.5" />
              </span>
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold text-foreground tabular-nums">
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
            className="min-w-[162px] shrink-0 snap-start rounded-2xl border border-card-line bg-card p-3.5 shadow-card transition-colors hover:border-primary/40 sm:min-w-[185px]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                <span>ग्राहकांकडून येणे</span>
                {locked ? <Lock className="size-3 text-gold-deep" /> : null}
              </span>
              <span className="grid size-7 place-items-center rounded-lg bg-tint-lilac text-tint-lilac-ink">
                <HandCoins className="size-3.5" />
              </span>
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold text-foreground tabular-nums">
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
            className="min-w-[162px] shrink-0 snap-start rounded-2xl border border-card-line bg-card p-3.5 shadow-card transition-colors hover:border-primary/40 sm:min-w-[185px]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                <span>खर्च · {spanLabel}</span>
                {locked ? <Lock className="size-3 text-gold-deep" /> : null}
              </span>
              <span className="grid size-7 place-items-center rounded-lg bg-tint-rose text-tint-rose-ink">
                <Wallet className="size-3.5" />
              </span>
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold text-destructive tabular-nums">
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
            className="min-w-[162px] shrink-0 snap-start rounded-2xl border border-card-line bg-card p-3.5 shadow-card transition-colors hover:border-primary/40 sm:min-w-[185px]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                <span>पुरवठादार देणे</span>
                {locked ? <Lock className="size-3 text-gold-deep" /> : null}
              </span>
              <span className="grid size-7 place-items-center rounded-lg bg-tint-amber text-tint-amber-ink">
                <Receipt className="size-3.5" />
              </span>
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold text-foreground tabular-nums">
              {fmtRupee(payable)}
            </div>
          </Link>
        </div>
      </section>

      {/* Bottom 7-Day Egg Production Chart */}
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

      {/* Expandable PRO Dashboard Panel Toggle + Content */}
      <div className="grid gap-4">
        <div className="flex justify-center">
          <button
            type="button"
            aria-expanded={showMorePro}
            onClick={() => setShowMorePro((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-full border border-card-line bg-white px-5 py-2.5 text-sm font-extrabold text-primary shadow-card transition-colors hover:bg-tint-amber/35"
          >
            <span>{showMorePro ? "अधिक माहिती लपवा ▴" : "अधिक माहिती दाखवा ▾"}</span>
          </button>
        </div>

        {showMorePro ? (
          <section
            aria-label="विस्तारित PRO पॅनेल"
            className="grid gap-4 rounded-3xl border border-primary-deep bg-[#133B2E] p-4 text-pine-foreground shadow-card animate-rise sm:p-6"
          >
            {/* अ) वरच्या बाजूला सोनेरी-पिवळी पट्टी */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F2C45A] p-4 text-[#0E2F23] shadow-sm sm:p-5">
              <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
                <img
                  src="/logo-mark.png"
                  alt="GavRan Farm"
                  className="size-12 shrink-0 rounded-full border-2 border-[#133B2E]/25 bg-[#FAF8F2] p-0.5 sm:size-14"
                />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#133B2E]">
                    GAVRAN FARM PRO · तुमच्या फार्मसाठी
                  </div>
                  <h2 className="mt-0.5 font-display text-xl font-extrabold leading-tight text-[#0C261D] sm:text-2xl">
                    {farmTypeLabel}
                  </h2>
                  <p className="mt-0.5 text-xs font-semibold text-[#133B2E]/90 sm:text-sm">
                    पक्षी, अंडी, खाद्य, विक्री आणि खर्च एका ठिकाणी.{" "}
                    <span data-no-translate className="font-extrabold text-[#0C261D]">
                      {farmDisplayName}
                    </span>
                  </p>
                </div>
              </div>
              <Button
                type="button"
                onClick={openFarmType}
                className="shrink-0 rounded-xl bg-[#133B2E] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#0C261D] sm:text-sm"
              >
                फार्म प्रकार बदला
              </Button>
            </div>

            {/* ब) पिवळसर सूचना पट्टी */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F2C45A]/65 bg-[#FFF6D6] px-4 py-3 text-[#2B220B]">
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-[#2B220B]">
                  ⚠ सूचना व आठवणी · {fmtNum(tasks.length)}
                </div>
                <div className="text-xs font-semibold text-[#5C4918]">
                  {tasks.length === 0
                    ? "सध्या तातडीची आठवण नाही"
                    : `${fmtNum(tasks.length)} कामे किंवा लसीकरण आठवण बाकी आहे`}
                </div>
              </div>
              <Link
                to="/tasks"
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#133B2E] px-3.5 py-2 text-xs font-extrabold text-white transition-colors hover:bg-[#0C261D]"
              >
                सर्व आठवणी ({fmtNum(tasks.length)}) →
              </Link>
            </div>

            {/* क) "आजचे महत्त्वाचे आकडे": 6 गडद हिरव्या कार्ड्समध्ये सोनेरी रंगात आकडे */}
            <div className="grid min-w-0 gap-2.5">
              <h3 className="font-display text-sm font-extrabold text-pine-foreground sm:text-base">
                आजचे महत्त्वाचे आकडे
              </h3>
              <div className="grid grid-cols-1 gap-2.5 @xs:grid-cols-2 @lg:grid-cols-3 @3xl:grid-cols-6">
                <div className="min-w-0 rounded-2xl border border-white/15 bg-[#0D2920]/85 p-3">
                  <div className="text-xs font-semibold text-pine-foreground/75">सध्याचे पक्षी</div>
                  <div className="mt-1.5 break-words font-display text-xl font-extrabold text-[#F2C45A] tabular-nums sm:text-2xl">
                    {fmtNum(stats.birds)}
                  </div>
                </div>
                <div className="min-w-0 rounded-2xl border border-white/15 bg-[#0D2920]/85 p-3">
                  <div className="text-xs font-semibold text-pine-foreground/75">आजची अंडी</div>
                  <div className="mt-1.5 break-words font-display text-xl font-extrabold text-[#F2C45A] tabular-nums sm:text-2xl">
                    {fmtNum(stats.eggs)}
                  </div>
                </div>
                <div className="min-w-0 rounded-2xl border border-white/15 bg-[#0D2920]/85 p-3">
                  <div className="text-xs font-semibold text-pine-foreground/75">अंडी शिल्लक</div>
                  <div className="mt-1.5 break-words font-display text-xl font-extrabold text-[#F2C45A] tabular-nums sm:text-2xl">
                    {fmtNum(stockEggs)}
                  </div>
                </div>
                <div className="min-w-0 rounded-2xl border border-white/15 bg-[#0D2920]/85 p-3">
                  <div className="text-xs font-semibold text-pine-foreground/75">खाद्य शिल्लक</div>
                  <div className="mt-1.5 break-words font-display text-xl font-extrabold text-[#F2C45A] tabular-nums sm:text-2xl">
                    {fmtKg(feed, lang)}
                  </div>
                </div>
                <div className="min-w-0 rounded-2xl border border-white/15 bg-[#0D2920]/85 p-3">
                  <div className="text-xs font-semibold text-pine-foreground/75">ग्राहकांकडून येणे</div>
                  <div className="mt-1.5 break-words font-display text-xl font-extrabold text-[#F2C45A] tabular-nums sm:text-2xl">
                    {fmtRupee(receivable)}
                  </div>
                </div>
                <div className="min-w-0 rounded-2xl border border-white/15 bg-[#0D2920]/85 p-3">
                  <div className="text-xs font-semibold text-pine-foreground/75">पुरवठादार देणे</div>
                  <div className="mt-1.5 break-words font-display text-xl font-extrabold text-[#F2C45A] tabular-nums sm:text-2xl">
                    {fmtRupee(payable)}
                  </div>
                </div>
              </div>
            </div>

            {/* ड) "एक क्लिकमध्ये नोंद": 4 मोठी पांढरी आयकॉन बटणे */}
            <div className="grid min-w-0 gap-2.5">
              <h3 className="font-display text-sm font-extrabold text-pine-foreground sm:text-base">
                एक क्लिकमध्ये नोंद
              </h3>
              <div className="grid grid-cols-1 gap-2.5 @xs:grid-cols-2 @xl:grid-cols-4">
                <button
                  type="button"
                  onClick={() => (locked ? openProLock("रोजची नोंद") : open("daily"))}
                  className="relative flex min-w-0 items-center justify-between gap-2 rounded-2xl bg-white p-3 text-left text-[#133B2E] shadow-sm transition-transform hover:bg-[#FAF6EA] active:scale-[0.98] sm:p-3.5"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
                      <Egg className="size-5" />
                    </span>
                    <span className="min-w-0 break-words text-xs font-extrabold leading-tight sm:text-sm">
                      रोजची नोंद ↗
                    </span>
                  </span>
                  {locked ? (
                    <Lock className="size-3.5 shrink-0 text-gold-deep" aria-label="PRO लॉक" />
                  ) : null}
                </button>

                <button
                  type="button"
                  onClick={() => (locked ? openProLock("नवीन पक्षी आले") : open("loose"))}
                  className="relative flex min-w-0 items-center justify-between gap-2 rounded-2xl bg-white p-3 text-left text-[#133B2E] shadow-sm transition-transform hover:bg-[#FAF6EA] active:scale-[0.98] sm:p-3.5"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
                      <Bird className="size-5" />
                    </span>
                    <span className="min-w-0 break-words text-xs font-extrabold leading-tight sm:text-sm">
                      नवीन पक्षी आले ↗
                    </span>
                  </span>
                  {locked ? (
                    <Lock className="size-3.5 shrink-0 text-gold-deep" aria-label="PRO लॉक" />
                  ) : null}
                </button>

                <button
                  type="button"
                  onClick={() => (locked ? openProLock("विक्री नोंदवा") : open("sale"))}
                  className="relative flex min-w-0 items-center justify-between gap-2 rounded-2xl bg-white p-3 text-left text-[#133B2E] shadow-sm transition-transform hover:bg-[#FAF6EA] active:scale-[0.98] sm:p-3.5"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint-sky text-tint-sky-ink">
                      <ShoppingCart className="size-5" />
                    </span>
                    <span className="min-w-0 break-words text-xs font-extrabold leading-tight sm:text-sm">
                      विक्री नोंदवा ↗
                    </span>
                  </span>
                  {locked ? (
                    <Lock className="size-3.5 shrink-0 text-gold-deep" aria-label="PRO लॉक" />
                  ) : null}
                </button>

                <button
                  type="button"
                  onClick={() => (locked ? openProLock("खरेदी / खर्च") : open("expense"))}
                  className="relative flex min-w-0 items-center justify-between gap-2 rounded-2xl bg-white p-3 text-left text-[#133B2E] shadow-sm transition-transform hover:bg-[#FAF6EA] active:scale-[0.98] sm:p-3.5"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint-rose text-tint-rose-ink">
                      <Receipt className="size-5" />
                    </span>
                    <span className="min-w-0 break-words text-xs font-extrabold leading-tight sm:text-sm">
                      खरेदी / खर्च ↗
                    </span>
                  </span>
                  {locked ? (
                    <Lock className="size-3.5 shrink-0 text-gold-deep" aria-label="PRO लॉक" />
                  ) : null}
                </button>
              </div>
            </div>

            {/* इ) खालची 3 छोटी बटणे */}
            <div className="flex flex-wrap items-center gap-2 border-t border-white/15 pt-3">
              <button
                type="button"
                onClick={() => (locked ? openProLock("सर्व नोंदी") : openAllEntries())}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-pine-foreground transition-colors hover:bg-white/20"
              >
                {locked ? <Lock className="size-3 text-gold" /> : null}
                <span>सर्व नोंदी →</span>
              </button>
              <Link
                to="/monthly"
                onClick={(e) => {
                  if (locked) {
                    e.preventDefault();
                    openProLock("मासिक अहवाल");
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-pine-foreground transition-colors hover:bg-white/20"
              >
                {locked ? <Lock className="size-3 text-gold" /> : null}
                <span>मासिक अहवाल →</span>
              </Link>
              <Link
                to="/reports"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F2C45A] px-3.5 py-2 text-xs font-extrabold text-[#0C261D] transition-colors hover:bg-[#F5CE75]"
              >
                <span>संपूर्ण डॅशबोर्ड →</span>
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </section>
        ) : null}
      </div>

      {/* Farm Type & Farm Switcher Dialog */}
      <Dialog open={switchOpen} onOpenChange={setSwitchOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>फार्म प्रकार आणि फार्म बदला</DialogTitle>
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
            <DialogTitle>तुमच्या पोल्ट्री फार्मचे नाव टाका</DialogTitle>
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
