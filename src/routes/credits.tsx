import { createFileRoute } from "@tanstack/react-router";
import { HandCoins, ShoppingCart, UserPlus } from "lucide-react";
import { CustomerLedgerSection } from "@/components/farm/customer-ledger-section";
import { useForms } from "@/components/farm/forms-context";
import { ProRouteGuard } from "@/components/farm/pro-activation";
import { PageTitle } from "@/components/farm/ui-bits";
import { cashBankBalances, pendingCredit } from "@/lib/farm/calc";
import { fmtRupee } from "@/lib/farm/format";
import { useFarm } from "@/lib/farm/store";

export const Route = createFileRoute("/credits")({
  head: () => ({
    meta: [
      { title: "ग्राहक उधारी | GavRan Farm · Smart Tracker" },
      { name: "description", content: "ग्राहकांकडून येणे बाकी उधारी, बिल आणि जमा रक्कम." },
      { property: "og:title", content: "ग्राहक उधारी | GavRan Farm · Smart Tracker" },
      { property: "og:description", content: "ग्राहकांकडून येणे बाकी उधारी, बिल आणि जमा रक्कम." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CreditsPage,
});

function CreditsPage() {
  const d = useFarm();
  const { open } = useForms();
  const balances = cashBankBalances(d);

  const farmDisplayName = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";

  return (
    <div className="grid w-full min-w-0 gap-5">
      <PageTitle
        title="ग्राहक / उधारी"
        sub={`${farmDisplayName} · प्रत्येक ग्राहकाची एकूण उधारी, वसुली आणि खातेवही`}
      />
      <ProRouteGuard feature="ग्राहक / उधारी">
        <section className="relative overflow-hidden rounded-3xl bg-primary p-3.5 text-primary-foreground shadow-card sm:p-5">
          <div className="corner-blob bg-primary-foreground/10" />
          <p className="relative text-sm text-primary-foreground/80">एकूण येणे बाकी (उधारी)</p>
          <p className="relative mt-1 break-words font-display text-2xl font-bold tabular-nums @sm:text-3xl sm:text-4xl">
            {fmtRupee(pendingCredit(d))}
          </p>
          <p className="relative mt-1 text-xs text-primary-foreground/70">
            {d.customers.length} ग्राहक
          </p>
          <div className="relative mt-3 grid grid-cols-1 gap-2 rounded-2xl bg-primary-foreground/10 p-2.5 text-xs @sm:grid-cols-2">
            <div className="min-w-0">
              <div className="text-primary-foreground/75">रोख शिल्लक</div>
              <div className="break-words font-display text-sm font-bold text-gold tabular-nums sm:text-base">
                {fmtRupee(balances.cashBalance)}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-primary-foreground/75">बँक / UPI शिल्लक</div>
              <div className="break-words font-display text-sm font-bold text-gold tabular-nums sm:text-base">
                {fmtRupee(balances.bankBalance)}
              </div>
            </div>
          </div>
          <div className="relative mt-4 grid grid-cols-1 gap-1.5 @2xs:grid-cols-3 sm:gap-2">
            <button
              type="button"
              onClick={() => open("sale")}
              className="flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 px-1.5 py-2.5 text-center text-[11px] font-semibold leading-tight sm:text-xs"
            >
              <ShoppingCart className="size-5 shrink-0" />
              <span className="break-words">विक्री</span>
            </button>
            <button
              type="button"
              onClick={() => open("payment")}
              className="flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 px-1.5 py-2.5 text-center text-[11px] font-semibold leading-tight sm:text-xs"
            >
              <HandCoins className="size-5 shrink-0" />
              <span className="break-words">उधारी वसुली</span>
            </button>
            <button
              type="button"
              onClick={() => open("customer")}
              className="flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 px-1.5 py-2.5 text-center text-[11px] font-semibold leading-tight sm:text-xs"
            >
              <UserPlus className="size-5 shrink-0" />
              <span className="break-words">ग्राहक</span>
            </button>
          </div>
        </section>

        <CustomerLedgerSection />
      </ProRouteGuard>
    </div>
  );
}
