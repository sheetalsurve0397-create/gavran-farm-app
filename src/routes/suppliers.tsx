import { createFileRoute, Link } from "@tanstack/react-router";
import { HandCoins, Plus, Receipt, ShoppingBag, Wheat } from "lucide-react";
import { useForms } from "@/components/farm/forms-context";
import { ProRouteGuard } from "@/components/farm/pro-activation";
import { RowActions } from "@/components/farm/row-actions";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { pendingPayable, supplierLedgers } from "@/lib/farm/calc";
import { formatDate } from "@/lib/farm/dates";
import { fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/suppliers")({
  head: () => ({
    meta: [
      { title: "पुरवठादार देणी | GavRan Farm · Smart Tracker" },
      { name: "description", content: "खाद्य पुरवठादार आणि खर्चाचे देणे बाकी व दिलेली रक्कम." },
      { property: "og:title", content: "पुरवठादार देणी | GavRan Farm · Smart Tracker" },
      { property: "og:description", content: "खाद्य पुरवठादार आणि खर्चाचे देणे बाकी व दिलेली रक्कम." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SuppliersPage,
});

function SuppliersPage() {
  const d = useFarm();
  const { open } = useForms();

  const payable = pendingPayable(d);
  const suppliers = supplierLedgers(d);
  const expenses = [...(d.expenses ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  const payments = [...(d.supplierPayments ?? [])].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="grid w-full min-w-0 gap-5">
      <PageTitle title="पुरवठादार देणी" sub="खाद्य, औषध व इतर खर्चाचे देणे बाकी" />
      <ProRouteGuard feature="पुरवठादार / देणी">
        <section className="relative overflow-hidden rounded-3xl bg-primary p-3.5 text-primary-foreground shadow-card sm:p-5">
          <div className="corner-blob bg-primary-foreground/10" />
          <p className="relative text-sm text-primary-foreground/80">एकूण देणे बाकी</p>
          <p className="relative mt-1 break-words font-display text-2xl font-bold tabular-nums @sm:text-3xl sm:text-4xl">
            {fmtRupee(payable)}
          </p>
          <p className="relative mt-1 text-xs text-primary-foreground/70">
            {suppliers.length} पुरवठादार
          </p>
          <div className="relative mt-4 grid grid-cols-1 gap-1.5 @2xs:grid-cols-3 sm:gap-2">
            <button
              type="button"
              onClick={() => open("supplierPayment")}
              className="flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 px-1.5 py-2.5 text-center text-[11px] font-semibold leading-tight sm:text-xs"
            >
              <HandCoins className="size-5 shrink-0" />
              <span className="break-words">देणे जमा</span>
            </button>
            <button
              type="button"
              onClick={() => open("expense")}
              className="flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 px-1.5 py-2.5 text-center text-[11px] font-semibold leading-tight sm:text-xs"
            >
              <Receipt className="size-5 shrink-0" />
              <span className="break-words">खर्च</span>
            </button>
            <button
              type="button"
              onClick={() => open("feed")}
              className="flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-primary-foreground/10 px-1.5 py-2.5 text-center text-[11px] font-semibold leading-tight sm:text-xs"
            >
              <Wheat className="size-5 shrink-0" />
              <span className="break-words">अंडी / साठा</span>
            </button>
          </div>
        </section>

        <Panel>
          <SectionHeader
            title="पुरवठादार खाती"
            right={
              <Button size="sm" variant="soft" onClick={() => open("supplierPayment")}>
                <Plus />
                रक्कम द्या
              </Button>
            }
          />
          {suppliers.length === 0 ? (
            <EmptyNote>अजून पुरवठादार नोंद नाही.</EmptyNote>
          ) : (
            <ul className="divide-y">
              {suppliers.map((s) => (
                <li
                  key={s.supplier}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{s.supplier}</div>
                    <div className="text-xs text-muted-foreground tabular-nums">
                      एकूण: {fmtRupee(s.total)} · दिले: {fmtRupee(s.paid)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "font-display font-bold tabular-nums",
                        s.due > 0 ? "text-destructive" : "text-success",
                      )}
                    >
                      {fmtRupee(s.due)}
                    </span>
                    {s.due > 0 ? (
                      <Button
                        size="sm"
                        variant="soft"
                        onClick={() => open("supplierPayment", { supplier: s.supplier })}
                      >
                        रक्कम द्या
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <SectionHeader
            title="खर्च व खरेदी नोंदी"
            right={
              <div className="flex flex-wrap items-center gap-1.5">
                <Button size="sm" variant="outline" asChild>
                  <Link to="/purchases">
                    <ShoppingBag />
                    सर्व खरेदी पहा
                  </Link>
                </Button>
                <Button size="sm" variant="soft" onClick={() => open("expense")}>
                  <Plus />
                  खर्च
                </Button>
              </div>
            }
          />
          {expenses.length === 0 ? (
            <EmptyNote>अजून इतर खर्च नोंदलेला नाही.</EmptyNote>
          ) : (
            <ul className="divide-y">
              {expenses.map((e) => (
                <li
                  key={e.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">
                      {e.title} · <span className="tabular-nums">{fmtRupee(e.amount)}</span>
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {formatDate(e.date)} · {e.category}
                      {e.supplier ? ` · ${e.supplier}` : ""}
                      {e.amount - e.paid > 0 ? ` · बाकी ${fmtRupee(e.amount - e.paid)}` : ""}
                    </div>
                  </div>
                  <RowActions
                    onEdit={() => open("expense", { editId: e.id })}
                    onDelete={() => farm.deleteExpense(e.id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        {payments.length > 0 ? (
          <Panel>
            <SectionHeader title="पुरवठादारांना दिलेली रक्कम" />
            <ul className="divide-y">
              {payments.map((sp) => (
                <li
                  key={sp.id}
                  className="flex flex-wrap items-center justify-between gap-2.5 py-2.5 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">
                      {sp.supplier} · <span className="tabular-nums">{fmtRupee(sp.amount)}</span>
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {formatDate(sp.date)}
                      {sp.note ? ` · ${sp.note}` : ""}
                    </div>
                  </div>
                  <RowActions
                    onEdit={() => open("supplierPayment", { editId: sp.id })}
                    onDelete={() => farm.deleteSupplierPayment(sp.id)}
                  />
                </li>
              ))}
            </ul>
          </Panel>
        ) : null}
      </ProRouteGuard>
    </div>
  );
}
