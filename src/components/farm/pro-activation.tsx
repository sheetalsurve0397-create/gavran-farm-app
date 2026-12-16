import {
  BookOpen,
  Check,
  CheckCircle2,
  Crown,
  Eye,
  KeyRound,
  Lock,
  Receipt,
  ShieldCheck,
  Sparkles,
  Unlock,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSyncState } from "@/lib/farm/cloud-sync";
import { fmtNum } from "@/lib/farm/format";
import {
  activateWithRazorpayPaymentId,
  resolveEffectiveAdmin,
  toggleAdminLockPreview,
  useAdminState,
  useProState,
  type ProPlanId,
} from "@/lib/farm/pro";
import { setDemoMode, useDemoMode } from "@/lib/farm/store";
import { PURCHASES } from "@/lib/plans";
import { cn } from "@/lib/utils";

const PAYMENT_SUCCESS_TITLE = "अभिनंदन! तुमचा GavRan Farm PRO प्लॅन यशस्वीरीत्या सक्रिय झाला आहे!";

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

function PaymentIdPlanForm({
  onActivated,
  autoFocus = false,
}: {
  onActivated: (plan: ProPlanId) => void;
  autoFocus?: boolean;
}) {
  const [paymentId, setPaymentId] = useState("");
  const [plan, setPlan] = useState<ProPlanId>("yearly");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const res = await activateWithRazorpayPaymentId(paymentId, plan);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      toast.error(res.error);
      return;
    }
    setError("");
    setPaymentId("");
    toast.success(PAYMENT_SUCCESS_TITLE);
    onActivated(plan);
  };

  return (
    <form onSubmit={(e) => void submit(e)} className="grid gap-3">
      <div className="grid gap-1.5">
        <span className="text-xs font-bold text-foreground">तुमचा PRO प्लॅन निवडा</span>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            aria-pressed={plan === "monthly"}
            onClick={() => {
              setPlan("monthly");
              if (error) setError("");
            }}
            className={cn(
              "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-extrabold transition-colors",
              plan === "monthly"
                ? "border-2 border-pine bg-tint-green text-primary"
                : "border-card-line bg-card text-foreground hover:bg-muted/60",
            )}
          >
            <span>₹99 मासिक PRO - 30 दिवस</span>
            {plan === "monthly" ? <Check className="size-4 shrink-0 text-pine" /> : null}
          </button>

          <button
            type="button"
            aria-pressed={plan === "yearly"}
            onClick={() => {
              setPlan("yearly");
              if (error) setError("");
            }}
            className={cn(
              "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-extrabold transition-colors",
              plan === "yearly"
                ? "border-2 border-gold bg-pine text-gold"
                : "border-card-line bg-card text-foreground hover:bg-muted/60",
            )}
          >
            <span>₹799 वार्षिक PRO - 365 दिवस</span>
            {plan === "yearly" ? <Check className="size-4 shrink-0 text-gold" /> : null}
          </button>
        </div>
      </div>

      <label className="grid gap-1.5">
        <span className="text-xs font-bold text-foreground">
          Razorpay Payment ID (उदा. pay_P9x7K2mL8qR1zW)
        </span>
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="relative">
            <Receipt className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              autoFocus={autoFocus}
              value={paymentId}
              onChange={(e) => {
                setPaymentId(e.target.value.replace(/\s/g, ""));
                if (error) setError("");
              }}
              placeholder="pay_P9x7K2mL8qR1zW"
              aria-label="Razorpay Payment ID"
              className="field bg-card pl-9 font-mono font-bold"
            />
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={busy}
            className="bg-pine font-extrabold text-pine-foreground hover:bg-primary-deep"
          >
            <Unlock className="size-4 text-gold" />
            <span>{busy ? "तपासत आहे..." : "PRO सक्रिय करा"}</span>
          </Button>
        </div>
      </label>

      {error ? <p className="text-xs font-semibold text-destructive">{error}</p> : null}
    </form>
  );
}

export function PaymentActivationModal() {
  const { paymentModalOpen, paymentModalFromReturn, closePaymentModal } = useForms();
  const [activatedPlan, setActivatedPlan] = useState<ProPlanId | null>(null);

  const handleClose = () => {
    setActivatedPlan(null);
    closePaymentModal();
  };

  return (
    <Dialog
      open={paymentModalOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent className="rounded-3xl border border-gold/60 bg-card p-5 text-foreground sm:max-w-md">
        {activatedPlan ? (
          <div className="grid gap-4 py-2 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-tint-green text-success">
              <CheckCircle2 className="size-8" />
            </div>
            <DialogHeader className="text-center">
              <DialogTitle className="font-display text-lg font-extrabold leading-snug text-primary sm:text-xl">
                {PAYMENT_SUCCESS_TITLE}
              </DialogTitle>
              <DialogDescription className="mt-1 text-xs font-semibold text-muted-foreground sm:text-sm">
                {activatedPlan === "yearly"
                  ? "तुमचा ₹799 वार्षिक PRO प्लॅन (365 दिवस + ₹99 ई-बुक मोफत) आता सुरू झाला आहे."
                  : "तुमचा ₹99 मासिक PRO प्लॅन (30 दिवस) आता सुरू झाला आहे."}
              </DialogDescription>
            </DialogHeader>
            {activatedPlan === "yearly" ? (
              <Button asChild variant="outline" size="lg" className="w-full font-bold">
                <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer">
                  <BookOpen className="size-4 text-primary" />
                  <span>मोफत ई-बुक वाचा</span>
                </a>
              </Button>
            ) : null}
            <Button
              type="button"
              size="lg"
              onClick={handleClose}
              className="w-full bg-pine font-extrabold text-pine-foreground hover:bg-primary-deep"
            >
              <span>ठीक आहे · ॲप वापरा</span>
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader className="text-left">
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-tint-green px-3 py-1 text-xs font-extrabold text-tint-green-ink">
                <Crown className="size-3.5 text-gold-deep" />
                <span>तत्काळ स्वयंचलित सक्रियता</span>
              </div>
              <DialogTitle className="mt-2 font-display text-lg font-extrabold leading-snug text-primary sm:text-xl">
                {paymentModalFromReturn
                  ? "पेमेंट यशस्वी! तुमचा PRO प्लॅन सक्रिय करा"
                  : "PRO ॲक्टिव्हेट करा (Payment ID टाका)"}
              </DialogTitle>
              <DialogDescription className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                तुमच्या ईमेलवर आलेल्या Razorpay पावतीमधील Payment ID (जो pay_ ने सुरू होतो) खाली टाका आणि
                तुमचा प्लॅन निवडा.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-2">
              <PaymentIdPlanForm autoFocus onActivated={(p) => setActivatedPlan(p)} />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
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
  const [activatedPlan, setActivatedPlan] = useState<ProPlanId | null>(null);

  return (
    <>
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
              PRO ॲक्टिव्हेट करा (Payment ID टाका)
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              तुमच्या ईमेलवर आलेल्या Razorpay पावतीमधील Payment ID (जो pay_ ने सुरू होतो) खाली टाका आणि तुमचा
              प्लॅन निवडा.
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

        <div className="mt-3">
          <PaymentIdPlanForm
            onActivated={(plan) => {
              setActivatedPlan(plan);
            }}
          />
        </div>
      </div>

      <Dialog
        open={activatedPlan !== null}
        onOpenChange={(open) => {
          if (!open) {
            setActivatedPlan(null);
            onActivated?.();
          }
        }}
      >
        <DialogContent className="rounded-3xl border border-gold/60 bg-card p-5 text-center text-foreground sm:max-w-md">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-tint-green text-success">
            <CheckCircle2 className="size-8" />
          </div>
          <DialogHeader className="text-center">
            <DialogTitle className="font-display text-lg font-extrabold leading-snug text-primary sm:text-xl">
              {PAYMENT_SUCCESS_TITLE}
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs font-semibold text-muted-foreground sm:text-sm">
              {activatedPlan === "yearly"
                ? "तुमचा ₹799 वार्षिक PRO प्लॅन (365 दिवस + ₹99 ई-बुक मोफत) आता सुरू झाला आहे."
                : "तुमचा ₹99 मासिक PRO प्लॅन (30 दिवस) आता सुरू झाला आहे."}
            </DialogDescription>
          </DialogHeader>
          <Button
            type="button"
            size="lg"
            onClick={() => {
              setActivatedPlan(null);
              onActivated?.();
            }}
            className="w-full bg-pine font-extrabold text-pine-foreground hover:bg-primary-deep"
          >
            <span>ठीक आहे · ॲप वापरा</span>
          </Button>
        </DialogContent>
      </Dialog>
    </>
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
