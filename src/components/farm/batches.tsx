import {
  Bird,
  Check,
  CheckCheck,
  Egg,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Scale,
  Syringe,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  batchAgeDays,
  batchBirds,
  batchCounts,
  batchKind,
  batchSummary,
  filterBatches,
  isBatchActive,
  lastWeightG,
  nextVaccine,
  totalBirds,
  vaccineStatus,
} from "@/lib/farm/calc";
import { formatDate, todayStr } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { BATCH_KIND_LABELS, type Batch } from "@/lib/farm/types";
import { useToday } from "@/lib/farm/use-today";
import { tr, useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useForms } from "./forms-context";
import { EmptyNote, SectionHeader, StatCard, VetDisclaimer } from "./ui-bits";
import { VaccineRow } from "./vaccine-list";

export function DeleteBatchDialog({
  batch,
  onClose,
}: {
  batch: Batch | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={batch !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-xl font-extrabold text-destructive">
            बॅच रद्द करा
          </DialogTitle>
          <DialogDescription className="pt-1 text-sm leading-relaxed text-foreground">
            तुम्हाला ही बॅच खरोखर रद्द करायची आहे का? यामुळे या बॅचमधील पक्षी आणि संबंधित खरेदी खर्च हिशोबातून वजा
            होईल.
          </DialogDescription>
        </DialogHeader>
        {batch ? (
          <div className="rounded-xl border bg-muted/40 px-3 py-2 text-xs font-semibold text-muted-foreground">
            बॅच: <span className="font-bold text-foreground">{batch.name}</span> · पक्षी:{" "}
            <span className="tabular-nums">{fmtNum(batch.birdCount)}</span>
          </div>
        ) : null}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <Button type="button" variant="soft" size="lg" onClick={onClose}>
            नाही
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="lg"
            onClick={() => {
              if (!batch) return;
              farm.deleteBatch(batch.id);
              toast.success("बॅच आणि संबंधित खरेदी खर्च हिशोबातून रद्द केले");
              onClose();
            }}
          >
            हो, रद्द करा
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function BatchCard({
  batch: b,
  onRequestDelete,
}: {
  batch: Batch;
  onRequestDelete: (b: Batch) => void;
}) {
  const d = useFarm();
  const today = useToday();
  const lang = useLang();
  const t = (text: string) => tr(text, lang);
  const { open } = useForms();
  const [healthOpen, setHealthOpen] = useState(false);

  const stats = batchSummary(d, b.id);
  const active = isBatchActive(b);
  const meat = batchKind(b) === "meat";
  const weight = lastWeightG(b);
  const currentBirds = batchBirds(d, b.id);
  const ageDays = today ? batchAgeDays(b.startDate, b.ageAtStartDays, today) : null;
  const mortalityPct = Math.round(stats.mortalityPct * 10) / 10;
  const feedKg = Math.round(stats.feedKg * 100) / 100;

  const next = nextVaccine(d, b.id);
  const status = next && today ? vaccineStatus(next, today) : "later";
  const vaccines = d.vaccines
    .filter((v) => v.batchId === b.id)
    .sort((a, z) => a.dueDate.localeCompare(z.dueDate));
  const alert = status === "overdue" || status === "today" || status === "soon";

  return (
    <article
      className="min-w-0 max-w-full rounded-2xl border border-card-line bg-card p-3 shadow-card sm:p-4"
      data-no-translate
    >
      {/* Top Row: Batch name & breed + start date & age on left, yellow Current Birds box on right */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 basis-[160px] items-start gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-green text-primary sm:size-10">
            {meat ? <Bird className="size-4 sm:size-5" /> : <Egg className="size-4 sm:size-5" />}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="break-words font-display text-base font-extrabold leading-snug text-foreground sm:text-lg">
              {b.name}
              {b.breed ? (
                <span className="font-semibold text-muted-foreground"> · {b.breed}</span>
              ) : null}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t(BATCH_KIND_LABELS[batchKind(b)])} · {t(active ? "सुरू" : "पूर्ण")}
            </p>
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              {t("सुरू तारीख")}: {formatDate(b.startDate)}
              {ageDays !== null ? ` · ${t("वय")}: ${fmtNum(ageDays)} ${t("दिवस")}` : ""}
            </p>
          </div>
        </div>

        <div className="shrink-0 rounded-2xl border border-gold/65 bg-tint-amber px-3 py-1.5 text-right sm:py-2">
          <div className="text-[11px] font-bold text-tint-amber-ink">{t("सध्याचे पक्षी")}</div>
          <div className="font-display text-xl font-extrabold leading-none text-primary tabular-nums sm:text-2xl">
            {fmtNum(currentBirds)}
          </div>
        </div>
      </div>

      {/* Middle 3 Metrics: Avg weight (g), Mortality %, Feed used (kg) */}
      <div className="my-3.5 grid grid-cols-1 gap-2 rounded-2xl bg-muted/50 p-2.5 text-center @2xs:grid-cols-3 sm:p-3">
        <div className="min-w-0">
          <div className="text-[10.5px] font-semibold text-muted-foreground sm:text-[11px]">
            {t("सरासरी वजन")}
          </div>
          <div className="mt-1 font-display text-sm font-extrabold text-foreground tabular-nums sm:text-base">
            {weight !== undefined ? `${fmtNum(weight)} g` : "—"}
          </div>
        </div>
        <div className="min-w-0 border-y border-border/70 py-1.5 @2xs:border-x @2xs:border-y-0 @2xs:px-1 @2xs:py-0">
          <div className="text-[10.5px] font-semibold text-muted-foreground sm:text-[11px]">
            {t("मरतूक %")}
          </div>
          <div className="mt-1 font-display text-sm font-extrabold text-foreground tabular-nums sm:text-base">
            {fmtNum(mortalityPct)}%
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[10.5px] font-semibold text-muted-foreground sm:text-[11px]">
            {t("खाद्य वापर")}
          </div>
          <div className="mt-1 font-display text-sm font-extrabold text-foreground tabular-nums sm:text-base">
            {fmtNum(feedKg)} kg
          </div>
        </div>
      </div>

      {/* Yellow Strip: Next Vaccination Reminder with "पूर्ण" button */}
      <div
        className={cn(
          "rounded-2xl border px-3 py-2.5",
          next ? "border-gold/60 bg-tint-amber/80" : "border-border bg-muted/35",
        )}
      >
        {next ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-tint-amber-ink">
                <Syringe className="size-3.5 shrink-0" />
                <span>{t("पुढील लसीकरण")}:</span>
                <span className="text-foreground">{next.name}</span>
                {alert ? (
                  <span
                    className={status === "overdue" ? "text-destructive" : "text-tint-amber-ink"}
                  >
                    · {t(status === "overdue" ? "उशीर" : status === "today" ? "आज" : "लवकरच")}
                  </span>
                ) : null}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {t("पुढील तारीख")}: {formatDate(next.dueDate)}
              </div>
            </div>
            <Button
              size="sm"
              className="shrink-0 bg-pine text-pine-foreground hover:bg-primary-deep"
              onClick={() => farm.setVaccineDone(next.id, today || todayStr())}
            >
              <Check />
              {t("पूर्ण")}
            </Button>
          </div>
        ) : (
          <div className="text-xs font-medium text-muted-foreground">
            {t("बाकी लसीकरण आठवण नाही.")}
          </div>
        )}
      </div>

      {/* Bottom 3 Action Buttons: + नोंद भरा (dark green), वजन, लसीकरण */}
      <div className="mt-3.5 grid grid-cols-1 gap-1.5 @xs:grid-cols-3 sm:gap-2">
        <Button
          size="sm"
          className="bg-pine px-2 text-xs text-pine-foreground hover:bg-primary-deep sm:px-3"
          onClick={() => open("daily", { batchId: b.id })}
        >
          <Plus className="size-3.5 shrink-0" />
          <span className="truncate">{t("नोंद भरा")}</span>
        </Button>
        <Button
          size="sm"
          variant="soft"
          className="px-2 text-xs sm:px-3"
          onClick={() => open("weight", { batchId: b.id })}
        >
          <Scale className="size-3.5 shrink-0" />
          <span className="truncate">{t("वजन")}</span>
        </Button>
        <Button
          size="sm"
          variant="soft"
          className="px-2 text-xs sm:px-3"
          aria-expanded={healthOpen}
          onClick={() => setHealthOpen(!healthOpen)}
        >
          <Syringe className="size-3.5 shrink-0" />
          <span className="truncate">{t("लसीकरण")}</span>
        </Button>
      </div>

      {/* Edit & Delete Buttons directly accessible on every batch card */}
      <div className="mt-2 grid grid-cols-1 gap-2 @2xs:grid-cols-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="w-full px-2 text-xs sm:px-3"
          onClick={() => open("batch", { editId: b.id })}
        >
          <Pencil className="size-3.5 shrink-0" />
          <span className="truncate">दुरुस्त करा</span>
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="w-full border-destructive/30 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive sm:px-3"
          onClick={() => onRequestDelete(b)}
        >
          <Trash2 className="size-3.5 shrink-0" />
          <span className="truncate">रद्द करा</span>
        </Button>
      </div>

      {/* Expandable Vaccination List + Vet Disclaimer */}
      {healthOpen ? (
        <div className="mt-3 border-t pt-3">
          {vaccines.length ? (
            <ul className="divide-y">
              {vaccines.map((v) => (
                <VaccineRow key={v.id} v={v} today={today} allowDelete />
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">{t("अजून लसीकरण नोंद नाही.")}</p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" variant="soft" onClick={() => open("vaccine", { batchId: b.id })}>
              <Plus />
              {t("लस आठवण जोडा")}
            </Button>
            {next ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => open("vaccine", { editId: next.id })}
              >
                <Pencil />
                {t("पुढील लस बदला")}
              </Button>
            ) : null}
          </div>
          <VetDisclaimer />
        </div>
      ) : null}

      {/* Expandable Full Stats & Batch Lifecycle */}
      <details className="mt-3 border-y py-3">
        <summary className="cursor-pointer text-sm font-semibold">{t("पूर्ण आकडे व हिशोब")}</summary>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          {[
            ["आलेले पक्षी", fmtNum(b.birdCount)],
            ["मृत पक्षी", fmtNum(stats.deaths)],
            ["एकूण अंडी", fmtNum(stats.eggs)],
            ["खाद्य वापर", fmtKg(stats.feedKg, lang)],
            ["एकूण विक्री", fmtRupee(stats.revenue)],
            ["जमा", fmtRupee(stats.paid)],
            ["खरेदी खर्च", fmtRupee(stats.purchaseCost)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{t(label ?? "")}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        {b.note ? <p className="mt-3 break-words text-sm text-muted-foreground">{b.note}</p> : null}
        {b.weights?.length ? (
          <div className="mt-3 border-t pt-2">
            <h4 className="text-sm font-semibold">{t("वजन नोंदी")}</h4>
            <ul className="divide-y">
              {b.weights.map((w, index) => (
                <li
                  key={`${w.date}-${index}`}
                  className="flex items-center justify-between gap-2 py-2 text-sm"
                >
                  <span>
                    {formatDate(w.date)} · {fmtNum(w.g)} {t("ग्रॅम")}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => open("weight", { batchId: b.id, editId: String(index) })}
                  >
                    <Pencil />
                    {t("संपादित करा")}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </details>

      <details className="pt-3">
        <summary className="cursor-pointer text-sm font-semibold">
          {t("बॅच व्यवस्थापन व इतर कामे")}
        </summary>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="soft" onClick={() => open("batch", { editId: b.id })}>
            <Pencil />
            दुरुस्त करा
          </Button>
          <Button
            size="sm"
            variant="soft"
            onClick={() => farm.updateBatch(b.id, { status: active ? "completed" : "active" })}
          >
            {active ? <CheckCheck /> : <RotateCcw />}
            {t(active ? "बॅच पूर्ण करा" : "बॅच पुन्हा सुरू करा")}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onRequestDelete(b)}
          >
            <Trash2 />
            रद्द करा
          </Button>
        </div>
      </details>
    </article>
  );
}

export function Batches() {
  const d = useFarm();
  const { open } = useForms();
  const lang = useLang();
  const t = (text: string) => tr(text, lang);
  const [filter, setFilter] = useState<"active" | "completed" | "all">("active");
  const [deleteTarget, setDeleteTarget] = useState<Batch | null>(null);
  const counts = batchCounts(d);
  const liveBirds = Math.max(0, totalBirds(d));
  const batches = filterBatches(d.batches, filter);

  return (
    <section className="min-w-0">
      <SectionHeader
        title={t("माझ्या बॅचेस")}
        right={
          <Button size="sm" onClick={() => open("batch")}>
            <Plus />
            {t("नवीन बॅच")}
          </Button>
        }
      />

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-3 @2xs:grid-cols-2 @xl:grid-cols-4" data-no-translate>
        <StatCard label={t("एकूण बॅचेस")} value={fmtNum(counts.total)} icon={Layers} tint="sky" />
        <StatCard
          label={t("सुरू असलेल्या बॅचेस")}
          value={fmtNum(counts.active)}
          icon={Bird}
          tint="green"
        />
        <StatCard
          label={t("पूर्ण झालेल्या बॅचेस")}
          value={fmtNum(counts.completed)}
          icon={CheckCheck}
          tint="amber"
        />
        <div className="min-w-0">
          <StatCard
            label={t("सध्याचे एकूण पक्षी")}
            value={fmtNum(liveBirds)}
            icon={Bird}
            tint="lilac"
            sub={
              counts.looseBirds > 0 ? `${t("मोकळे पक्षी")}: ${fmtNum(counts.looseBirds)}` : undefined
            }
          />
          <Button size="sm" variant="ghost" className="mt-1 w-full" onClick={() => open("loose")}>
            <Pencil />
            {t("पक्षी संख्या बदला")}
          </Button>
        </div>
      </div>

      {/* Filter Tabs: सुरू | पूर्ण | सर्व */}
      <div
        className="my-4 grid grid-cols-3 gap-1 rounded-xl bg-muted p-1"
        role="tablist"
        aria-label={t("बॅच फिल्टर")}
        data-no-translate
      >
        {(
          [
            ["active", "सुरू"],
            ["completed", "पूर्ण"],
            ["all", "सर्व"],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            role="tab"
            aria-selected={filter === value}
            variant={filter === value ? "default" : "ghost"}
            size="sm"
            onClick={() => setFilter(value)}
          >
            {t(label)}
          </Button>
        ))}
      </div>

      {/* Batch Cards */}
      <div className="grid gap-4 @3xl:grid-cols-2">
        {batches.length ? (
          batches.map((b) => <BatchCard key={b.id} batch={b} onRequestDelete={setDeleteTarget} />)
        ) : counts.total === 0 ? (
          <div className="@3xl:col-span-2">
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-gold/55 bg-tint-amber/25 px-4 py-6 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-tint-amber text-tint-amber-ink">
                <Layers className="size-6" />
              </span>
              <h3 className="mt-3 font-display text-base font-extrabold text-foreground">
                {t("अजून कोणतीही बॅच जोडलेली नाही")}
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {t(
                  "सुरुवात करण्यासाठी तुमची पहिली बॅच जोडा. पक्षी संख्या आणि लसीकरण आठवण आपोआप तयार होतील.",
                )}
              </p>
              <Button type="button" size="lg" className="mt-4" onClick={() => open("batch")}>
                <Plus />
                <span>{t("+ पहिली बॅच जोडा")}</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="@3xl:col-span-2">
            <EmptyNote>{t("या यादीत बॅच नाही.")}</EmptyNote>
          </div>
        )}
      </div>

      <p className="mt-3 text-center text-xs text-muted-foreground">
        {t("बॅच पूर्ण केल्याने जुन्या नोंदी कधीही पुसल्या जात नाहीत.")}
      </p>

      <DeleteBatchDialog batch={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </section>
  );
}
