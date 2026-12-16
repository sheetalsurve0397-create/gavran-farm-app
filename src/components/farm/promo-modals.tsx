import {
  Bird,
  BookOpen,
  Check,
  Crown,
  Egg,
  ExternalLink,
  FlaskConical,
  Layers,
  Lock,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ONBOARDING_LOCAL_KEY, SPLASH_SESSION_KEY } from "./startup-experience";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { farm, setDemoMode, useDemoMode, useFarm } from "@/lib/farm/store";
import { normalizeFarmType, type CanonicalFarmType } from "@/lib/farm/types";
import { PURCHASES } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { useForms } from "./forms-context";
import { FreeVsProMatrix } from "./plans-comparison";
import { ActivateProBox } from "./pro-activation";

const FARM_TYPE_PROMPTED_KEY = "gavranfarm:farmTypePrompted";

const FARM_TYPE_CARDS: {
  id: CanonicalFarmType;
  desc: string;
  icon: typeof Egg;
  tint: string;
}[] = [
  {
    id: "अंडी उत्पादन",
    desc: "दररोजची अंडी, ट्रे विक्री व साठा हिशोब",
    icon: Egg,
    tint: "bg-tint-amber text-tint-amber-ink",
  },
  {
    id: "मांस / पक्षी उत्पादन",
    desc: "बॅच वजन, खाद्य वापर व पक्षी विक्री",
    icon: Bird,
    tint: "bg-tint-green text-tint-green-ink",
  },
  {
    id: "पिल्ले उत्पादन / हॅचरी",
    desc: "इनक्युबेटर अंडी सेट व जिवंत पिल्ले नोंद",
    icon: FlaskConical,
    tint: "bg-tint-sky text-tint-sky-ink",
  },
  {
    id: "मिश्रित कुक्कुटपालन",
    desc: "अंडी, मांस व हॅचरी एकत्र व्यवस्थापन",
    icon: Layers,
    tint: "bg-tint-lilac text-tint-lilac-ink",
  },
];

const WHATSAPP_PRO_URL =
  "https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%20GavRan%20Farm%2C%20%E0%A4%AE%E0%A5%80%20PRO%20%E0%A4%AA%E0%A5%8D%E0%A4%B2%E0%A5%85%E0%A4%A8%E0%A4%9A%E0%A5%87%20%E0%A4%AA%E0%A5%87%E0%A4%AE%E0%A5%87%E0%A4%82%E0%A4%9F%20%E0%A4%95%E0%A5%87%E0%A4%B2%E0%A5%87%20%E0%A4%86%E0%A4%B9%E0%A5%87.%20%E0%A4%AA%E0%A4%BE%E0%A4%B5%E0%A4%A4%E0%A5%80%20%E0%A4%AA%E0%A4%BE%E0%A4%A0%E0%A4%B5%E0%A4%A4%20%E0%A4%86%E0%A4%B9%E0%A5%87%2C%20%E0%A4%95%E0%A5%83%E0%A4%AA%E0%A4%AF%E0%A4%BE%20Activation%20Code%20%E0%A4%A6%E0%A5%8D%E0%A4%AF%E0%A4%BE.";

function markFarmTypePrompted() {
  try {
    window.localStorage.setItem(FARM_TYPE_PROMPTED_KEY, "1");
  } catch {
    // ignore storage errors
  }
}

export function FarmTypeDialog() {
  const d = useFarm();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { farmTypeOpen, paymentModalOpen, openFarmType, closeFarmType } = useForms();
  const currentType = normalizeFarmType(d.settings.farmType);
  const [selected, setSelected] = useState<CanonicalFarmType>(currentType);

  useEffect(() => {
    setSelected(normalizeFarmType(d.settings.farmType));
  }, [d.settings.farmType, farmTypeOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (paymentModalOpen) return;
    if (d.settings.farmType) {
      markFarmTypePrompted();
      return;
    }
    const isExcluded =
      pathname === "/guide" ||
      pathname === "/auth" ||
      pathname === "/site" ||
      pathname === "/about" ||
      pathname === "/privacy" ||
      pathname === "/terms";
    if (isExcluded) return;

    const tryPrompt = () => {
      try {
        const splashSeen = window.sessionStorage.getItem(SPLASH_SESSION_KEY) === "1";
        const onboardingSeen = window.localStorage.getItem(ONBOARDING_LOCAL_KEY) === "1";
        const farmTypePrompted = window.localStorage.getItem(FARM_TYPE_PROMPTED_KEY) === "1";
        if (splashSeen && onboardingSeen && !farmTypePrompted) {
          openFarmType();
        }
      } catch {
        // ignore storage errors
      }
    };

    tryPrompt();
    window.addEventListener("gavranfarm:onboarding-closed", tryPrompt);
    window.addEventListener("gavranfarm:splash-done", tryPrompt);
    return () => {
      window.removeEventListener("gavranfarm:onboarding-closed", tryPrompt);
      window.removeEventListener("gavranfarm:splash-done", tryPrompt);
    };
  }, [d.settings.farmType, openFarmType, pathname, paymentModalOpen]);

  const dismiss = () => {
    markFarmTypePrompted();
    closeFarmType();
  };

  const confirm = () => {
    farm.updateSettings({ farmType: selected });
    markFarmTypePrompted();
    closeFarmType();
    toast.success(`${selected} निवडले`);
  };

  return (
    <Dialog
      open={farmTypeOpen}
      onOpenChange={(open) => {
        if (!open) dismiss();
      }}
    >
      <DialogContent className="rounded-3xl bg-card p-5 text-foreground sm:max-w-md">
        <DialogHeader className="text-left">
          <div data-no-translate className="text-xs font-extrabold text-primary/80">
            GAVRAN FARM · SMART TRACKER PRO
          </div>
          <DialogTitle className="mt-1 font-display text-xl font-extrabold text-foreground">
            तुमचा फार्म कोणत्या प्रकारचा आहे?
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            तुमच्या फार्मनुसार कामे व आढावा व्यवस्थित दिसतो. कधीही बदलता येते.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {FARM_TYPE_CARDS.map((card) => {
            const Icon = card.icon;
            const active = selected === card.id;
            return (
              <button
                key={card.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(card.id)}
                className={cn(
                  "flex items-start gap-3 rounded-2xl border p-3 text-left transition-colors sm:flex-col sm:gap-2",
                  active
                    ? "border-2 border-pine bg-tint-green text-primary"
                    : "border-card-line bg-background text-foreground hover:bg-muted/60",
                )}
              >
                <span
                  className={cn("grid size-10 shrink-0 place-items-center rounded-xl", card.tint)}
                >
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1 text-sm font-extrabold">
                    <span>{card.id}</span>
                    {active ? <Check className="size-4 shrink-0 text-pine" /> : null}
                  </div>
                  <div className="mt-0.5 text-xs leading-snug text-muted-foreground">
                    {card.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5 pt-1">
          <Button type="button" variant="outline" size="lg" onClick={dismiss}>
            नंतर
          </Button>
          <Button
            type="button"
            size="lg"
            onClick={confirm}
            className="bg-pine text-pine-foreground hover:bg-primary-deep"
          >
            ✓ हा प्रकार निवडा
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ProSheetDialog() {
  const { proOpen, proFromLock, proLockedFeature, closePro, openPaymentModal } = useForms();
  const demo = useDemoMode();
  const [plan, setPlan] = useState<"monthly" | "yearly">("yearly");

  const activeUrl = plan === "yearly" ? PURCHASES.yearly.url : PURCHASES.monthly.url;
  const yearlySavings = PURCHASES.monthly.price * 12 - PURCHASES.yearly.price;

  return (
    <Sheet
      open={proOpen}
      onOpenChange={(open) => {
        if (!open) closePro();
      }}
    >
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[92dvh] w-full max-w-2xl overflow-y-auto overflow-x-hidden rounded-t-3xl border bg-card p-4 text-foreground shadow-float sm:p-6"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-muted" />
        <SheetHeader className="text-left">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-tint-amber px-2.5 py-1 text-[11px] font-extrabold text-tint-amber-ink">
            <Crown className="size-3.5 text-gold-deep" />
            <span>
              ₹{PURCHASES.monthly.price}/महिना व ₹{PURCHASES.yearly.price}/वर्ष + मोफत ई-बुक
            </span>
          </div>
          <SheetTitle className="mt-1 flex items-center gap-2 font-display text-xl font-extrabold text-primary sm:text-2xl">
            {proFromLock ? (
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-tint-amber text-gold-deep">
                <Lock className="size-4" />
              </span>
            ) : (
              <Crown className="size-5 shrink-0 text-gold-deep" />
            )}
            <span className="min-w-0 break-words">
              {proFromLock
                ? proLockedFeature
                  ? `${proLockedFeature} · GavRan Farm PRO`
                  : "GavRan Farm PRO आवश्यक आहे"
                : "Free vs GavRan Farm PRO"}
            </span>
          </SheetTitle>
          <SheetDescription className="text-xs leading-relaxed text-foreground/85 sm:text-sm">
            अमर्यादित बॅचेस, POS बिलिंग, स्टॉक ट्रान्स्फर, Excel/PDF अहवाल, WhatsApp आठवण व ₹
            {PURCHASES.ebook.price} चे मराठी ई-बुक मोफत मिळवा.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 grid min-w-0 gap-4">
          {/* Plan Cards */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={plan === "monthly"}
              onClick={() => setPlan("monthly")}
              className={cn(
                "min-w-0 rounded-2xl border p-3.5 text-left transition-colors",
                plan === "monthly"
                  ? "border-2 border-pine bg-tint-green"
                  : "border-card-line bg-background hover:bg-muted/50",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground">मासिक PRO</span>
                {plan === "monthly" ? <Check className="size-4 text-pine" /> : null}
              </div>
              <div className="mt-1 font-display text-xl font-extrabold text-primary tabular-nums">
                ₹{PURCHASES.monthly.price} / महिना
              </div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">
                सर्व PRO साधने, POS व Excel/PDF अहवाल
              </div>
            </button>

            <button
              type="button"
              aria-pressed={plan === "yearly"}
              onClick={() => setPlan("yearly")}
              className={cn(
                "min-w-0 rounded-2xl border p-3.5 text-left transition-colors",
                plan === "yearly"
                  ? "border-2 border-gold bg-pine text-pine-foreground"
                  : "border-card-line bg-background hover:bg-muted/50",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-xs font-bold",
                    plan === "yearly" ? "text-gold" : "text-primary",
                  )}
                >
                  वार्षिक PRO (₹{yearlySavings} वाचवा)
                </span>
                {plan === "yearly" ? <Check className="size-4 text-gold" /> : null}
              </div>
              <div
                className={cn(
                  "mt-1 font-display text-xl font-extrabold tabular-nums",
                  plan === "yearly" ? "text-pine-foreground" : "text-primary",
                )}
              >
                ₹{PURCHASES.yearly.price} / वर्ष
              </div>
              <div
                className={cn(
                  "mt-1.5 inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[11px] font-extrabold",
                  plan === "yearly"
                    ? "bg-gold text-gold-foreground"
                    : "bg-tint-amber text-tint-amber-ink",
                )}
              >
                ₹{PURCHASES.ebook.price} चे ई-बुक पूर्णपणे मोफत!
              </div>
            </button>
          </div>

          {/* Primary Payment & Activation CTAs */}
          <div className="grid gap-2 sm:grid-cols-2">
            <Button asChild variant="gold" size="lg" className="min-h-[44px] font-extrabold">
              <a href={activeUrl} target="_blank" rel="noopener noreferrer">
                <Crown className="size-4 shrink-0" />
                <span>
                  {plan === "yearly"
                    ? `वार्षिक PRO घ्या (₹${PURCHASES.yearly.price})`
                    : `मासिक PRO घ्या (₹${PURCHASES.monthly.price})`}
                </span>
                <ExternalLink className="size-3.5 shrink-0" />
              </a>
            </Button>
            <Button
              type="button"
              size="lg"
              onClick={() => openPaymentModal({ fromReturn: false })}
              className="min-h-[44px] bg-pine font-extrabold text-pine-foreground hover:bg-primary-deep"
            >
              <Sparkles className="size-4 shrink-0 text-gold" />
              <span>PRO ॲक्टिव्हेट करा (Payment ID टाका)</span>
            </Button>
          </div>

          {/* Persuasive Free vs PRO Comparison Matrix */}
          <FreeVsProMatrix compact />

          {/* Inline Payment ID Activation Box */}
          <ActivateProBox compact onActivated={closePro} />

          {/* Free E-book + WhatsApp Quick Links */}
          <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
            <a
              href={PURCHASES.ebook.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-gold/60 bg-tint-amber px-3 py-2 font-extrabold text-tint-amber-ink hover:brightness-95"
            >
              <BookOpen className="size-4 shrink-0 text-gold-deep" />
              <span>ई-बुक खरेदी करा (₹{PURCHASES.ebook.price})</span>
            </a>
            <a
              href={PURCHASES.ebook.previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-card-line bg-background px-3 py-2 font-bold text-primary hover:bg-muted"
            >
              <BookOpen className="size-4 shrink-0 text-gold-deep" />
              <span data-no-translate>ebook.gavranfarm.in</span>
              <span className="text-[11px] text-muted-foreground">(ई-बुक)</span>
            </a>
            <a
              href={WHATSAPP_PRO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-card-line bg-background px-3 py-2 font-bold text-primary hover:bg-muted"
            >
              <MessageCircle className="size-4 shrink-0 text-whatsapp" />
              <span data-no-translate>+91 9185266472</span>
              <span className="text-[11px] text-muted-foreground">(सपोर्ट)</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {!demo ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setDemoMode(true);
                  closePro();
                  toast.success("Demo Mode सुरू झाला · सराव डेटासह सर्व सुविधा तपासा");
                }}
              >
                <Sparkles className="size-3.5 text-gold-deep" />
                <span>Demo Mode मध्ये तपासा</span>
              </Button>
            ) : (
              <span />
            )}
            <Button type="button" variant="ghost" size="sm" onClick={closePro}>
              नंतर
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
