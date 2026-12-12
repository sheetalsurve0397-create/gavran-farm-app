import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  FileDown,
  HandCoins,
  Receipt,
  ShoppingCart,
  UserPlus,
} from "lucide-react";
import { useEffect, useState } from "react";
import { CustomerLedgerSection } from "@/components/farm/customer-ledger-section";
import { useForms } from "@/components/farm/forms-context";
import { ProRouteGuard } from "@/components/farm/pro-activation";
import { RowActions } from "@/components/farm/row-actions";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import {
  accountingSummary,
  cashBankBalances,
  monthlyFcr,
  pendingCredit,
  pendingPayable,
  supplierLedgers,
} from "@/lib/farm/calc";
import { formatDate, marathiMonth, monthKey } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { monthlyPdf } from "@/lib/farm/pdf";
import { farm, useFarm } from "@/lib/farm/store";
import { SALE_ITEM_LABELS, SALE_ITEM_UNITS } from "@/lib/farm/types";
import { useToday } from "@/lib/farm/use-today";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/accounts")({
  head: () => ({
    meta: [
      { title: "पैसा व हिशोब | GavRan Farm · Smart Tracker" },
      { name: "description", content: "ग्राहक उधारी, पुरवठादार देणी आणि मासिक नफा-तोटा व FCR अहवाल." },
      { property: "og:title", content: "पैसा व हिशोब | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "ग्राहक उधारी, पुरवठादार देणी आणि मासिक नफा-तोटा व FCR अहवाल.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Accounts,
});

function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  const t = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1 + delta, 1));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}`;
}

function Accounts() {
  const d = useFarm();
  const { open } = useForms();
  const today = useToday();
  const lang = useLang();
  const [ym, setYm] = useState("");
  useEffect(() => {
    if (today && !ym) setYm(monthKey(today));
  }, [today, ym]);

  const acc = accountingSummary(d, ym || undefined);
  const fcr = monthlyFcr(d, ym || undefined);
  const cashSales = d.sales
    .filter((s) => !s.customerId)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10);
  const payable = pendingPayable(d);
  const suppliers = supplierLedgers(d).filter((s) => s.due > 0);
  const balances = cashBankBalances(d);

  const farmDisplayName = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";

  return (
    <div className="grid w-full min-w-0 gap-5">
      <PageTitle
        title="पैसा व हिशोब"
        sub={`${farmDisplayName} · रोख/बँक शिल्लक, ग्राहक उधारी, पुरवठादार देणी व मासिक अहवाल`}
      />
      <ProRouteGuard feature="हिशोब">
        <section className="relative overflow-hidden rounded-3xl bg-primary p-3.5 text-primary-foreground shadow-card sm:p-5">
          <div className="corner-blob bg-primary-foreground/10" />
          <div className="relative grid grid-cols-1 gap-3 @sm:grid-cols-2 sm:gap-4">
            <div className="min-w-0">
              <p className="text-xs text-primary-foreground/80 sm:text-sm">ग्राहक उधारी (येणे बाकी)</p>
              <p className="mt-1 break-words font-display text-2xl font-bold tabular-nums sm:text-3xl">
                {fmtRupee(pendingCredit(d))}
              </p>
              <Link
                to="/credits"
                className="mt-1 inline-block text-xs font-semibold text-gold hover:underline"
              >
                {d.customers.length} ग्राहक · उधारी पहा →
              </Link>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-primary-foreground/80 sm:text-sm">
                पुरवठादार देणी (देणे बाकी)
              </p>
              <p className="mt-1 break-words font-display text-2xl font-bold tabular-nums sm:text-3xl">
                {fmtRupee(payable)}
              </p>
              <Link
                to="/suppliers"
                className="mt-1 inline-block text-xs font-semibold text-gold hover:underline"
              >
                पुरवठादार देणी पहा →
              </Link>
            </div>
          </div>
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
          <div className="relative mt-4 grid grid-cols-2 gap-2 @lg:grid-cols-4">
            <button
              type="button"
              onClick={() => open("sale")}
              className="flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 px-2 py-2.5 text-xs font-semibold"
            >
              <ShoppingCart className="size-5 shrink-0" />
              विक्री
            </button>
            <button
              type="button"
              onClick={() => open("payment")}
              className="flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 px-2 py-2.5 text-xs font-semibold"
            >
              <HandCoins className="size-5 shrink-0" />
              जमा
            </button>
            <button
              type="button"
              onClick={() => open("expense")}
              className="flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 px-2 py-2.5 text-xs font-semibold"
            >
              <Receipt className="size-5 shrink-0" />
              खर्च
            </button>
            <button
              type="button"
              onClick={() => open("customer")}
              className="flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 px-2 py-2.5 text-xs font-semibold"
            >
              <UserPlus className="size-5 shrink-0" />
              ग्राहक
            </button>
          </div>
        </section>

        <Panel>
          <SectionHeader
            title="मासिक नफा-तोटा व FCR अहवाल"
            sub={ym ? marathiMonth(ym, lang) : ""}
            right={
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="मागील महिना"
                  className="grid size-8 place-items-center rounded-lg hover:bg-muted"
                  onClick={() => ym && setYm(shiftMonth(ym, -1))}
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="पुढील महिना"
                  className="grid size-8 place-items-center rounded-lg hover:bg-muted"
                  onClick={() => ym && setYm(shiftMonth(ym, 1))}
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            }
          />
          <div className="grid grid-cols-1 gap-2 text-center @sm:grid-cols-3">
            <div className="min-w-0 rounded-2xl bg-tint-green p-2 sm:p-2.5">
              <div className="text-[11px] text-muted-foreground sm:text-xs">एकूण विक्री</div>
              <div className="break-words font-display text-sm font-bold tabular-nums sm:text-base">
                {fmtRupee(acc.revenue)}
              </div>
            </div>
            <div className="min-w-0 rounded-2xl bg-tint-rose p-2 sm:p-2.5">
              <div className="text-[11px] text-muted-foreground sm:text-xs">एकूण खर्च</div>
              <div className="break-words font-display text-sm font-bold tabular-nums sm:text-base">
                {fmtRupee(acc.expenses)}
              </div>
            </div>
            <div className="min-w-0 rounded-2xl bg-tint-amber p-2 sm:p-2.5">
              <div className="text-[11px] text-muted-foreground sm:text-xs">
                {acc.profit >= 0 ? "अंदाजित नफा" : "अंदाजित तोटा"}
              </div>
              <div
                className={cn(
                  "break-words font-display text-sm font-bold tabular-nums sm:text-base",
                  acc.profit < 0 && "text-destructive",
                )}
              >
                {fmtRupee(Math.abs(acc.profit))}
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-2xl border bg-muted/40 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-foreground">FCR अहवाल (खाद्य कार्यक्षमता)</span>
              <span className="font-display text-base font-bold text-primary tabular-nums">
                {fcr.fcr !== null ? fmtNum(fcr.fcr) : "—"}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-1 gap-2 text-center text-xs @sm:grid-cols-3">
              <div className="min-w-0 rounded-xl bg-card p-1.5 sm:p-2">
                <div className="text-muted-foreground">खाद्य वापर</div>
                <div className="font-bold tabular-nums">{fmtKg(fcr.feedUsedKg, lang)}</div>
              </div>
              <div className="min-w-0 rounded-xl bg-card p-1.5 sm:p-2">
                <div className="text-muted-foreground">खाद्य / 12 अंडी</div>
                <div className="font-bold tabular-nums">
                  {fcr.feedPerDozenKg !== null ? fmtKg(fcr.feedPerDozenKg, lang) : "—"}
                </div>
              </div>
              <div className="min-w-0 rounded-xl bg-card p-1.5 sm:p-2">
                <div className="text-muted-foreground">
                  {fcr.meatFcr !== null ? "वजन FCR" : "खाद्य / अंडे"}
                </div>
                <div className="font-bold tabular-nums">
                  {fcr.meatFcr !== null
                    ? fmtNum(fcr.meatFcr)
                    : fcr.feedPerEggG !== null
                      ? `${fmtNum(fcr.feedPerEggG)} ग्रॅम`
                      : "—"}
                </div>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              नोंदवलेल्या विक्री, खर्च व खाद्य आकड्यांवर आधारित हिशोब.
            </p>
          </div>

          <Button
            className="mt-3 w-full"
            variant="soft"
            disabled={!ym}
            onClick={() => void monthlyPdf(d, ym)}
          >
            <FileDown />
            मासिक हिशोब PDF
          </Button>
        </Panel>

        <Panel>
          <SectionHeader
            title="पुरवठादार देणी (देणे बाकी)"
            sub="खाद्य व खर्चाची बाकी देणी"
            right={
              <Button size="sm" variant="soft" onClick={() => open("supplierPayment")}>
                देणे जमा
              </Button>
            }
          />
          {suppliers.length === 0 ? (
            <EmptyNote>कोणत्याही पुरवठादाराचे देणे बाकी नाही.</EmptyNote>
          ) : (
            <ul className="divide-y">
              {suppliers.map((s) => (
                <li
                  key={s.supplier}
                  className="flex flex-wrap items-center justify-between gap-2.5 py-2.5 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{s.supplier}</div>
                    <div className="text-xs text-muted-foreground tabular-nums">
                      एकूण: {fmtRupee(s.total)} · दिले: {fmtRupee(s.paid)}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-display font-bold tabular-nums text-destructive">
                      {fmtRupee(s.due)}
                    </span>
                    <Button
                      size="sm"
                      variant="soft"
                      onClick={() => open("supplierPayment", { supplier: s.supplier })}
                    >
                      रक्कम द्या
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <CustomerLedgerSection />

        <Panel>
          <SectionHeader title="रोख विक्री" sub="ग्राहकाचे नाव न घेतलेली विक्री" />
          {cashSales.length === 0 ? (
            <EmptyNote>रोख विक्री नाही.</EmptyNote>
          ) : (
            <ul className="divide-y">
              {cashSales.map((s) => (
                <li
                  key={s.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">
                      {SALE_ITEM_LABELS[s.item]} {fmtNum(s.qty)} {SALE_ITEM_UNITS[s.item]}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {formatDate(s.date)}
                    </div>
                  </div>
                  <span className="text-sm font-bold tabular-nums">{fmtRupee(s.total)}</span>
                  <div className="col-span-2 flex justify-end">
                    <RowActions
                      onEdit={() => open("sale", { editId: s.id })}
                      onDelete={() => farm.deleteSale(s.id)}
                      confirmText="ही विक्री काढायची?"
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </ProRouteGuard>
    </div>
  );
}
