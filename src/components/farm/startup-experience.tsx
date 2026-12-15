import { useNavigate, useRouterState } from "@tanstack/react-router";
import { BookOpen, ShieldCheck, X } from "lucide-react";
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
    }, 2400);

    const doneTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
      } catch {
        // ignore storage errors
      }
      setSplashPhase("done");
      window.dispatchEvent(new Event("gavranfarm:splash-done"));
    }, 2800);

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
            "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#0A2018] via-[#133B2E] to-[#194B3B] px-6 text-center text-pine-foreground transition-opacity duration-400",
            splashPhase === "fading" ? "pointer-events-none opacity-0" : "opacity-100",
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute size-72 rounded-full bg-[#F2C45A]/15 blur-3xl sm:size-96"
          />

          <div className="relative z-10 flex max-w-sm flex-col items-center animate-rise">
            <div className="relative grid size-24 place-items-center rounded-full border-2 border-[#F2C45A]/85 bg-card p-1.5 shadow-float sm:size-28">
              <img
                src="/logo-mark.png"
                alt="GavRan Farm लोगो"
                width={96}
                height={96}
                className="size-full rounded-full object-contain"
              />
            </div>

            <div
              data-no-translate
              className="mt-5 font-brand text-3xl font-extrabold leading-tight text-white sm:text-4xl"
            >
              GavRan <span className="text-[#F2C45A]">Farm</span>
            </div>

            <p className="mt-1.5 text-sm font-bold text-[#F2C45A] sm:text-base">
              {t(
                "मातीचा सुगंध, तंत्रज्ञानाची साथ",
                "Fragrance of soil, support of technology",
                "मिट्टी की खुशबू, तकनीक का साथ",
              )}
            </p>

            {/* Subtle Loading Bar & Label */}
            <div className="mt-7 w-56 sm:w-64">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div className="h-full w-2/3 animate-[splash-load_2.4s_ease-out_forwards] rounded-full bg-gradient-to-r from-[#F2C45A] via-[#FFE08A] to-[#F2C45A]" />
              </div>
              <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs font-semibold text-white/85">
                <ShieldCheck className="size-3.5 shrink-0 text-[#F2C45A]" aria-hidden="true" />
                <span>
                  {t(
                    "सुरक्षित फार्म लोड होत आहे...",
                    "Loading secure farm...",
                    "सुरक्षित फार्म लोड हो रहा है...",
                  )}
                </span>
              </div>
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
