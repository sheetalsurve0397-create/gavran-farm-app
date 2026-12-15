import { createFileRoute } from "@tanstack/react-router";
import { Leaf, Plus, Syringe, Wheat } from "lucide-react";
import { useForms } from "@/components/farm/forms-context";
import { ProRouteGuard } from "@/components/farm/pro-activation";
import { OfflineQueuedBadge } from "@/components/farm/pwa-install";
import { RowActions } from "@/components/farm/row-actions";
import {
  EmptyNote,
  PageTitle,
  Panel,
  SectionHeader,
  StatCard,
  VetDisclaimer,
} from "@/components/farm/ui-bits";
import { VaccineRow } from "@/components/farm/vaccine-list";
import { Button } from "@/components/ui/button";
import { feedStock, feedStocks, upcomingVaccines } from "@/lib/farm/calc";
import { formatDate } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";
import { tr, useLang } from "@/lib/i18n";

export const Route = createFileRoute("/feed-health")({
  head: () => ({
    meta: [
      { title: "खाद्य व आरोग्य | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content: "खाद्य साठा, खाद्य खरेदी नोंदी, हर्बल नोंदी आणि पक्ष्यांचे लसीकरण वेळापत्रक.",
      },
      { property: "og:title", content: "खाद्य व आरोग्य | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "खाद्य साठा, खाद्य खरेदी नोंदी, हर्बल नोंदी आणि पक्ष्यांचे लसीकरण वेळापत्रक.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FeedHealthPage,
});

function FeedHealthPage() {
  const d = useFarm();
  const today = useToday();
  const lang = useLang();
  const { open } = useForms();

  const stock = feedStock(d);
  const byType = feedStocks(d).filter((f) => f.bought > 0 || f.used > 0);
  const dueVaccines = today ? upcomingVaccines(d, today, 7) : [];
  const allVaccines = [...d.vaccines].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const purchases = [...d.feedPurchases].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15);
  const healthRecords = [...(d.expenses ?? [])]
    .filter(
      (ex) =>
        ex.category === "औषध" ||
        ex.category === "लस" ||
        ex.category === "औषध / लस" ||
        ex.category === "हर्बल / आयुर्वेदिक",
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="grid w-full min-w-0 gap-5">
      <PageTitle title="खाद्य व आरोग्य" sub="उपलब्ध खाद्य साठा, खरेदी, हर्बल व लसीकरण" />
      <ProRouteGuard feature="खाद्य व आरोग्य / स्टॉक">
        <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
          <StatCard
            label="खाद्य शिल्लक"
            value={fmtKg(stock, lang)}
            icon={Wheat}
            tint="green"
            featured
          />
          <StatCard
            label="लसीकरण आठवणी"
            value={fmtNum(dueVaccines.length)}
            icon={Syringe}
            tint="amber"
          />
        </div>

        <Panel>
          <SectionHeader
            title="खाद्य साठा प्रकारानुसार"
            right={
              <Button size="sm" onClick={() => open("feed")}>
                <Plus />
                अंडी / साठा
              </Button>
            }
          />
          {byType.length === 0 ? (
            <EmptyNote>अजून खाद्य साठा नोंदवला नाही.</EmptyNote>
          ) : (
            <ul className="grid gap-3">
              {byType.map((f) => (
                <li key={f.type} className="rounded-2xl border bg-muted/40 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-sm">
                    <span className="min-w-0 font-semibold">{tr(f.type, lang)}</span>
                    <span className="shrink-0 font-display font-bold tabular-nums text-primary">
                      {fmtKg(f.remaining, lang)}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.round(f.percent)}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                    <span>खरेदी: {fmtKg(f.bought, lang)}</span>
                    <span>वापर: {fmtKg(f.used, lang)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <SectionHeader
            title="लसीकरण व आरोग्य"
            right={
              <Button size="sm" variant="soft" onClick={() => open("vaccine")}>
                <Plus />
                लस आठवण जोडा
              </Button>
            }
          />
          {allVaccines.length === 0 ? (
            <EmptyNote>अजून लसीकरण आठवण नाही.</EmptyNote>
          ) : (
            <ul className="divide-y">
              {allVaccines.map((v) => (
                <VaccineRow key={v.id} v={v} today={today} showBatch allowDelete />
              ))}
            </ul>
          )}
          <VetDisclaimer />
        </Panel>

        <Panel>
          <SectionHeader
            title="हर्बल व औषध नोंदी"
            sub="हर्बल टॉनिक, आयुर्वेदिक व औषधी खर्च नोंदी"
            right={
              <Button size="sm" variant="soft" onClick={() => open("expense")}>
                <Leaf />
                हर्बल / औषध नोंद
              </Button>
            }
          />
          {healthRecords.length === 0 ? (
            <EmptyNote>अजून हर्बल किंवा औषधाची नोंद नाही.</EmptyNote>
          ) : (
            <ul className="divide-y">
              {healthRecords.map((ex) => (
                <li
                  key={ex.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">
                      {ex.title} · <span className="tabular-nums">{fmtRupee(ex.amount)}</span>
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {formatDate(ex.date)} · {ex.category}
                      {ex.note ? ` · ${ex.note}` : ""}
                    </div>
                    <OfflineQueuedBadge recordId={ex.id} />
                  </div>
                  <RowActions
                    onEdit={() => open("expense", { editId: ex.id })}
                    onDelete={() => farm.deleteExpense(ex.id)}
                  />
                </li>
              ))}
            </ul>
          )}
          <VetDisclaimer />
        </Panel>

        <Panel>
          <SectionHeader title="अलीकडील खाद्य खरेदी" />
          {purchases.length === 0 ? (
            <EmptyNote>अजून खाद्य खरेदी नोंद नाही.</EmptyNote>
          ) : (
            <ul className="divide-y">
              {purchases.map((p) => (
                <li
                  key={p.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">
                      {tr(p.feedType, lang)} · {fmtKg(p.qtyKg, lang)}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {formatDate(p.date)} · {fmtRupee(p.total)}
                      {p.supplier ? ` · ${p.supplier}` : ""}
                    </div>
                    <OfflineQueuedBadge recordId={p.id} />
                  </div>
                  <RowActions
                    onEdit={() => open("feed", { editId: p.id })}
                    onDelete={() => farm.deleteFeedPurchase(p.id)}
                    confirmText="ही खरेदी नोंद काढायची?"
                  />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </ProRouteGuard>
    </div>
  );
}
