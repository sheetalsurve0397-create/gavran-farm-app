import { useNavigate, useRouterState } from "@tanstack/react-router";
import { BookOpen, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const SPLASH_SESSION_KEY = "gavranfarm:splash-seen";
export const ONBOARDING_LOCAL_KEY = "gavranfarm:onboarding-seen";

const ONBOARDING_STEPS = [
  "Google ने लॉगिन करा",
  "फार्मचा प्रकार निवडा (अंडी / मांस / हॅचरी / मिश्रित)",
  "फार्मची माहिती आणि पहिली बॅच / पक्षी नोंदवा",
  "आजची अंडी, खाद्य, खर्च किंवा विक्री भरा",
  "Dashboard मधील नोंदी व रिपोर्ट पहा",
] as const;

type SplashPhase = "idle" | "visible" | "fading" | "done";

function isAppShellRoute(pathname: string): boolean {
  return (
    pathname !== "/site" &&
    pathname !== "/about" &&
    pathname !== "/privacy" &&
    pathname !== "/terms" &&
    pathname !== "/auth"
  );
}

function BotanicalCornerAccent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 220"
      fill="none"
      className={cn("pointer-events-none select-none", className)}
    >
      <path
        d="M210 12C155 18 112 52 92 104C138 98 182 68 210 12Z"
        fill="url(#leaf-gold)"
        fillOpacity="0.22"
      />
      <path
        d="M210 12C168 48 134 78 92 104"
        stroke="#F4C95D"
        strokeOpacity="0.34"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M196 92C146 84 106 104 76 144C122 152 168 134 196 92Z"
        fill="url(#leaf-emerald)"
        fillOpacity="0.36"
      />
      <path
        d="M196 92C156 112 118 128 76 144"
        stroke="#F4C95D"
        strokeOpacity="0.24"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M128 8C96 34 78 68 82 106C112 84 128 48 128 8Z"
        fill="url(#leaf-emerald)"
        fillOpacity="0.28"
      />
      <defs>
        <linearGradient
          id="leaf-gold"
          x1="92"
          y1="12"
          x2="210"
          y2="104"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#F4C95D" />
          <stop offset="1" stopColor="#2D7350" />
        </linearGradient>
        <linearGradient
          id="leaf-emerald"
          x1="76"
          y1="8"
          x2="196"
          y2="144"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#2E7D54" />
          <stop offset="1" stopColor="#0E2B1D" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function StartupExperience() {
  const t = useT();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const inAppShell = isAppShellRoute(pathname);

  const [splashPhase, setSplashPhase] = useState<SplashPhase>("idle");
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!inAppShell) {
      setSplashPhase("done");
      return;
    }

    let seenSplash = false;
    try {
      seenSplash = window.sessionStorage.getItem(SPLASH_SESSION_KEY) === "1";
    } catch {
      seenSplash = true;
    }

    if (seenSplash) {
      setSplashPhase("done");
      return;
    }

    setSplashPhase("visible");

    const fadeTimer = window.setTimeout(() => {
      setSplashPhase("fading");
    }, 1500);

    const doneTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
      } catch {
        // ignore storage errors
      }
      setSplashPhase("done");
      window.dispatchEvent(new Event("gavranfarm:splash-done"));
    }, 1850);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [inAppShell]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!inAppShell || splashPhase !== "done" || pathname === "/guide") return;

    try {
      if (window.localStorage.getItem(ONBOARDING_LOCAL_KEY) !== "1") {
        setOnboardingOpen(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [inAppShell, pathname, splashPhase]);

  const dismissOnboarding = (goToGuide = false) => {
    try {
      window.localStorage.setItem(ONBOARDING_LOCAL_KEY, "1");
    } catch {
      // ignore storage errors
    }
    setOnboardingOpen(false);
    if (goToGuide) {
      navigate({ to: "/guide" });
    } else {
      window.dispatchEvent(new Event("gavranfarm:onboarding-closed"));
    }
  };

  return (
    <>
      {splashPhase === "visible" || splashPhase === "fading" ? (
        <div
          role="status"
          aria-live="polite"
          aria-label="GavRan Farm"
          className={cn(
            "fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden bg-[radial-gradient(ellipse_at_center,_#1B4D35_0%,_#123825_50%,_#0E2B1D_100%)] px-6 py-10 text-center text-[#F7F5EE] transition-opacity duration-[350ms] safe-bottom sm:py-12",
            splashPhase === "fading" ? "pointer-events-none opacity-0" : "opacity-100",
          )}
        >
          {/* Subtle Botanical Leaf Accents in Top-Right and Bottom-Left Corners */}
          <BotanicalCornerAccent className="absolute -top-3 -right-3 size-48 opacity-90 sm:size-64" />
          <BotanicalCornerAccent className="absolute -bottom-3 -left-3 size-48 rotate-180 opacity-90 sm:size-64" />

          {/* Top spacer for balanced vertical centering */}
          <div aria-hidden="true" className="h-4 sm:h-6" />

          {/* Centerpiece Logo & Brand Headlines */}
          <div className="relative z-10 flex max-w-md flex-col items-center animate-rise">
            <div className="relative flex items-center justify-center">
              {/* Soft Radial Light Burst Behind Logo */}
              <div
                aria-hidden="true"
                className="splash-motion-target pointer-events-none absolute size-52 rounded-full bg-[radial-gradient(circle,_rgba(244,201,93,0.34)_0%,_rgba(244,201,93,0.12)_45%,_transparent_72%)] blur-xl animate-[splash-glow_2.2s_ease-in-out_infinite] sm:size-64"
              />
              {/* Glowing Golden Ring */}
              <div className="relative grid size-28 place-items-center rounded-full border-2 border-[#F4C95D] bg-[#0E2B1D]/75 p-1.5 shadow-[0_0_32px_rgba(244,201,93,0.42),inset_0_0_16px_rgba(244,201,93,0.22)] sm:size-32">
                <div className="grid size-full place-items-center overflow-hidden rounded-full bg-white p-0.5 ring-1 ring-[#F4C95D]/40">
                  <img
                    src="/logo-mark.png"
                    alt="GavRan Farm · Desi • Fresh • Healthy"
                    width={120}
                    height={120}
                    className="size-full rounded-full object-contain"
                  />
                </div>
              </div>
            </div>

            <h1 className="mt-6 font-display text-2xl font-extrabold leading-snug text-[#F4C95D] sm:text-3xl">
              {t(
                "गावरान कोंबडी पालन व विक्री",
                "Desi Poultry Farming & Sales",
                "देसी मुर्गी पालन और बिक्री",
              )}
            </h1>

            <p className="mt-2 text-sm font-semibold text-[#F7F5EE]/95 sm:text-base">
              {t(
                "मातीचा सुगंध, तंत्रज्ञानाची साथ",
                "Fragrance of soil, support of technology",
                "मिट्टी की खुशबू, तकनीक का साथ",
              )}
            </p>
          </div>

          {/* Bottom Loader: Golden-Bordered Progress Bar & Pulsing Dots */}
          <div className="relative z-10 flex w-full max-w-[16rem] flex-col items-center pb-2 sm:max-w-xs">
            <div className="h-2.5 w-full overflow-hidden rounded-full border border-[#F4C95D]/80 bg-[#091D13]/85 p-0.5 shadow-[0_0_16px_rgba(244,201,93,0.18)]">
              <div className="h-full w-full origin-left animate-[splash-load_1.5s_cubic-bezier(0.22,1,0.36,1)_forwards] rounded-full bg-gradient-to-r from-[#D9A738] via-[#F4C95D] to-[#FFE79E]" />
            </div>

            <p className="mt-3 text-xs font-semibold text-[#F7F5EE]/90 sm:text-sm">
              {t("ॲप सुरू होत आहे...", "Starting app...", "ऐप शुरू हो रहा है...")}
            </p>

            <div aria-hidden="true" className="mt-2 flex items-center justify-center gap-1.5">
              <span className="splash-motion-target size-1.5 rounded-full bg-[#F4C95D] animate-[splash-dot_1.2s_ease-in-out_infinite]" />
              <span className="splash-motion-target size-1.5 rounded-full bg-[#F4C95D] animate-[splash-dot_1.2s_ease-in-out_180ms_infinite]" />
              <span className="splash-motion-target size-1.5 rounded-full bg-[#F4C95D] animate-[splash-dot_1.2s_ease-in-out_360ms_infinite]" />
            </div>
          </div>
        </div>
      ) : null}

      {/* First-Time Onboarding Modal */}
      <Dialog
        open={onboardingOpen}
        onOpenChange={(open) => {
          if (!open) dismissOnboarding(false);
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl border border-card-line bg-card p-5 text-foreground sm:max-w-md">
          <DialogHeader className="text-left">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-tint-amber px-3 py-1 text-xs font-extrabold text-tint-amber-ink">
              <span aria-hidden="true">📘</span>
              <span>सुरुवातीची ओळख</span>
            </div>
            <DialogTitle className="mt-2 font-display text-xl font-extrabold leading-snug text-primary sm:text-2xl">
              GavRan Farm वापरण्याची सोपी पद्धत
            </DialogTitle>
            <DialogDescription className="text-sm font-semibold text-muted-foreground">
              पहिल्या दिवशी या ५ पायऱ्या करा:
            </DialogDescription>
          </DialogHeader>

          <ol className="mt-1 grid gap-2.5">
            {ONBOARDING_STEPS.map((step, idx) => (
              <li
                key={step}
                className="flex items-start gap-3 rounded-2xl border border-card-line bg-background p-3"
              >
                <span
                  data-no-translate
                  className="grid size-7 shrink-0 place-items-center rounded-xl bg-pine font-display text-xs font-extrabold text-gold tabular-nums"
                >
                  {idx + 1}
                </span>
                <span className="pt-0.5 text-sm font-bold leading-snug text-foreground">
                  {step}
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Button
              type="button"
              size="lg"
              onClick={() => dismissOnboarding(true)}
              className="min-h-[44px] bg-pine font-extrabold text-pine-foreground hover:bg-primary-deep"
            >
              <BookOpen className="size-4 text-gold" />
              <span>पूर्ण मार्गदर्शिका</span>
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={() => dismissOnboarding(false)}
              className="min-h-[44px] font-bold"
            >
              <X className="size-4" />
              <span>बंद करा</span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
