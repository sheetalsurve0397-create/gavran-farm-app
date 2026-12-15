import {
  BookOpen,
  CheckCircle2,
  Crown,
  Eye,
  KeyRound,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  Unlock,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { Button } from "@/components/ui/button";
import { useSyncState } from "@/lib/farm/cloud-sync";
import { fmtNum } from "@/lib/farm/format";
import {
  activateProCode,
  resolveEffectiveAdmin,
  toggleAdminLockPreview,
  useAdminState,
  useProState,
} from "@/lib/farm/pro";
import { setDemoMode, useDemoMode } from "@/lib/farm/store";
import { PURCHASES } from "@/lib/plans";
import { cn } from "@/lib/utils";

export function useEffectiveAdmin() {
  const sync = useSyncState();
  const admin = useAdminState();
  return resolveEffectiveAdmin(sync.email, sync.status !== "signed-out", admin);
}

export function useIsProLocked(): boolean {
  const demo = useDemoMode();
  const pro = useProState();
  const admin = useEffectiveAdmin();
  if (admin.isAdmin) {
    return admin.previewCustomerLock;
  }
  return !demo && !pro.active;
}

export function useHasFreeEbook(): boolean {
  const admin = useEffectiveAdmin();
  const pro = useProState();
  if (admin.isAdmin && !admin.previewCustomerLock) return true;
  return pro.active && pro.ebookUnlocked;
}

export function ActivateProBox({
  onActivated,
  compact = false,
}: {
  onActivated?: () => void;
  compact?: boolean;
}) {
  const pro = useProState();
  const admin = useEffectiveAdmin();
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const res = activateProCode(mobile, code);
    if (!res.ok) {
      setError(res.error);
      toast.error(res.error);
      return;
    }
    setError("");
    setMobile("");
    setCode("");
    toast.success(`${res.label} सक्रिय झाले! सर्व कुलूप उघडले आहेत.`);
    onActivated?.();
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-pine/25 bg-tint-green/45",
        compact ? "p-3.5" : "p-4 sm:p-5",
      )}
    >
      <div className="flex items-start gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-pine text-gold">
          <KeyRound className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-sm font-extrabold text-primary sm:text-base">
            पेमेंट केले आहे? PRO सक्रिय करा (Activate PRO)
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            तुमचा 10 अंकी मोबाईल नंबर आणि WhatsApp वरून मिळालेला Activation Code टाका.
          </p>
        </div>
      </div>

      {admin.isAdmin && !admin.previewCustomerLock ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-success/30 bg-card px-3 py-2.5 text-xs font-bold text-tint-green-ink">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-4 shrink-0 text-success" />
            <span>Admin प्रवेश · सर्व PRO सुविधा व मोफत ई-बुक कायमचे खुले आहेत</span>
          </span>
          <a
            href={PURCHASES.ebook.previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-pine px-2.5 py-1 text-[11px] font-extrabold text-gold hover:bg-primary-deep"
          >
            <BookOpen className="size-3.5" />
            <span>मोफत ई-बुक वाचा</span>
          </a>
        </div>
      ) : pro.active ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-success/30 bg-card px-3 py-2.5 text-xs font-bold text-tint-green-ink">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="size-4 shrink-0 text-success" />
            <span>
              PRO सक्रिय ({pro.plan === "yearly" ? "वार्षिक PRO + मोफत ई-बुक" : "मासिक PRO"}) · वैधता
              शिल्लक {fmtNum(pro.daysRemaining)} दिवस
            </span>
          </span>
          {pro.ebookUnlocked ? (
            <a
              href={PURCHASES.ebook.previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-pine px-2.5 py-1 text-[11px] font-extrabold text-gold hover:bg-primary-deep"
            >
              <BookOpen className="size-3.5" />
              <span>मोफत ई-बुक वाचा</span>
            </a>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={submit} className="mt-3 grid gap-2">
        <div className="relative">
          <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={mobile}
            onChange={(e) => {
              const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
              setMobile(digitsOnly);
              if (error) setError("");
            }}
            placeholder="तुमचा मोबाईल नंबर टाका"
            aria-label="तुमचा मोबाईल नंबर टाका"
            className="field bg-card pl-9 font-bold tabular-nums"
          />
        </div>

        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
          <input
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              if (error) setError("");
            }}
            placeholder="ACTIVATION CODE टाका"
            aria-label="ACTIVATION CODE टाका"
            className="field bg-card font-bold"
          />
          <Button
            type="submit"
            size="lg"
            className="bg-pine font-extrabold text-pine-foreground hover:bg-primary-deep"
          >
            <Unlock className="size-4 text-gold" />
            <span>अ‍ॅप अनलॉक करा</span>
          </Button>
        </div>
      </form>

      {error ? <p className="mt-1.5 text-xs font-semibold text-destructive">{error}</p> : null}
    </div>
  );
}

export function ProStatusBadge() {
  const pro = useProState();
  const sync = useSyncState();
  const admin = useEffectiveAdmin();
  const demo = useDemoMode();
  const { openPro } = useForms();

  if (admin.isAdmin) {
    return (
      <div
        className={cn(
          "mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-bold",
          admin.previewCustomerLock
            ? "border-gold/65 bg-tint-amber text-tint-amber-ink"
            : "border-gold/50 bg-pine text-pine-foreground",
        )}
      >
        <span className="inline-flex items-center gap-2">
          {admin.previewCustomerLock ? (
            <Eye className="size-4 shrink-0 text-gold-deep" />
          ) : (
            <ShieldCheck className="size-4 shrink-0 text-gold" />
          )}
          <span>
            {admin.previewCustomerLock
              ? "ग्राहक लॉक तपासा (Lock Preview) चालू आहे"
              : "Admin Owner · कायमस्वरूपी PRO व मोफत ई-बुक खुला"}
          </span>
        </span>
        <button
          type="button"
          onClick={() => toggleAdminLockPreview(sync.email)}
          className={cn(
            "rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors",
            admin.previewCustomerLock
              ? "bg-pine text-gold hover:bg-primary-deep"
              : "bg-gold text-gold-foreground hover:brightness-95",
          )}
        >
          {admin.previewCustomerLock ? "Admin: PRO उघडा" : "ग्राहक लॉक तपासा"}
        </button>
      </div>
    );
  }

  if (pro.active) {
    return (
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-gold/50 bg-pine px-3.5 py-2.5 text-xs font-bold text-pine-foreground">
        <span className="inline-flex items-center gap-2">
          <Crown className="size-4 shrink-0 text-gold" />
          <span>
            PRO सक्रिय · वैधता शिल्लक {fmtNum(pro.daysRemaining)} दिवस (
            {pro.plan === "yearly" ? "वार्षिक PRO + मोफत ई-बुक" : "मासिक PRO"})
          </span>
        </span>
      </div>
    );
  }

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-gold/50 bg-tint-amber px-3.5 py-2.5 text-xs font-bold text-tint-amber-ink">
      <button
        type="button"
        onClick={() => openPro({ locked: !demo })}
        className="inline-flex min-w-0 items-center gap-2 text-left hover:underline"
      >
        <Lock className="size-4 shrink-0 text-gold-deep" />
        <span className="min-w-0 break-words">
          {demo
            ? "Demo Mode चालू · ₹99/महिना व ₹799/वर्ष + मोफत ई-बुक"
            : "₹99/महिना व ₹799/वर्ष + मोफत ई-बुक · Free vs PRO पहा"}
        </span>
      </button>
      <button
        type="button"
        onClick={() => openPro({ locked: !demo })}
        className="shrink-0 rounded-lg bg-pine px-2.5 py-1 text-[11px] font-extrabold text-gold hover:bg-primary-deep"
      >
        PRO घ्या
      </button>
    </div>
  );
}

export function ProRouteGuard({ feature, children }: { feature: string; children: ReactNode }) {
  const locked = useIsProLocked();
  const { openPro } = useForms();

  if (!locked) return <>{children}</>;

  return (
    <div className="grid gap-4">
      <section className="rounded-3xl border-2 border-gold/60 bg-pine p-5 text-pine-foreground shadow-card sm:p-7">
        <div className="inline-flex items-center gap-2 rounded-xl bg-gold/20 px-3 py-1.5 text-xs font-extrabold text-gold">
          <Lock className="size-4" />
          <span>PRO सुविधा लॉक आहे · {feature}</span>
        </div>
        <h1 className="mt-3 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
          ही सुविधा फक्त GavRan Farm PRO सदस्यांसाठी आहे
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-pine-foreground/90">
          तुमचा खरा फार्म डेटा सुरक्षित ठेवण्यासाठी प्लॅन निवडा: मासिक PRO (₹99/महिना) किंवा वार्षिक PRO
          (₹799/वर्ष + मोफत ई-बुक).
        </p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Button
            type="button"
            variant="gold"
            size="lg"
            onClick={() => openPro({ locked: true, feature })}
            className="font-extrabold"
          >
            <Crown className="size-4" />
            <span>PRO प्लॅन निवडा / कोड टाका</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => {
              setDemoMode(true);
              toast.success("Demo Mode सुरू झाला · सराव डेटासह सर्व सुविधा उघड्या आहेत");
            }}
            className="border-white/25 bg-white/10 text-pine-foreground hover:bg-white/20 hover:text-pine-foreground"
          >
            <Sparkles className="size-4 text-gold" />
            <span>Demo Mode मध्ये तपासा</span>
          </Button>
        </div>
      </section>

      <ActivateProBox />
    </div>
  );
}
