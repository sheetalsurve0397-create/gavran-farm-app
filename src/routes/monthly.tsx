import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, FileDown } from "lucide-react";
import { useEffect, useState } from "react";
import { ProRouteGuard } from "@/components/farm/pro-activation";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import {
  monthReportBreakdown,
  monthSummary,
  monthlyComparisonRows,
  monthlyFcr,
} from "@/lib/farm/calc";
import { marathiMonth, monthKey, shortMarathiMonth } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { monthlyPdf } from "@/lib/farm/pdf";
import { useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/monthly")({
  head: () => ({
    meta: [
      { title: "मासिक अहवाल | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content: "महिन्याची विक्री, प्रत्यक्ष वसुली, उधारी बाकी, खर्च, उरलेला स्टॉक आणि FCR अहवाल.",
      },
      { property: "og:title", content: "मासिक अहवाल | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "महिन्याची विक्री, प्रत्यक्ष वसुली, उधारी बाकी, खर्च, उरलेला स्टॉक आणि FCR अहवाल.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MonthlyPage,
});

function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  const t = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1 + delta, 1));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}`;
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex w-full min-w-0 flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 py-2 text-sm">
      <span className="min-w-0 flex-1 basis-[130px] leading-snug text-muted-foreground">
        {label}
      </span>
      <span
        className={cn(
          "shrink-0 whitespace-nowrap text-right tabular-nums",
          strong ? "font-display text-base font-bold text-primary" : "font-semibold",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function MonthlyPage() {
  const d = useFarm();
  const today = useToday();
  const lang = useLang();
  const [ym, setYm] = useState("");

  useEffect(() => {
    if (today && !ym) setYm(monthKey(today));
  }, [today, ym]);

  const s = monthSummary(d, ym);
  const br = monthReportBreakdown(d, ym);
  const fcr = monthlyFcr(d, ym || undefined);
  const comparisonRows = monthlyComparisonRows(d, ym, 6);

  const farmDisplayName = d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म";

  return (
    <div className="grid w-full min-w-0 gap-5">
      <PageTitle
        title="मासिक अहवाल"
        sub={`${farmDisplayName} · विक्री, प्रत्यक्ष वसुली, उधारी बाकी, खर्च व उरलेला स्टॉक`}
      />
      <ProRouteGuard feature="मासिक अहवाल">
        <div className="flex items-center justify-between rounded-2xl border bg-card p-2 shadow-card">
          <button
            type="button"
            aria-label="मागील महिना"
            className="grid size-10 place-items-center rounded-xl hover:bg-muted"
            onClick={() => ym && setYm(shiftMonth(ym, -1))}
          >
            <ChevronLeft className="size-5" />
          </button>
          <div className="text-center">
            <div className="font-display text-lg font-bold">
              {ym ? shortMarathiMonth(ym, lang) : ""}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {ym ? marathiMonth(ym, lang) : ""}
            </div>
          </div>
          <button
            type="button"
            aria-label="पुढील महिना"
            className="grid size-10 place-items-center rounded-xl hover:bg-muted"
            onClick={() => ym && setYm(shiftMonth(ym, 1))}
          >
            <ChevronRight className="size-5" />
          </button>
        </div>

        <Panel>
          <SectionHeader title="आर्थिक विभागवार अहवाल" sub={ym} />
          <div className="grid grid-cols-1 gap-2.5 text-center @xs:grid-cols-2 @xl:grid-cols-4">
            <div className="min-w-0 rounded-2xl bg-tint-green p-2.5">
              <div className="text-xs text-muted-foreground">एकूण विक्री</div>
              <div className="break-words font-display font-bold tabular-nums">
                {fmtRupee(br.salesTotal)}
              </div>
            </div>
            <div className="min-w-0 rounded-2xl bg-tint-sky p-2.5">
              <div className="text-xs text-muted-foreground">प्रत्यक्ष वसुली</div>
              <div className="break-words font-display font-bold text-tint-sky-ink tabular-nums">
                {fmtRupee(br.actualRecovery)}
              </div>
            </div>
            <div className="min-w-0 rounded-2xl bg-tint-amber p-2.5">
              <div className="text-xs text-muted-foreground">उधारी बाकी</div>
              <div className="break-words font-display font-bold text-destructive tabular-nums">
                {fmtRupee(br.totalPendingCredit)}
              </div>
            </div>
            <div className="min-w-0 rounded-2xl bg-tint-rose p-2.5">
              <div className="text-xs text-muted-foreground">एकूण खर्च</div>
              <div className="break-words font-display font-bold tabular-nums">
                {fmtRupee(br.totalExpenses)}
              </div>
            </div>
          </div>

          <div className="mt-3 divide-y rounded-2xl border bg-muted/30 px-2.5 py-1 sm:px-3">
            <Row label="विक्रीवेळी मिळालेली रक्कम" value={fmtRupee(br.immediatePaid)} />
            <Row label="उधारी वसुलीतून मिळालेली रक्कम" value={fmtRupee(br.creditRecovery)} />
            <Row label="प्रत्यक्ष एकूण वसुली (रोख + बँक)" value={fmtRupee(br.actualRecovery)} strong />
            <Row label="या महिन्यातील नवीन उधारी" value={fmtRupee(br.monthCreditDue)} />
            <Row label="एकूण ग्राहकांकडून उधारी बाकी" value={fmtRupee(br.totalPendingCredit)} />
            <Row label="खाद्य खरेदी खर्च" value={fmtRupee(br.feedCost)} />
            <Row label="इतर खर्च (औषध, मजुरी इ.)" value={fmtRupee(br.otherExpenses)} />
            {br.batchCost > 0 ? <Row label="बॅच खरेदी खर्च" value={fmtRupee(br.batchCost)} /> : null}
            <Row
              label={br.profit >= 0 ? "अंदाजित नफा (विक्री − खर्च)" : "अंदाजित तोटा (विक्री − खर्च)"}
              value={fmtRupee(Math.abs(br.profit))}
              strong
            />
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 rounded-2xl border bg-muted/40 p-2.5 text-center text-xs @xs:grid-cols-2 @lg:grid-cols-3">
            <div className="min-w-0">
              <div className="text-muted-foreground">FCR</div>
              <div className="font-display text-sm font-bold text-primary tabular-nums">
                {fcr.fcr !== null ? fmtNum(fcr.fcr) : "—"}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-muted-foreground">खाद्य / 12 अंडी</div>
              <div className="font-bold tabular-nums">
                {fcr.feedPerDozenKg !== null ? fmtKg(fcr.feedPerDozenKg, lang) : "—"}
              </div>
            </div>
            <div className="min-w-0">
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
          <SectionHeader title="उरलेला स्टॉक (सध्याची स्थिती)" sub="विक्री व हॅचरी वजा जाता शिल्लक" />
          <div className="grid grid-cols-1 gap-2.5 text-center @xs:grid-cols-2 @xl:grid-cols-4">
            <div className="min-w-0 rounded-2xl border bg-tint-amber/50 p-3">
              <div className="text-xs text-muted-foreground">उरलेली विक्रीयोग्य अंडी</div>
              <div className="mt-1 font-display text-xl font-bold text-primary tabular-nums">
                {fmtNum(br.remainingEggs)}
              </div>
            </div>
            <div className="min-w-0 rounded-2xl border bg-tint-green/60 p-3">
              <div className="text-xs text-muted-foreground">उरलेले खाद्य</div>
              <div className="mt-1 font-display text-xl font-bold text-primary tabular-nums">
                {fmtKg(br.remainingFeedKg, lang)}
              </div>
            </div>
            <div className="min-w-0 rounded-2xl border bg-tint-sky/60 p-3">
              <div className="text-xs text-muted-foreground">सध्याचे जिवंत पक्षी</div>
              <div className="mt-1 font-display text-xl font-bold text-primary tabular-nums">
                {fmtNum(br.remainingBirds)}
              </div>
            </div>
            <div className="min-w-0 rounded-2xl border bg-tint-lilac/60 p-3">
              <div className="text-xs text-muted-foreground">इनक्युबेटरमधील अंडी</div>
              <div className="mt-1 font-display text-xl font-bold text-primary tabular-nums">
                {fmtNum(br.incubatingEggs)}
              </div>
            </div>
          </div>
        </Panel>

        <Panel>
          <SectionHeader
            title="मासिक तुलना तक्ता"
            sub={ym ? `${shortMarathiMonth(ym, lang)} सह मागील 6 महिने` : ""}
          />
          <div className="w-full max-w-full overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b text-xs font-bold text-muted-foreground">
                  <th className="py-2 pr-3">महिना</th>
                  <th className="py-2 pr-3 text-right">मिळालेली अंडी</th>
                  <th className="py-2 pr-3 text-right">विकलेली अंडी</th>
                  <th className="py-2 pr-3 text-right">विक्री</th>
                  <th className="py-2 pr-3 text-right">खर्च</th>
                  <th className="py-2 pr-3 text-right">विक्री - खर्च</th>
                  <th className="py-2 text-right">खाद्य (किलो)</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {comparisonRows.map((row) => (
                  <tr
                    key={row.ym}
                    className={cn(
                      "align-middle",
                      row.ym === ym ? "bg-tint-green/35 font-semibold" : "",
                    )}
                  >
                    <td className="whitespace-nowrap py-2.5 pr-3 font-bold text-foreground">
                      {shortMarathiMonth(row.ym, lang)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums">
                      {fmtNum(row.eggs)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums">
                      {fmtNum(row.eggsSold)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-right font-semibold tabular-nums text-primary">
                      {fmtRupee(row.salesTotal)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums text-destructive">
                      {fmtRupee(row.expensesTotal)}
                    </td>
                    <td
                      className={cn(
                        "whitespace-nowrap py-2.5 pr-3 text-right font-bold tabular-nums",
                        row.net >= 0 ? "text-primary" : "text-destructive",
                      )}
                    >
                      {fmtRupee(row.net)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 text-right tabular-nums">
                      {fmtNum(row.feedUsedKg)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel>
          <SectionHeader title="महिन्याचा उत्पादन सारांश" />
          <div className="divide-y">
            <Row label="एकूण अंडी" value={fmtNum(s.eggs)} />
            <Row label="फुटलेली अंडी" value={fmtNum(s.brokenEggs)} />
            <Row label="विकलेली अंडी" value={fmtNum(s.eggsSold)} />
            <Row label="खाद्य वापर" value={fmtKg(s.feedUsedKg, lang)} />
            <Row
              label="खाद्य खरेदी"
              value={`${fmtKg(s.feedBoughtKg, lang)} · ${fmtRupee(s.feedCost)}`}
            />
            <Row label="मृत पक्षी" value={fmtNum(s.mortality)} />
          </div>
        </Panel>
      </ProRouteGuard>
    </div>
  );
}
