import {
  ArrowDown,
  ArrowUpRight,
  BarChart3,
  Bird,
  BookOpen,
  Check,
  Crown,
  Egg,
  ExternalLink,
  HandCoins,
  Layers,
  Plus,
  ShoppingCart,
  Syringe,
  TrendingUp,
  Wheat,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PURCHASES } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { SectionHeader, tintClasses, type Tint } from "./ui-bits";

const TRACKER_FEATURES: {
  title: string;
  desc: string;
  icon: typeof Egg;
  tint: Tint;
}[] = [
  {
    title: "अंडी उत्पादन",
    desc: "रोजची अंडी, फुटलेली अंडी, घरगुती वापर व अंडी साठा.",
    icon: Egg,
    tint: "amber",
  },
  {
    title: "बॅच व पक्षी",
    desc: "जिवंत पक्षी संख्या, वय, वजन वाढ आणि बॅचनिहाय प्रगती.",
    icon: Bird,
    tint: "green",
  },
  {
    title: "खाद्य व खर्च",
    desc: "खाद्य खरेदी, रोजचा वापर, शिल्लक आणि औषध-मजुरी खर्च.",
    icon: Wheat,
    tint: "sky",
  },
  {
    title: "विक्री व जमा",
    desc: "रोख व उधारी विक्री, ग्राहक बाकी व पुरवठादार देणी.",
    icon: HandCoins,
    tint: "lilac",
  },
  {
    title: "लसीकरण",
    desc: "दिलेली व पुढील लसीकरण तारीख आणि वेळेवर आठवणी.",
    icon: Syringe,
    tint: "rose",
  },
  {
    title: "अहवाल",
    desc: "7/30 दिवसांचा विश्लेषण आलेख, मासिक तक्ता व PDF निर्यात.",
    icon: BarChart3,
    tint: "green",
  },
];

const MOCKUP_CHART_BARS = [
  { day: "सोम", eggs: 242, pct: 68 },
  { day: "मंगळ", eggs: 256, pct: 74 },
  { day: "बुध", eggs: 249, pct: 71 },
  { day: "गुरू", eggs: 268, pct: 82 },
  { day: "शुक्र", eggs: 274, pct: 86 },
  { day: "शनि", eggs: 279, pct: 90 },
  { day: "रवि", eggs: 284, pct: 94 },
] as const;

const MONTHLY_PRO_POINTS = [
  "रोजची नोंद, अंडी, खाद्य, बॅचेस, वजन व हॅचरी",
  "उधारी, ग्राहक व पुरवठादार देणी",
  "रोख / बँक शिल्लक व बिल",
  "पूर्ण इतिहास व मासिक अहवाल",
] as const;

const YEARLY_PRO_POINTS = [
  "सर्व PRO सुविधा (संपूर्ण 365 दिवस)",
  "₹99 चे 15-धड्यांचे मराठी ई-बुक पूर्णपणे मोफत",
  "अमर्यादित इतिहास व एकापेक्षा जास्त फार्म्स",
  "WhatsApp वर थेट सपोर्ट व मार्गदर्शन",
] as const;

const FREE_VS_PRO_ROWS: {
  feature: string;
  free: string;
  pro: string;
  freeOk?: boolean;
}[] = [
  {
    feature: "रोजची अंडी, खाद्य व मरतूक नोंद",
    free: "मर्यादित",
    pro: "पूर्ण व अमर्यादित",
    freeOk: true,
  },
  {
    feature: "अमर्यादित बॅचेस (Unlimited Batches)",
    free: "फक्त 1 बॅच",
    pro: "अमर्यादित बॅचेस + वजन",
  },
  {
    feature: "बिलिंग (POS) व थेट पावती",
    free: "नाही",
    pro: "मराठी बिल + WhatsApp",
  },
  {
    feature: "स्टॉक ट्रान्स्फर (Stock Transfer)",
    free: "नाही",
    pro: "बॅच ते बॅच ट्रान्स्फर",
  },
  {
    feature: "PDF व Excel अहवाल (.xlsx / .pdf)",
    free: "नाही",
    pro: "एका क्लिकवर डाउनलोड",
  },
  {
    feature: "WhatsApp आठवण (उधारी व ऑर्डर्स)",
    free: "नाही",
    pro: "थेट WhatsApp आठवण",
  },
  {
    feature: "मोफत मराठी ई-बुक (ebook.gavranfarm.in)",
    free: "₹99 स्वतंत्र",
    pro: "वार्षिक PRO मध्ये मोफत",
  },
  {
    feature: "आवाज टायपिंग व क्लाउड बॅकअप",
    free: "मूलभूत",
    pro: "मल्टी-फार्म + पूर्ण सिंक",
    freeOk: true,
  },
];

export function FreeVsProMatrix({ compact = false }: { compact?: boolean }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-card-line bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-card-line bg-tint-amber/60 px-3 py-2.5 sm:px-4">
        <div className="min-w-0">
          <div className="font-display text-sm font-extrabold text-foreground sm:text-base">
            मोफत प्लॅन vs GavRan Farm PRO
          </div>
          {!compact ? (
            <div className="text-[11px] font-semibold text-muted-foreground">
              शेतकऱ्यांच्या व्यवसायासाठी मोफत आणि PRO मधील नेमका फरक पहा
            </div>
          ) : null}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-pine px-2.5 py-1 text-[11px] font-extrabold text-gold">
          <Crown className="size-3.5" />
          <span>₹99/महिना · ₹799/वर्ष</span>
        </span>
      </div>

      <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,0.7fr)_minmax(0,1fr)] items-center border-b border-card-line bg-muted/45 px-2.5 py-2 text-[11px] font-extrabold sm:px-4 sm:text-xs">
        <span className="min-w-0 text-foreground">सुविधा</span>
        <span className="min-w-0 text-center text-muted-foreground">मोफत (Free)</span>
        <span className="min-w-0 rounded-lg bg-pine px-1.5 py-1 text-center text-gold">
          GavRan PRO
        </span>
      </div>

      <ul className="divide-y divide-border/70">
        {FREE_VS_PRO_ROWS.map((row) => (
          <li
            key={row.feature}
            className={cn(
              "grid grid-cols-[minmax(0,1.35fr)_minmax(0,0.7fr)_minmax(0,1fr)] items-center gap-1.5 px-2.5 sm:gap-2 sm:px-4",
              compact ? "py-2 text-[11px] sm:text-xs" : "py-2.5 text-xs sm:text-sm",
            )}
          >
            <span className="min-w-0 break-words font-semibold text-foreground">{row.feature}</span>

            <span className="flex min-w-0 items-center justify-center gap-1 text-center text-[10.5px] font-semibold text-muted-foreground sm:text-xs">
              {row.freeOk ? (
                <Check className="size-3.5 shrink-0 text-primary" />
              ) : (
                <X className="size-3.5 shrink-0 text-destructive/80" />
              )}
              <span className="min-w-0 break-words">{row.free}</span>
            </span>

            <span className="flex min-w-0 items-center justify-center gap-1 rounded-lg bg-tint-green/65 px-1.5 py-1 text-center text-[10.5px] font-extrabold text-tint-green-ink sm:text-xs">
              <Check className="size-3.5 shrink-0 text-success" />
              <span className="min-w-0 break-words">{row.pro}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PlansComparison() {
  return (
    <div className="grid gap-6">
      {/* 1. Dark Green Hero Banner */}
      <section className="rounded-3xl border border-primary-deep bg-pine p-4 text-pine-foreground shadow-card sm:p-6">
        <div className="text-xs font-extrabold text-gold">फार्म स्मार्ट ट्रॅकर · PRO प्लॅन्स</div>
        <h2 className="mt-1.5 max-w-2xl font-display text-xl font-extrabold leading-tight sm:text-3xl">
          तुमच्या फार्मची संपूर्ण नोंद, एका सुंदर मराठी डॅशबोर्डवर
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-pine-foreground/85">
          इंटरनेट नसतानाही चालणारे, शेतकऱ्यांसाठी सोपे व अचूक हिशोब ठेवणारे PRO ॲप.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Button
            type="button"
            variant="gold"
            size="lg"
            onClick={() => {
              document.getElementById("pro-plans")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="font-extrabold"
          >
            <span>PRO प्लॅन्स पाहा</span>
            <ArrowDown className="size-4" />
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="border-white/25 bg-white/10 text-pine-foreground hover:bg-white/20 hover:text-pine-foreground"
          >
            <a href={PURCHASES.yearly.url} target="_blank" rel="noopener noreferrer">
              <Crown className="size-4 text-gold" />
              <span>वार्षिक PRO घ्या (₹{PURCHASES.yearly.price})</span>
              <ArrowUpRight className="size-4" />
            </a>
          </Button>
        </div>
      </section>

      {/* 2. Device Mockup Showcase: Laptop Desktop Dashboard + Overlapping Mobile Dashboard + Floating Badges */}
      <section
        aria-label="फार्म स्मार्ट ट्रॅकर प्रिव्ह्यू"
        className="relative overflow-hidden rounded-3xl border border-card-line bg-gradient-to-b from-[#FBF7EC] to-[#F3EDE0] p-4 shadow-card sm:p-8"
      >
        <div className="mb-5 text-center">
          <div className="text-xs font-extrabold text-primary">लॅपटॉप आणि मोबाईल डॅशबोर्ड प्रिव्ह्यू</div>
          <h3 className="mt-1 font-display text-xl font-extrabold text-foreground sm:text-2xl">
            मोठ्या स्क्रीनवर आणि तुमच्या खिशात — एकसारखा वेगवान अनुभव
          </h3>
        </div>

        <div className="relative mx-auto max-w-4xl pb-6 pt-2 sm:pb-10">
          {/* Side Floating Badges */}
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2 sm:mb-0">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-gold/70 bg-white px-3.5 py-2 text-xs font-extrabold text-[#133B2E] shadow-md sm:absolute sm:-left-2 sm:top-10 sm:z-20">
              <span className="grid size-7 place-items-center rounded-xl bg-tint-amber text-tint-amber-ink">
                <Egg className="size-4" />
              </span>
              <div>
                <div className="text-[11px] font-bold text-muted-foreground">लाइव्ह नोंद</div>
                <div className="text-xs font-extrabold text-[#133B2E]">अंडी उत्पादन</div>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-2xl border border-primary/25 bg-white px-3.5 py-2 text-xs font-extrabold text-[#133B2E] shadow-md sm:absolute sm:right-2 sm:top-6 sm:z-20">
              <span className="grid size-7 place-items-center rounded-xl bg-tint-green text-tint-green-ink">
                <BarChart3 className="size-4" />
              </span>
              <div>
                <div className="text-[11px] font-bold text-muted-foreground">7 / 30 दिवस</div>
                <div className="text-xs font-extrabold text-[#133B2E]">अहवाल</div>
              </div>
            </div>
          </div>

          {/* Desktop / Laptop Mockup Frame */}
          <div className="relative mx-auto max-w-3xl">
            <div className="overflow-hidden rounded-t-3xl border-[6px] border-[#1A2923] bg-[#0D2920] shadow-2xl">
              {/* Browser Window Top Chrome */}
              <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0A1F18] px-2.5 py-1.5 sm:px-4 sm:py-2">
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#FF6B6B]/85" />
                  <span className="size-2.5 rounded-full bg-[#F2C45A]/85" />
                  <span className="size-2.5 rounded-full bg-[#22A85A]/85" />
                </div>
                <div className="max-w-[165px] truncate rounded-lg bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/80 sm:max-w-none sm:px-3 sm:text-[11px]">
                  gavranfarm.in · Smart Tracker PRO
                </div>
                <span className="shrink-0 text-[11px] font-bold text-[#F2C45A]">PRO</span>
              </div>

              {/* Desktop App Screen */}
              <div className="grid gap-3.5 bg-[#FAF8F2] p-3.5 sm:p-5">
                {/* Inner Dark Green Hero Strip */}
                <div className="rounded-2xl bg-[#133B2E] p-3.5 text-white sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/logo-mark.png"
                        alt="GavRan Farm"
                        className="size-8 rounded-full border border-[#F2C45A]/60 bg-white p-0.5"
                      />
                      <div>
                        <div className="text-[11px] font-semibold text-white/75">
                          नमस्कार, सह्याद्री गावरान फार्म
                        </div>
                        <div className="font-display text-sm font-extrabold text-white">
                          मिश्रित कुक्कुटपालन
                        </div>
                      </div>
                    </div>
                    <div className="inline-flex rounded-xl bg-[#0D2920] p-0.5 text-[11px] font-extrabold">
                      <span className="rounded-lg bg-[#F2C45A] px-2.5 py-1 text-[#0C261D]">
                        अंडी
                      </span>
                      <span className="px-2.5 py-1 text-white/75">मांस</span>
                      <span className="px-2.5 py-1 text-white/75">हॅचरी</span>
                    </div>
                  </div>

                  {/* 4 Dashboard KPIs */}
                  <div className="mt-3 grid grid-cols-1 gap-2 @xs:grid-cols-2 @xl:grid-cols-4">
                    <div className="rounded-xl border border-white/10 bg-white/10 p-2.5">
                      <div className="text-[11px] text-white/75">आजची अंडी</div>
                      <div className="mt-0.5 font-display text-xl font-extrabold text-[#F2C45A] tabular-nums">
                        284
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/10 p-2.5">
                      <div className="text-[11px] text-white/75">उत्पादन दर</div>
                      <div className="mt-0.5 font-display text-xl font-extrabold text-white tabular-nums">
                        79%
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/10 p-2.5">
                      <div className="text-[11px] text-white/75">अंडी शिल्लक</div>
                      <div className="mt-0.5 font-display text-xl font-extrabold text-white tabular-nums">
                        540
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/10 p-2.5">
                      <div className="text-[11px] text-white/75">खाद्य शिल्लक</div>
                      <div className="mt-0.5 font-display text-xl font-extrabold text-[#F2C45A] tabular-nums">
                        85 kg
                      </div>
                    </div>
                  </div>
                </div>

                {/* Desktop Lower Row: 7-day Egg Chart + Finance Snapshot */}
                <div className="grid gap-3 @lg:grid-cols-5">
                  <div className="rounded-2xl border border-card-line bg-white p-3 @lg:col-span-3">
                    <div className="flex items-center justify-between text-xs font-extrabold text-foreground">
                      <span>मागील 7 दिवस: अंडी</span>
                      <span className="text-primary tabular-nums">1,842 अंडी</span>
                    </div>
                    <div className="mt-3 flex h-24 items-end gap-2">
                      {MOCKUP_CHART_BARS.map((bar) => (
                        <div key={bar.day} className="flex flex-1 flex-col items-center gap-1">
                          <div
                            className="w-full rounded-t-lg bg-[#133B2E] transition-all"
                            style={{ height: `${bar.pct}%` }}
                          />
                          <span className="text-[10px] font-semibold text-muted-foreground">
                            {bar.day}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-2 @lg:col-span-2">
                    <div className="rounded-2xl border border-card-line bg-white p-3">
                      <div className="text-[11px] font-semibold text-muted-foreground">
                        या महिन्याचा नफा
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 font-display text-lg font-extrabold text-primary tabular-nums">
                        <TrendingUp className="size-4" />
                        <span>₹38,450</span>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-card-line bg-white p-3">
                      <div className="text-[11px] font-semibold text-muted-foreground">
                        ग्राहकांकडून येणे
                      </div>
                      <div className="mt-0.5 font-display text-lg font-extrabold text-foreground tabular-nums">
                        ₹4,200
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Laptop Base Bar */}
            <div className="mx-auto h-3 w-full rounded-b-xl bg-[#243830] shadow-md sm:w-[104%] sm:-translate-x-[2%]" />

            {/* Overlapping Mobile Dashboard Frame on Bottom-Right */}
            <div className="mx-auto mt-5 w-full max-w-[235px] sm:absolute sm:-bottom-6 sm:right-2 sm:z-20 sm:mt-0 sm:w-[225px]">
              <div className="overflow-hidden rounded-[28px] border-[5px] border-[#1A2923] bg-[#FAF8F2] shadow-2xl">
                {/* Phone Notch */}
                <div className="flex items-center justify-center bg-[#133B2E] pb-1 pt-2">
                  <span className="h-1 w-12 rounded-full bg-white/30" />
                </div>

                {/* Mobile App Body */}
                <div className="grid gap-2 bg-[#133B2E] px-3 pb-3 pt-1 text-white">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span>माझा फार्म</span>
                    <span className="rounded-md bg-[#F2C45A] px-1.5 py-0.5 text-[10px] font-extrabold text-[#0C261D]">
                      PRO
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="rounded-xl bg-white/10 p-2">
                      <div className="text-[10px] text-white/75">आजची अंडी</div>
                      <div className="font-display text-base font-extrabold text-[#F2C45A] tabular-nums">
                        284
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/10 p-2">
                      <div className="text-[10px] text-white/75">एकूण पक्षी</div>
                      <div className="font-display text-base font-extrabold text-white tabular-nums">
                        420
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid gap-2 p-2.5">
                  <div className="grid grid-cols-2 gap-1.5 text-center">
                    <div className="rounded-xl border border-card-line bg-white px-2 py-2">
                      <Egg className="mx-auto size-4 text-tint-amber-ink" />
                      <div className="mt-1 text-[10px] font-extrabold text-foreground">
                        रोजची नोंद
                      </div>
                    </div>
                    <div className="rounded-xl border border-card-line bg-white px-2 py-2">
                      <ShoppingCart className="mx-auto size-4 text-tint-green-ink" />
                      <div className="mt-1 text-[10px] font-extrabold text-foreground">विक्री</div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-gold/50 bg-[#FFF6D6] px-2.5 py-1.5 text-[10px] font-bold text-[#3D2E05]">
                    लसीकरण: लासोटा बूस्टर · 2 दिवसांत
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Dark-Green Background Section with 6 Icon Cards */}
      <section className="grid gap-4 rounded-3xl border border-primary-deep bg-[#133B2E] p-4 text-pine-foreground shadow-card sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold text-[#F2C45A]">संपूर्ण फार्म व्यवस्थापन</div>
            <h3 className="mt-1 font-display text-xl font-extrabold text-white sm:text-2xl">
              स्मार्ट ट्रॅकरमधील 6 प्रमुख विभाग
            </h3>
          </div>
          <span className="text-xs font-semibold text-white/75">सर्व नोंदी व हिशोब एकाच ॲपमध्ये</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 @xs:grid-cols-2 @xl:grid-cols-3 sm:gap-3">
          {TRACKER_FEATURES.map((feat) => {
            const c = tintClasses(feat.tint);
            return (
              <div
                key={feat.title}
                className="min-w-0 rounded-2xl border border-white/15 bg-white p-3 text-foreground shadow-sm sm:p-4"
              >
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-xl sm:size-10",
                    c.bg,
                    c.ink,
                  )}
                >
                  <feat.icon className="size-4 sm:size-5" />
                </span>
                <div className="mt-2 font-display text-sm font-extrabold text-foreground sm:mt-2.5 sm:text-base">
                  {feat.title}
                </div>
                <p className="mt-1 text-xs leading-snug text-muted-foreground">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Live Preview Cards: "माझ्या बॅचेस" + Mobile Dashboard */}
      <section className="grid gap-3">
        <SectionHeader
          title="ॲपमधील थेट झलक"
          sub="तुमच्या बॅचेस, लसीकरण आठवणी आणि मोबाईल डॅशबोर्ड कसा दिसतो ते पहा"
        />

        <div className="grid gap-4 @2xl:grid-cols-2">
          {/* Live Preview 1: माझ्या बॅचेस */}
          <article className="flex flex-col justify-between rounded-3xl border border-card-line bg-card p-4 shadow-card sm:p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid size-9 place-items-center rounded-xl bg-tint-green text-primary">
                    <Layers className="size-4" />
                  </span>
                  <div>
                    <h4 className="font-display text-base font-extrabold text-foreground">
                      माझ्या बॅचेस
                    </h4>
                    <p className="text-xs text-muted-foreground">सुरू | पूर्ण | सर्व</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-xl bg-[#133B2E] px-3 py-1.5 text-xs font-extrabold text-white">
                  <Plus className="size-3.5" />
                  नवीन बॅच
                </span>
              </div>

              {/* Sample Live Batch Card */}
              <div className="mt-4 rounded-2xl border border-card-line bg-background p-3 sm:p-4">
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-green text-primary">
                      <Egg className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-display text-sm font-extrabold text-foreground sm:text-base">
                        बॅच 1 - शेड A{" "}
                        <span className="font-semibold text-muted-foreground">· गावरान</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        अंडी बॅच · सुरू · वय: 145 दिवस
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 rounded-xl border border-gold/65 bg-tint-amber px-2.5 py-1.5 text-right">
                    <div className="text-[10px] font-bold text-tint-amber-ink">सध्याचे पक्षी</div>
                    <div className="font-display text-lg font-extrabold leading-none text-primary tabular-nums">
                      350
                    </div>
                  </div>
                </div>

                <div className="my-3 grid grid-cols-3 gap-1.5 rounded-xl bg-muted/60 p-2 text-center sm:gap-2 sm:p-2.5">
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-muted-foreground">
                      सरासरी वजन
                    </div>
                    <div className="mt-0.5 font-display text-xs font-extrabold text-foreground tabular-nums sm:text-sm">
                      1,420 g
                    </div>
                  </div>
                  <div className="min-w-0 border-x border-border/70">
                    <div className="text-[10px] font-semibold text-muted-foreground">मरतूक %</div>
                    <div className="mt-0.5 font-display text-xs font-extrabold text-foreground tabular-nums sm:text-sm">
                      1.4%
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-muted-foreground">खाद्य वापर</div>
                    <div className="mt-0.5 font-display text-xs font-extrabold text-foreground tabular-nums sm:text-sm">
                      245 kg
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/60 bg-tint-amber/80 px-3 py-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-tint-amber-ink">
                    <Syringe className="size-3.5 shrink-0" />
                    <span>पुढील लसीकरण: लासोटा बूस्टर</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#133B2E] px-2.5 py-1 text-[11px] font-bold text-white">
                    <Check className="size-3" />
                    पूर्ण
                  </span>
                </div>
              </div>
            </div>
          </article>

          {/* Live Preview 2: मोबाईल डॅशबोर्ड */}
          <article className="flex flex-col justify-between rounded-3xl border border-card-line bg-card p-4 shadow-card sm:p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="font-display text-base font-extrabold text-foreground">
                    मोबाईल डॅशबोर्ड झलक
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    शेतकऱ्यांच्या सोयीसाठी साधी, झटपट मराठी रचना
                  </p>
                </div>
                <span className="shrink-0 rounded-xl bg-tint-amber px-2.5 py-1 text-xs font-extrabold text-tint-amber-ink">
                  ऑफलाइन सज्ज
                </span>
              </div>

              <div className="mt-4 rounded-2xl border border-primary-deep bg-[#133B2E] p-3.5 text-white sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs text-white/75">आजचा आढावा</div>
                    <div className="font-display text-base font-extrabold text-white">
                      माझा पोल्ट्री फार्म
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-[#F2C45A] px-2.5 py-1 text-xs font-extrabold text-[#0C261D]">
                    नफा: ₹24,600
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
                  <div className="min-w-0 rounded-xl bg-white/10 p-2 sm:p-2.5">
                    <div className="text-[10.5px] text-white/75 sm:text-[11px]">आजची अंडी</div>
                    <div className="mt-0.5 font-display text-base font-extrabold text-[#F2C45A] tabular-nums sm:text-lg">
                      284
                    </div>
                  </div>
                  <div className="min-w-0 rounded-xl bg-white/10 p-2 sm:p-2.5">
                    <div className="text-[10.5px] text-white/75 sm:text-[11px]">अंडी शिल्लक</div>
                    <div className="mt-0.5 font-display text-base font-extrabold text-white tabular-nums sm:text-lg">
                      540
                    </div>
                  </div>
                  <div className="min-w-0 rounded-xl bg-white/10 p-2 sm:p-2.5">
                    <div className="text-[10.5px] text-white/75 sm:text-[11px]">खाद्य साठा</div>
                    <div className="mt-0.5 font-display text-base font-extrabold text-[#F2C45A] tabular-nums sm:text-lg">
                      85 kg
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-white px-2.5 py-2 text-xs font-extrabold text-[#133B2E] sm:px-3">
                    + रोजची नोंद ↗
                  </div>
                  <div className="rounded-xl bg-white px-2.5 py-2 text-xs font-extrabold text-[#133B2E] sm:px-3">
                    + विक्री नोंदवा ↗
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 5. Free vs PRO Comparison Matrix + Paid PRO Plans */}
      <section id="pro-plans" className="grid gap-4 scroll-mt-20">
        <SectionHeader
          title="Free vs PRO प्लॅन्स तुलना"
          sub="तुमच्या फार्मच्या गरजेनुसार मासिक किंवा वार्षिक सशुल्क PRO प्लॅन निवडा"
        />

        <FreeVsProMatrix />

        <div className="grid gap-4 @xl:grid-cols-2">
          {/* Card 1: मासिक PRO — ₹99 / महिना */}
          <article className="flex flex-col justify-between rounded-3xl border border-card-line bg-card p-5 shadow-card">
            <div>
              <div className="text-xs font-extrabold text-primary">मासिक PRO</div>
              <h3 className="mt-1 font-display text-2xl font-extrabold text-primary tabular-nums">
                ₹99 <span className="text-sm font-semibold text-muted-foreground">/ महिना</span>
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                सर्व व्यावसायिक साधने व संपूर्ण हिशोब नियंत्रण
              </p>
              <ul className="mt-4 grid gap-2 text-sm">
                {MONTHLY_PRO_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button asChild size="lg" className="mt-5 w-full">
              <a href={PURCHASES.monthly.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-4" />
                मासिक PRO घ्या (₹{PURCHASES.monthly.price})
              </a>
            </Button>
          </article>

          {/* Card 2: वार्षिक PRO (सर्वोत्तम मूल्य) — ₹799 / वर्ष */}
          <article className="flex flex-col justify-between rounded-3xl border-2 border-gold bg-pine p-5 text-pine-foreground shadow-card">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-gold">
                  <Crown className="size-3.5" />
                  वार्षिक PRO (सर्वोत्तम मूल्य)
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-extrabold text-gold-foreground">
                  ₹99 चे ई-बुक पूर्णपणे मोफत!
                </span>
              </div>
              <h3 className="mt-1 font-display text-2xl font-extrabold text-pine-foreground tabular-nums">
                ₹799 <span className="text-sm font-semibold text-pine-foreground/80">/ वर्ष</span>
              </h3>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-gold">
                <BookOpen className="size-3.5 shrink-0" />
                सर्व PRO सुविधा + ₹99 चे 15-धड्यांचे मराठी ई-बुक पूर्णपणे मोफत
              </p>
              <ul className="mt-4 grid gap-2 text-sm">
                {YEARLY_PRO_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-gold" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 grid gap-2">
              <Button asChild variant="gold" size="lg" className="w-full font-extrabold">
                <a href={PURCHASES.yearly.url} target="_blank" rel="noopener noreferrer">
                  <Crown className="size-4" />
                  वार्षिक PRO घ्या (₹{PURCHASES.yearly.price})
                  <ExternalLink className="size-3.5" />
                </a>
              </Button>
              <a
                href={PURCHASES.ebook.previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gold/35 bg-primary-deep px-3 py-2 text-xs font-bold text-gold transition-colors hover:bg-primary-deep/80 hover:underline"
              >
                <BookOpen className="size-3.5 shrink-0" />
                <span data-no-translate>ebook.gavranfarm.in</span>
                <span>· ई-बुक पहा</span>
                <ExternalLink className="size-3 shrink-0" />
              </a>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
