import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Egg,
  HelpCircle,
  Layers,
  LogIn,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import hensBannerImg from "@/assets/images/gavran_farm_hens_banner_1796918114620.jpg";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { clearAdminOwner, isAdminEmail, loginAdminOwner } from "@/lib/farm/pro";
import { setDemoMode } from "@/lib/farm/store";
import { useT, useTranslationReady } from "@/lib/i18n";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "फार्म लॉगिन | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content: "GavRan Farm Smart Tracker लॉगिन: पक्षी व्यवस्थापन, अंडी व खाद्य, आणि पैशांचा हिशोब.",
      },
      { property: "og:title", content: "फार्म लॉगिन | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "GavRan Farm Smart Tracker लॉगिन: पक्षी व्यवस्थापन, अंडी व खाद्य, आणि पैशांचा हिशोब.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

const GOOGLE_G = (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

const HELP_STEPS = [
  {
    title: "1. Google ने सुरक्षित लॉगिन करा",
    desc: "तुमचा फार्म डेटा सुरक्षित क्लाउडमध्ये जतन ठेवण्यासाठी Google खात्याने लॉगिन करा.",
  },
  {
    title: "2. किंवा Demo Mode मध्ये सराव करा",
    desc: "लॉगिन न करता नमुना फार्मवर बॅचेस, अंडी उत्पादन, खाद्य आणि विक्रीची सवय करून पहा.",
  },
  {
    title: "3. रोजची नोंद आणि लसीकरण",
    desc: "दररोज अंडी, खाद्य, खर्च आणि उधारी भरताच नफा-तोटा व लसीकरणाच्या आठवणी आपोआप दिसतात.",
  },
  {
    title: "4. WhatsApp मदत",
    desc: "लॉगिन किंवा PRO कोडबद्दल कोणतीही अडचण आल्यास +91 9185266472 वर थेट संपर्क साधा.",
  },
] as const;

function AuthPage() {
  useTranslationReady();
  const t = useT();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPasscode, setAdminPasscode] = useState("");
  const [adminError, setAdminError] = useState("");

  useEffect(() => {
    const go = (signedEmail?: string | null) => {
      setDemoMode(false);
      if (!isAdminEmail(signedEmail)) {
        clearAdminOwner();
      }
      const next = sessionStorage.getItem("gavranfarm:after-login");
      sessionStorage.removeItem("gavranfarm:after-login");
      navigate({
        to: next === "/plans" ? "/plans" : next === "/more" ? "/more" : "/",
        replace: true,
      });
    };
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) go(data.session.user.email);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) go(session.user.email);
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const oauth = async () => {
    const r = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (r.error) {
      toast.error(t("लॉगिन झाले नाही. पुन्हा प्रयत्न करा.", "Sign-in failed. Please try again."));
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) toast.error(t("ईमेल किंवा पासवर्ड चुकीचा आहे.", "Wrong email or password."));
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) toast.error(error.message);
        else if (!data.session) {
          toast.success(
            t(
              "ईमेलमधील लिंक दाबून खाते पक्के करा.",
              "Open the link in your email to confirm your account.",
            ),
          );
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const startDemo = () => {
    clearAdminOwner();
    setDemoMode(true);
    toast.success("Demo Mode सुरू झाला · सराव डेटा लोड केला आहे");
    navigate({ to: "/" });
  };

  const submitAdminLogin = (e: FormEvent) => {
    e.preventDefault();
    const res = loginAdminOwner(adminEmail, adminPasscode);
    if (!res.ok) {
      setAdminError(res.error);
      toast.error(res.error);
      return;
    }
    setDemoMode(false);
    setAdminError("");
    setAdminEmail("");
    setAdminPasscode("");
    setAdminOpen(false);
    toast.success("Admin Owner लॉगिन झाले · कायमस्वरूपी PRO व मोफत ई-बुक सक्रिय!");
    navigate({ to: "/", replace: true });
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-background text-foreground">
      {/* 1. वरचा बॅनर: शेतातील पोल्ट्री शेड आणि कोंबड्यांचा गडद जंगल-हिरव्या छटेतील (#133B2E) फोटो बॅनर */}
      <header className="relative w-full overflow-hidden bg-[#133B2E] text-white">
        <img
          src={hensBannerImg}
          alt="शेतातील पोल्ट्री शेड आणि गावरान कोंबड्या"
          referrerPolicy="no-referrer"
          className="absolute inset-0 size-full object-cover object-center opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0C261D]/82 via-[#133B2E]/84 to-[#133B2E]/96"
        />

        <div className="relative z-10 mx-auto max-w-5xl px-4 pb-12 pt-5 sm:px-6 sm:pb-24 sm:pt-10">
          <div className="max-w-2xl">
            {/* डावीकडे गोल "GavRan Farm · FARM SMART PRO" लोगो */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <img
                src="/logo-mark.png"
                alt="GavRan Farm लोगो"
                referrerPolicy="no-referrer"
                className="size-10 shrink-0 rounded-full border-2 border-[#F2C45A]/75 bg-card shadow-sm sm:size-12"
              />
              <div data-no-translate className="min-w-0">
                <div className="font-brand text-sm font-extrabold leading-tight sm:text-lg">
                  <span className="text-white">GavRan Farm</span>{" "}
                  <span className="text-[#F2C45A]">· FARM SMART PRO</span>
                </div>
                <div className="text-[10px] font-bold tracking-wider text-white/80 uppercase sm:text-[11px]">
                  YOUR FARM, YOUR CONTROL
                </div>
              </div>
            </div>

            {/* मोठे शीर्षक आणि उपओळ */}
            <h1 className="mt-3.5 font-display text-2xl font-extrabold leading-tight text-white sm:mt-5 sm:text-4xl">
              तुमच्या फार्मचा <span className="text-[#F2C45A]">स्मार्ट हिशोब.</span>
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-white/88 sm:mt-2.5 sm:text-base">
              पक्षी, अंडी, खाद्य, विक्री आणि खर्च — फार्मचे प्रत्येक महत्त्वाचे तपशील एका सुरक्षित मराठी ॲपमध्ये.
            </p>
          </div>
        </div>
      </header>

      {/* 2 & 3. मध्यभागी बॅनरवर थोडेसे वर आलेले पांढरे गोलाकार कार्ड */}
      <main className="relative z-20 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-between px-4 pb-20 sm:px-6 sm:pb-10">
        <div className="-mt-8 mx-auto w-full max-w-[460px] animate-rise sm:-mt-16">
          <section className="rounded-3xl border border-card-line bg-card px-4 pb-5 pt-5 shadow-float sm:px-7 sm:pb-7 sm:pt-7">
            {/* वर गोल GavRan Farm लोगो व "FARM SMART PRO" नाव */}
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo-mark.png"
                  alt="GavRan Farm लोगो"
                  referrerPolicy="no-referrer"
                  className="size-11 shrink-0 rounded-full border border-[#F2C45A]/70 bg-card shadow-xs"
                />
                <div data-no-translate className="text-left">
                  <div className="font-brand text-base font-extrabold leading-tight text-[#133B2E]">
                    GavRan <span className="text-[#D9A126]">Farm</span>
                  </div>
                  <div className="text-[11px] font-extrabold tracking-wider text-[#133B2E]/75 uppercase">
                    FARM SMART PRO
                  </div>
                </div>
              </div>

              {/* हलक्या पिवळ्या पिल-बॅजमध्ये "सोपे · स्मार्ट · मराठी" */}
              <div className="mt-3.5 inline-flex items-center rounded-full border border-[#F2C45A]/55 bg-[#FEF7E0] px-3.5 py-1 text-xs font-bold text-[#7A530B]">
                सोपे · स्मार्ट · मराठी
              </div>

              <h2 className="mt-3 font-display text-2xl font-extrabold text-[#133B2E]">
                तुमचा फार्म, तुमच्या हातात
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                तुमच्या अंडी, पक्षी, खाद्य आणि पैशांच्या नोंदी एकाच सुरक्षित ठिकाणी.
              </p>
            </div>

            {/* 3. बटणे */}
            <div className="mt-5 grid gap-3">
              <button
                type="button"
                onClick={() => oauth()}
                className="flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#F2C45A] via-[#F7D174] to-[#E6B138] px-4 py-3 text-sm font-extrabold text-[#133B2E] shadow-card transition-transform hover:brightness-[0.98] active:scale-[0.99]"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white shadow-xs">
                  {GOOGLE_G}
                </span>
                <span>Google ने सुरक्षित लॉगिन करा</span>
              </button>

              <Button
                type="button"
                variant="outline"
                onClick={startDemo}
                className="h-12 w-full rounded-2xl border-2 border-[#133B2E]/20 bg-background font-bold text-[#133B2E] hover:bg-tint-green"
              >
                <Sparkles className="size-4 text-gold-deep" />
                <span>Demo Mode (सराव करा)</span>
              </Button>
            </div>

            {/* ३ छोटे टॅग्स */}
            <div className="mt-5 grid grid-cols-3 gap-1.5 sm:gap-2">
              <div className="flex flex-col items-center gap-1 rounded-xl border border-card-line bg-background px-1.5 py-2 text-center sm:px-2 sm:py-2.5">
                <Layers className="size-4 text-[#133B2E]" />
                <span className="text-[10.5px] font-bold leading-tight text-foreground sm:text-[11px]">
                  पक्षी व्यवस्थापन
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 rounded-xl border border-card-line bg-background px-1.5 py-2 text-center sm:px-2 sm:py-2.5">
                <Egg className="size-4 text-gold-deep" />
                <span className="text-[10.5px] font-bold leading-tight text-foreground sm:text-[11px]">
                  अंडी व खाद्य
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 rounded-xl border border-card-line bg-background px-1.5 py-2 text-center sm:px-2 sm:py-2.5">
                <Wallet className="size-4 text-tint-green-ink" />
                <span className="text-[10.5px] font-bold leading-tight text-foreground sm:text-[11px]">
                  पैशांचा हिशोब
                </span>
              </div>
            </div>

            {/* Collapsible Email Sign-In */}
            <div className="mt-5 border-t pt-4">
              <button
                type="button"
                onClick={() => setShowEmail((v) => !v)}
                className="flex min-h-[36px] w-full items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
              >
                <span>{t("किंवा ईमेलने लॉगिन करा", "Or sign in with email")}</span>
                {showEmail ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
              </button>

              {showEmail ? (
                <div className="mt-3 grid gap-3">
                  <form onSubmit={onSubmit} className="grid gap-3">
                    <label className="grid gap-1.5">
                      <span className="text-sm font-semibold">{t("ईमेल", "Email")}</span>
                      <input
                        className="field"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </label>
                    <label className="grid gap-1.5">
                      <span className="text-sm font-semibold">{t("पासवर्ड", "Password")}</span>
                      <input
                        className="field"
                        type="password"
                        required
                        minLength={6}
                        autoComplete={mode === "in" ? "current-password" : "new-password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </label>
                    <Button type="submit" className="h-11" disabled={busy}>
                      <LogIn />
                      {mode === "in"
                        ? t("लॉगिन करा", "Sign in")
                        : t("नवीन खाते बनवा", "Create account")}
                    </Button>
                  </form>
                  <button
                    type="button"
                    className="w-full text-center text-sm font-semibold text-primary"
                    onClick={() => setMode(mode === "in" ? "up" : "in")}
                  >
                    {mode === "in"
                      ? t("पहिल्यांदा? नवीन खाते बनवा", "First time? Create an account")
                      : t("आधीच खाते आहे? लॉगिन करा", "Already have an account? Sign in")}
                  </button>
                </div>
              ) : null}
            </div>
          </section>
        </div>

        {/* 4. तळाचा भाग: डावीकडे "← GavRan Farm वेबसाइट" लिंक आणि "Owner / Admin प्रवेश" */}
        <footer className="mt-7 flex flex-col items-start gap-1 text-left sm:pr-48">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link
              to="/site"
              className="inline-flex min-h-[36px] items-center text-sm font-extrabold text-[#133B2E] hover:underline"
            >
              ← GavRan Farm वेबसाइट
            </Link>
            <button
              type="button"
              onClick={() => {
                setAdminEmail("");
                setAdminPasscode("");
                setAdminError("");
                setAdminOpen(true);
              }}
              className="inline-flex min-h-[32px] items-center gap-1 text-[11px] font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-[#133B2E] hover:underline"
            >
              <ShieldCheck className="size-3.5" />
              <span>Owner / Admin प्रवेश</span>
            </button>
          </div>
          <p className="text-xs font-medium text-muted-foreground">
            GavRan Farm · फार्मचा संपूर्ण हिशोब, एका ठिकाणी
          </p>
        </footer>
      </main>

      {/* उजव्या कोपऱ्यात खाली गडद हिरवं "वापरण्याची मदत" बटण */}
      <button
        type="button"
        onClick={() => setHelpOpen(true)}
        className="fixed bottom-4 right-4 z-30 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#133B2E] px-4 py-2.5 text-xs font-extrabold text-white shadow-float transition-transform hover:bg-[#0D2920] active:scale-95 sm:bottom-6 sm:right-6 sm:text-sm"
      >
        <HelpCircle className="size-4 shrink-0 text-[#F2C45A]" />
        <span>वापरण्याची मदत</span>
      </button>

      {/* Owner / Admin Passcode Dialog */}
      <Dialog open={adminOpen} onOpenChange={setAdminOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#133B2E]">
              <ShieldCheck className="size-5 text-gold-deep" />
              <span>Owner / Admin प्रवेश</span>
            </DialogTitle>
            <DialogDescription>
              केवळ अधिकृत Admin ईमेल व Admin कोड टाकून प्रवेश करा (किंवा वर थेट अधिकृत Google खात्याने लॉगिन
              करा).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submitAdminLogin} className="grid gap-3">
            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-foreground">अधिकृत Admin ईमेल</span>
              <input
                type="email"
                autoFocus
                required
                value={adminEmail}
                onChange={(e) => {
                  setAdminEmail(e.target.value);
                  if (adminError) setAdminError("");
                }}
                placeholder="admin@gmail.com"
                aria-label="अधिकृत Admin ईमेल"
                className="field font-semibold"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-xs font-bold text-foreground">Admin कोड</span>
              <input
                type="password"
                required
                value={adminPasscode}
                onChange={(e) => {
                  setAdminPasscode(e.target.value.toUpperCase());
                  if (adminError) setAdminError("");
                }}
                placeholder="Admin कोड टाका"
                aria-label="Admin कोड"
                className="field font-bold"
              />
            </label>
            {adminError ? (
              <p className="text-xs font-semibold text-destructive">{adminError}</p>
            ) : null}
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setAdminOpen(false)}>
                रद्द
              </Button>
              <Button
                type="submit"
                className="bg-[#133B2E] font-extrabold text-white hover:bg-[#0D2920]"
              >
                <ShieldCheck className="size-4 text-[#F2C45A]" />
                <span>Admin लॉगिन करा</span>
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* वापरण्याची मदत Dialog */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#133B2E]">
              <BookOpen className="size-5 text-gold-deep" />
              <span>वापरण्याची मदत</span>
            </DialogTitle>
            <DialogDescription>
              GavRan Farm Smart Tracker वापरण्याची सोपी मार्गदर्शिका व थेट मदत
            </DialogDescription>
          </DialogHeader>

          <ol className="grid gap-2.5">
            {HELP_STEPS.map((step) => (
              <li
                key={step.title}
                className="rounded-2xl border border-card-line bg-background p-3"
              >
                <div className="text-sm font-bold text-[#133B2E]">{step.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{step.desc}</p>
              </li>
            ))}
          </ol>

          <div className="grid gap-2 pt-1 sm:grid-cols-2">
            <Button asChild variant="outline" className="font-bold text-[#133B2E]">
              <Link to="/demo" onClick={() => setHelpOpen(false)}>
                <Sparkles className="size-4 text-gold-deep" />
                <span>सराव डेमो पहा</span>
              </Link>
            </Button>
            <Button asChild className="bg-whatsapp font-bold text-white hover:brightness-95">
              <a
                href="https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20%E0%A4%B2%E0%A5%89%E0%A4%97%E0%A4%BF%E0%A4%A8%20%E0%A4%B5%20%E0%A5%B2%E0%A4%AA%20%E0%A4%B5%E0%A4%BE%E0%A4%AA%E0%A4%B0%E0%A4%A3%E0%A5%8D%E0%A4%AF%E0%A4%BE%E0%A4%AC%E0%A4%BE%E0%A4%AC%E0%A4%A4%20%E0%A4%AE%E0%A4%A6%E0%A4%A4%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87."
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="size-4" />
                <span>WhatsApp मदत</span>
              </a>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
