import { Check, Copy, KeyRound, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { useEffectiveAdmin } from "@/components/farm/pro-activation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { generateActivationCodes } from "@/lib/farm/pro";

function buildWhatsAppMessage(mobile: string, code: string, kind: "monthly" | "yearly"): string {
  const planLabel =
    kind === "yearly" ? "वार्षिक PRO (365 दिवस + ₹99 ई-बुक मोफत)" : "मासिक PRO (30 दिवस)";
  return [
    `नमस्कार! तुमचा GavRan Farm ${planLabel} सक्रिय करण्यासाठी तपशील:`,
    `मोबाईल नंबर: ${mobile}`,
    `Activation Code: ${code}`,
    `ॲप उघडा: https://app.gavranfarm.in`,
  ].join("\n");
}

export function AdminPanelDialog() {
  const admin = useEffectiveAdmin();
  const { adminPanelOpen, secretAdminOpen, closeAdminPanel } = useForms();
  const [customerMobile, setCustomerMobile] = useState("");
  const [copiedKind, setCopiedKind] = useState<"monthly" | "yearly" | null>(null);

  const isOpen = (admin.isAdmin && adminPanelOpen) || secretAdminOpen;
  if (!admin.isAdmin && !secretAdminOpen) return null;

  const generated = generateActivationCodes(customerMobile);

  const copyCode = async (code: string, kind: "monthly" | "yearly", quiet = false) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKind(kind);
      toast.success(`कोड कॉपी केला: ${code}`);
      window.setTimeout(() => {
        setCopiedKind((curr) => (curr === kind ? null : curr));
      }, 2000);
    } catch {
      if (!quiet) toast.error("कॉपी करता आले नाही");
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeAdminPanel();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#133B2E]">
            <KeyRound className="size-5 text-gold-deep" />
            <span>Admin PRO Code Generator</span>
          </DialogTitle>
          <DialogDescription>
            ग्राहकाचा 10 अंकी मोबाईल नंबर टाका आणि मासिक (GF) व वार्षिक (PRO) Activation Codes त्वरित
            तयार करून WhatsApp वर पाठवा.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          {admin.isAdmin && admin.email ? (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-pine/20 bg-tint-green/50 px-3 py-2 text-xs font-bold text-primary">
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <ShieldCheck className="size-4 shrink-0 text-success" />
                <span data-no-translate className="truncate">
                  {admin.email}
                </span>
              </span>
              <span className="shrink-0 rounded-md bg-pine px-2 py-0.5 text-[10px] font-extrabold text-gold">
                Admin
              </span>
            </div>
          ) : null}

          <label className="grid gap-1.5">
            <span className="text-xs font-bold text-foreground">ग्राहकाचा 10 अंकी मोबाईल नंबर</span>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={13}
                autoFocus
                value={customerMobile}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "");
                  const clean =
                    digits.length === 12 && digits.startsWith("91")
                      ? digits.slice(2)
                      : digits.slice(0, 10);
                  setCustomerMobile(clean);
                  setCopiedKind(null);
                }}
                placeholder="उदा. 9876543210"
                className="field pl-9 font-bold tabular-nums"
              />
            </div>
          </label>

          {generated.ok ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-card-line bg-background p-3.5">
                <div className="text-xs font-extrabold text-primary">मासिक PRO (30 दिवस)</div>
                <div className="mt-1 text-[11px] text-muted-foreground">₹99 प्लॅनसाठी कोड</div>
                <div
                  data-no-translate
                  className="mt-2 rounded-xl border border-pine/20 bg-card px-2.5 py-2 text-center font-mono text-base font-extrabold text-primary tabular-nums"
                >
                  {generated.monthlyCode}
                </div>
                <div className="mt-2.5 grid gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void copyCode(generated.monthlyCode, "monthly")}
                    className="w-full bg-pine font-bold text-pine-foreground hover:bg-primary-deep"
                  >
                    {copiedKind === "monthly" ? (
                      <>
                        <Check className="size-3.5 text-gold" />
                        <span>कॉपी केले</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5 text-gold" />
                        <span>कॉपी करा</span>
                      </>
                    )}
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    className="w-full bg-[#1f5a2e] font-bold text-white hover:bg-[#184724]"
                  >
                    <a
                      href={`https://wa.me/91${generated.mobile}?text=${encodeURIComponent(buildWhatsAppMessage(generated.mobile, generated.monthlyCode, "monthly"))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        void copyCode(generated.monthlyCode, "monthly", true);
                      }}
                    >
                      <MessageCircle className="size-3.5 shrink-0" />
                      <span>Copy & Send on WhatsApp</span>
                    </a>
                  </Button>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-gold bg-pine p-3.5 text-pine-foreground">
                <div className="text-xs font-extrabold text-gold">वार्षिक PRO (365 दिवस)</div>
                <div className="mt-1 text-[11px] text-pine-foreground/80">
                  ₹799 + मोफत ई-बुक अनलॉक
                </div>
                <div
                  data-no-translate
                  className="mt-2 rounded-xl border border-gold/40 bg-[#0D2920] px-2.5 py-2 text-center font-mono text-base font-extrabold text-gold tabular-nums"
                >
                  {generated.yearlyCode}
                </div>
                <div className="mt-2.5 grid gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="gold"
                    onClick={() => void copyCode(generated.yearlyCode, "yearly")}
                    className="w-full font-extrabold"
                  >
                    {copiedKind === "yearly" ? (
                      <>
                        <Check className="size-3.5" />
                        <span>कॉपी केले</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        <span>कॉपी करा</span>
                      </>
                    )}
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    className="w-full bg-[#25D366] font-extrabold text-[#0B2214] hover:brightness-95"
                  >
                    <a
                      href={`https://wa.me/91${generated.mobile}?text=${encodeURIComponent(buildWhatsAppMessage(generated.mobile, generated.yearlyCode, "yearly"))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        void copyCode(generated.yearlyCode, "yearly", true);
                      }}
                    >
                      <MessageCircle className="size-3.5 shrink-0" />
                      <span>Copy & Send on WhatsApp</span>
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-card-line bg-muted/40 p-4 text-center text-xs font-semibold text-muted-foreground">
              10 अंकी मोबाईल नंबर पूर्ण टाकताच मासिक (GF) व वार्षिक (PRO) कोड तयार होतील.
            </div>
          )}

          <div className="flex justify-end">
            <Button type="button" variant="outline" size="sm" onClick={closeAdminPanel}>
              बंद करा
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
