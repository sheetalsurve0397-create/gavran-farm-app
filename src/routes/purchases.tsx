import { createFileRoute } from "@tanstack/react-router";
import { Search, ShoppingBag, Syringe, Wheat, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useForms } from "@/components/farm/forms-context";
import { ProRouteGuard } from "@/components/farm/pro-activation";
import { OfflineQueuedBadge } from "@/components/farm/pwa-install";
import { RowActions } from "@/components/farm/row-actions";
import { EmptyNote, PageTitle, Panel, SectionHeader, StatCard } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import {
  purchaseHistoryRows,
  purchaseMonthSummary,
  type PurchaseCategoryFilter,
  type PurchaseHistoryRow,
  type PurchasePaymentMode,
} from "@/lib/farm/calc";
import { formatDate, monthKey, shortMarathiMonth } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/purchases")({
  head: () => ({
    meta: [
      { title: "खरेदी नोंदी | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content: "खाद्य, पिल्ले, औषधे आणि फार्म साहित्य खरेदी व स्टॉक नोंदी.",
      },
      { property: "og:title", content: "खरेदी नोंदी | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "खाद्य, पिल्ले, औषधे आणि फार्म साहित्य खरेदी व स्टॉक नोंदी.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PurchasesPage,
});

const CATEGORY_FILTERS: readonly ("सर्व" | PurchaseCategoryFilter)[] = [
  "सर्व",
  "खाद्य",
  "पिल्ले",
  "औषध",
  "इतर",
];

const PAY_MODE_FILTERS: readonly ("सर्व" | PurchasePaymentMode)[] = [
  "सर्व",
  "रोख",
  "ऑनलाईन",
  "उधारी",
];

const CATEGORY_BADGE: Record<PurchaseCategoryFilter, string> = {
  खाद्य: "bg-tint-amber text-tint-amber-ink",
  पिल्ले: "bg-tint-green text-tint-green-ink",
  औषध: "bg-tint-sky text-tint-sky-ink",
  इतर: "bg-tint-lilac text-tint-lilac-ink",
};

const PAY_BADGE: Record<PurchasePaymentMode, string> = {
  रोख: "bg-tint-green text-tint-green-ink",
  ऑनलाईन: "bg-tint-sky text-tint-sky-ink",
  उधारी: "bg-tint-rose text-tint-rose-ink",
};

function PurchasesPage() {
  const d = useFarm();
  const today = useToday();
  const lang = useLang();
  const { open } = useForms();

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"सर्व" | PurchaseCategoryFilter>("सर्व");
  const [payFilter, setPayFilter] = useState<"सर्व" | PurchasePaymentMode>("सर्व");

  const currentYm = today ? monthKey(today) : "";
  const summary = purchaseMonthSummary(d, currentYm);
  const allRows = useMemo(() => purchaseHistoryRows(d), [d]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRows.filter((row) => {
      if (catFilter !== "सर्व" && row.category !== catFilter) return false;
      if (payFilter !== "सर्व" && row.payMode !== payFilter) return false;
      if (!q) return true;
      const haystack = [
        row.date,
        formatDate(row.date),
        row.category,
        row.rawCategory,
        row.details,
        row.supplier,
        row.payModeLabel,
        row.note,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allRows, catFilter, payFilter, search]);

  const handleEdit = (row: PurchaseHistoryRow) => {
    if (row.source === "feed") {
      open("feed", { editId: row.id });
    } else {
      open("expense", { editId: row.id });
    }
  };

  const handleDelete = (row: PurchaseHistoryRow) => {
    if (row.source === "feed") {
      farm.deleteFeedPurchase(row.id);
    } else {
      farm.deleteExpense(row.id);
    }
  };

  const monthSub = currentYm ? shortMarathiMonth(currentYm, lang) : undefined;

  return (
    <div className="grid w-full min-w-0 gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageTitle title="खरेदी नोंदी (Purchases)" sub="खाद्य, पिल्ले, औषधे आणि फार्म साहित्य खरेदी" />
        <Button onClick={() => open("expense")} className="shrink-0">
          <ShoppingBag className="size-4" />+ नवीन खरेदी नोंदवा
        </Button>
      </div>

      <ProRouteGuard feature="खरेदी">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="या महिन्याची एकूण खरेदी (₹)"
            value={fmtRupee(summary.totalMonth)}
            icon={ShoppingBag}
            tint="green"
            featured
            {...(monthSub ? { sub: monthSub } : {})}
          />
          <StatCard
            label="खाद्य खरेदी (किलो / ₹)"
            value={`${fmtKg(summary.feedKg, lang)} · ${fmtRupee(summary.feedTotal)}`}
            icon={Wheat}
            tint="amber"
            {...(monthSub ? { sub: monthSub } : {})}
          />
          <StatCard
            label="पिल्ले व औषधे खरेदी (₹)"
            value={fmtRupee(summary.chicksMedTotal)}
            icon={Syringe}
            tint="sky"
            {...(monthSub ? { sub: monthSub } : {})}
          />
        </div>

        <Panel className="grid gap-4">
          <SectionHeader
            title="खरेदी इतिहास"
            sub="खाद्य, पिल्ले, औषध व इतर सर्व खरेदी नोंदी"
            right={
              <span className="text-xs font-bold tabular-nums text-muted-foreground">
                {fmtNum(filteredRows.length)} नोंदी
              </span>
            }
          />

          <div className="grid gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="वस्तू, पुरवठादार, प्रकार किंवा तारीख शोधा..."
                aria-label="खरेदी शोधा"
                className="field pl-9 pr-9"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="शोध साफ करा"
                  className="absolute top-1/2 right-2.5 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="प्रकार फिल्टर"
              >
                {CATEGORY_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={cn(
                      "rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors",
                      catFilter === cat
                        ? "border-pine bg-pine text-pine-foreground"
                        : "bg-background text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="देयक प्रकार फिल्टर"
              >
                {PAY_MODE_FILTERS.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPayFilter(mode)}
                    className={cn(
                      "rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors",
                      payFilter === mode
                        ? "border-primary bg-primary/10 text-primary"
                        : "bg-background text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {allRows.length === 0 ? (
            <EmptyNote>
              अजून कोणतीही खरेदी नोंदवलेली नाही. वरून &quot;+ नवीन खरेदी नोंदवा&quot; दाबून पहिली नोंद भरा.
            </EmptyNote>
          ) : filteredRows.length === 0 ? (
            <EmptyNote>या शोधासाठी किंवा फिल्टरसाठी खरेदी नोंद सापडली नाही.</EmptyNote>
          ) : (
            <>
              <ul className="grid gap-2.5 md:hidden">
                {filteredRows.map((row) => (
                  <li
                    key={`m-${row.key}`}
                    className="grid gap-2 rounded-2xl border border-card-line bg-background p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              "inline-block rounded-lg px-2 py-0.5 text-[11px] font-bold",
                              CATEGORY_BADGE[row.category],
                            )}
                          >
                            {row.category}
                          </span>
                          <span
                            className={cn(
                              "inline-block rounded-lg px-2 py-0.5 text-[11px] font-bold",
                              PAY_BADGE[row.payMode],
                            )}
                          >
                            {row.payModeLabel}
                          </span>
                        </div>
                        <div className="mt-1.5 break-words text-sm font-bold text-foreground">
                          {row.details}
                        </div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {formatDate(row.date)}
                          {row.supplier ? ` · ${row.supplier}` : ""}
                        </div>
                        {row.note ? (
                          <div className="mt-0.5 break-words text-[11px] text-muted-foreground">
                            {row.note}
                          </div>
                        ) : null}
                        <OfflineQueuedBadge recordId={row.id} />
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <div className="font-display text-base font-extrabold text-primary">
                          {fmtRupee(row.amount)}
                        </div>
                        {row.due > 0 ? (
                          <div className="text-[11px] font-semibold text-destructive">
                            बाकी {fmtRupee(row.due)}
                          </div>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex justify-end border-t pt-2">
                      <RowActions
                        onEdit={() => handleEdit(row)}
                        onDelete={() => handleDelete(row)}
                      />
                    </div>
                  </li>
                ))}
              </ul>

              <div className="hidden w-full max-w-full overflow-x-auto md:block">
                <table className="w-full min-w-[700px] border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b text-xs font-bold text-muted-foreground">
                      <th className="py-2.5 pr-3">तारीख</th>
                      <th className="py-2.5 pr-3">प्रकार</th>
                      <th className="py-2.5 pr-3">तपशील व प्रमाण</th>
                      <th className="py-2.5 pr-3">पुरवठादार</th>
                      <th className="py-2.5 pr-3 text-right">एकूण रक्कम ₹</th>
                      <th className="py-2.5 pr-3">रोख / ऑनलाईन / उधारी</th>
                      <th className="py-2.5 text-right">दुरुस्ती</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredRows.map((row) => (
                      <tr key={row.key} className="align-middle">
                        <td className="whitespace-nowrap py-3 pr-3 font-medium text-muted-foreground">
                          {formatDate(row.date)}
                        </td>
                        <td className="whitespace-nowrap py-3 pr-3">
                          <span
                            className={cn(
                              "inline-block rounded-lg px-2 py-0.5 text-[11px] font-bold",
                              CATEGORY_BADGE[row.category],
                            )}
                          >
                            {row.category}
                          </span>
                        </td>
                        <td className="max-w-[240px] py-3 pr-3">
                          <div className="font-semibold text-foreground">{row.details}</div>
                          {row.note ? (
                            <div className="truncate text-[11px] text-muted-foreground">
                              {row.note}
                            </div>
                          ) : null}
                          <OfflineQueuedBadge recordId={row.id} />
                        </td>
                        <td className="py-3 pr-3 text-foreground">
                          {row.supplier || <span className="text-muted-foreground">—</span>}
                        </td>
                        <td className="whitespace-nowrap py-3 pr-3 text-right tabular-nums">
                          <div className="font-bold text-primary">{fmtRupee(row.amount)}</div>
                          {row.due > 0 ? (
                            <div className="text-[11px] font-semibold text-destructive">
                              बाकी {fmtRupee(row.due)}
                            </div>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap py-3 pr-3">
                          <span
                            className={cn(
                              "inline-block rounded-lg px-2 py-0.5 text-[11px] font-bold",
                              PAY_BADGE[row.payMode],
                            )}
                          >
                            {row.payModeLabel}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex justify-end">
                            <RowActions
                              onEdit={() => handleEdit(row)}
                              onDelete={() => handleDelete(row)}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Panel>
      </ProRouteGuard>
    </div>
  );
}
