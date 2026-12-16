import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, CheckCircle2, Egg, FlaskConical, Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { useHasFreeEbook } from "@/components/farm/pro-activation";
import { RowActions } from "@/components/farm/row-actions";
import { EmptyNote, PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { eggStock, incubatingEggs } from "@/lib/farm/calc";
import { formatDate, todayStr } from "@/lib/farm/dates";
import { fmtNum } from "@/lib/farm/format";
import { farm, useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";
import { PURCHASES } from "@/lib/plans";

const DESC =
  "घरगुती थर्माकोल इनक्युबेटरचा वाडीकोतावडे, सातारा येथील यशस्वी अनुभव, उबवणी नोंदी, ई-बुक आणि ॲप प्लॅन.";
export const Route = createFileRoute("/lab")({
  head: () => ({
    meta: [
      { title: "फार्म लॅब | GavRanFarm" },
      { name: "description", content: DESC },
      { property: "og:title", content: "फार्म लॅब | GavRanFarm" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Lab,
});

const EBOOK_URL = PURCHASES.ebook.url;
const input = "h-11 w-full rounded-xl border bg-background px-3 text-sm";

function HatchLog() {
  const d = useFarm();
  const today = useToday();
  const { open } = useForms();
  const [f, setF] = useState({ setDate: "", eggsSet: "", note: "" });

  useEffect(() => {
    if (today && !f.setDate) setF((prev) => ({ ...prev, setDate: today }));
  }, [today, f.setDate]);

  const eggsAvailable = eggStock(d);
  const enteredEggs = Math.max(0, Math.round(Number(f.eggsSet) || 0));
  const remainingAfterSet = eggsAvailable - enteredEggs;
  const activeIncubating = incubatingEggs(d);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (enteredEggs <= 0) {
      toast.error("ठेवलेली अंडी संख्या भरा");
      return;
    }
    if (d.daily.length > 0 && enteredEggs > eggsAvailable) {
      toast.error(`विक्रीयोग्य अंडी साठा फक्त ${fmtNum(eggsAvailable)} आहे`);
      return;
    }
    const effectiveDate = f.setDate || today || todayStr();
    farm.addHatch({
      setDate: effectiveDate,
      eggsSet: enteredEggs,
      hatched: 0,
      status: "incubating",
      note: f.note.trim(),
    });
    toast.success(`${fmtNum(enteredEggs)} अंडी हॅचरीत सेट केली (साठ्यातून वजा)`);
    setF({ setDate: today || todayStr(), eggsSet: "", note: "" });
  };

  const list = [...d.hatches].sort((a, b) => b.setDate.localeCompare(a.setDate));

  return (
    <Panel>
      <SectionHeader
        title="इनक्युबेटर नोंदी"
        sub="अंडी सेट करताच साठ्यातून वजा होतात; पिल्ले निघाल्यावर 'Hatch Complete' करा"
      />
      <div className="mb-3 grid grid-cols-1 gap-2 text-xs @2xs:grid-cols-2">
        <div className="min-w-0 rounded-xl bg-tint-amber px-3 py-2 font-bold text-tint-amber-ink">
          विक्रीयोग्य अंडी साठा: <span className="tabular-nums">{fmtNum(eggsAvailable)}</span>
        </div>
        <div className="min-w-0 rounded-xl bg-tint-sky px-3 py-2 font-bold text-tint-sky-ink">
          सध्या इनक्युबेटरमध्ये: <span className="tabular-nums">{fmtNum(activeIncubating)}</span>
        </div>
      </div>

      <form onSubmit={submit} className="grid gap-2.5">
        <div className="grid grid-cols-1 gap-2 @sm:grid-cols-2">
          <label className="grid gap-1">
            <span className="text-sm font-semibold">अंडी ठेवल्याची तारीख</span>
            <input
              type="date"
              required
              className={input}
              value={f.setDate}
              onChange={(e) => setF({ ...f, setDate: e.target.value })}
            />
          </label>
          <label className="grid gap-1">
            <span className="text-sm font-semibold">ठेवलेली अंडी</span>
            <input
              required
              inputMode="numeric"
              className={input}
              placeholder="उदा. 50"
              value={f.eggsSet}
              onChange={(e) => setF({ ...f, eggsSet: e.target.value })}
            />
          </label>
        </div>
        {enteredEggs > 0 ? (
          <div className="rounded-xl border border-primary/20 bg-tint-green px-3 py-2 text-xs font-bold text-tint-green-ink">
            अंडी सेट केल्यानंतर शिल्लक साठा:{" "}
            <span className={remainingAfterSet < 0 ? "text-destructive" : "tabular-nums"}>
              {fmtNum(remainingAfterSet)}
            </span>
          </div>
        ) : null}
        <input
          className={input}
          placeholder="टीप (उदा. बॅच नाव)"
          value={f.note}
          onChange={(e) => setF({ ...f, note: e.target.value })}
        />
        <Button type="submit">
          <Egg />
          अंडी हॅचरीत सेट करा
        </Button>
      </form>

      <div className="mt-3 grid gap-2">
        {list.length === 0 ? (
          <EmptyNote>अजून नोंदी नाहीत</EmptyNote>
        ) : (
          list.map((h) => {
            const isIncubating =
              h.status === "incubating" || (h.status === undefined && h.hatched === 0);
            const rate = h.eggsSet ? Math.round((h.hatched / h.eggsSet) * 100) : 0;
            return (
              <div
                key={h.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-semibold">
                    <span>
                      {formatDate(h.setDate)} · {fmtNum(h.eggsSet)} अंडी सेट
                    </span>
                    <span
                      className={
                        isIncubating
                          ? "rounded-md bg-tint-amber px-2 py-0.5 text-[11px] font-bold text-tint-amber-ink"
                          : "rounded-md bg-tint-green px-2 py-0.5 text-[11px] font-bold text-tint-green-ink"
                      }
                    >
                      {isIncubating ? "उबवणी सुरू" : `निघाली: ${fmtNum(h.hatched)} पिल्ले`}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    {isIncubating
                      ? "पिल्ले निघाल्यानंतर 'Hatch Complete' वर क्लिक करून जिवंत पिल्ले नोंदवा"
                      : `उबवणी दर ${rate}%${h.hatchDate ? ` · तारीख ${formatDate(h.hatchDate)}` : ""}`}
                    {h.note ? ` · ${h.note}` : ""}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {isIncubating ? (
                    <Button
                      size="sm"
                      variant="soft"
                      onClick={() => open("hatch", { editId: h.id, hatchAction: "complete" })}
                    >
                      <CheckCircle2 className="size-3.5" />
                      Hatch Complete
                    </Button>
                  ) : null}
                  <RowActions
                    onEdit={() =>
                      open("hatch", {
                        editId: h.id,
                        ...(isIncubating ? {} : { hatchAction: "complete" }),
                      })
                    }
                    onDelete={() => farm.deleteHatch(h.id)}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </Panel>
  );
}

function Plans() {
  const [f, setF] = useState({ name: "", phone: "", village: "", plan: "monthly" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from("early_access_leads").insert({
      name: f.name.trim(),
      phone: f.phone.trim(),
      village: f.village.trim(),
      plan: f.plan,
    });
    setBusy(false);
    if (error) toast.error("नोंद पाठवता आली नाही. पुन्हा प्रयत्न करा.");
    else setDone(true);
  };
  const plan = (id: string, price: string, per: string, extra?: string) => (
    <button
      type="button"
      onClick={() => setF({ ...f, plan: id })}
      className={`rounded-2xl border p-3 text-left ${f.plan === id ? "border-primary bg-secondary" : "bg-card"}`}
    >
      <div className="text-2xl font-extrabold text-primary">{price}</div>
      <div className="text-xs text-muted-foreground">{per}</div>
      {extra ? <div className="mt-1 text-xs font-semibold text-gold-deep">{extra}</div> : null}
    </button>
  );
  return (
    <Panel>
      <SectionHeader title="ॲप प्लॅन" sub="लवकर नोंदणी करा" />
      <div className="grid grid-cols-1 gap-2 @2xs:grid-cols-2">
        {plan("monthly", `₹${PURCHASES.monthly.price}`, "मासिक PRO")}
        {plan("yearly", `₹${PURCHASES.yearly.price}`, "वार्षिक PRO", "₹99 चे ई-बुक पूर्णपणे मोफत!")}
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2 @sm:grid-cols-2">
        <Button asChild>
          <a href={PURCHASES.monthly.url} target="_blank" rel="noopener noreferrer">
            मासिक PRO घ्या
          </a>
        </Button>
        <Button asChild variant="gold">
          <a href={PURCHASES.yearly.url} target="_blank" rel="noopener noreferrer">
            वार्षिक PRO घ्या
          </a>
        </Button>
      </div>
      {done ? (
        <p className="mt-3 rounded-xl bg-secondary p-3 text-sm font-semibold text-primary">
          धन्यवाद! आम्ही लवकरच तुमच्याशी संपर्क करू.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-3 grid gap-2.5">
          <input
            required
            className={input}
            placeholder="तुमचे नाव"
            value={f.name}
            onChange={(e) => setF({ ...f, name: e.target.value })}
          />
          <input
            required
            inputMode="tel"
            pattern="[0-9+ ]{10,14}"
            className={input}
            placeholder="मोबाईल नंबर"
            value={f.phone}
            onChange={(e) => setF({ ...f, phone: e.target.value })}
          />
          <input
            className={input}
            placeholder="गाव / शहर"
            value={f.village}
            onChange={(e) => setF({ ...f, village: e.target.value })}
          />
          <Button type="submit" disabled={busy}>
            <Send />
            लवकर प्रवेश मिळवा
          </Button>
        </form>
      )}
    </Panel>
  );
}

function Lab() {
  const hasFreeEbook = useHasFreeEbook();

  return (
    <div className="grid gap-5">
      <PageTitle title="फार्म लॅब" sub="आमचे प्रयोग आणि अनुभव" />
      <Panel>
        <SectionHeader title="घरगुती थर्माकोल इनक्युबेटर" sub="वाडीकोतावडे, ता. पाटण, जि. सातारा" />
        <p className="text-sm leading-relaxed">
          आम्ही घरीच थर्माकोलच्या पेटीपासून इनक्युबेटर बनवला. पहिल्या प्रयत्नात शिकत शिकत 3 पिल्ले निघाली आणि ती
          आज 23 दिवसांची निरोगी पिल्ले आहेत. अनुभवातून तापमान व आर्द्रता सुधारली आणि नवीन बॅचमध्ये 10 पैकी 10
          पिल्ले निघाली!
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2 text-center @2xs:grid-cols-2">
          <div className="min-w-0 rounded-2xl bg-secondary p-3">
            <div className="text-xs text-muted-foreground">पहिली बॅच</div>
            <div className="text-xl font-extrabold text-primary">3 पिल्ले</div>
            <div className="text-xs">आता 23 दिवसांची</div>
          </div>
          <div className="min-w-0 rounded-2xl bg-pine p-3 text-pine-foreground">
            <div className="text-xs opacity-80">नवीन बॅच</div>
            <div className="text-xl font-extrabold">10/10</div>
            <div className="text-xs">100% उबवणी दर</div>
          </div>
        </div>
        {hasFreeEbook ? (
          <Button
            asChild
            size="xl"
            className="mt-4 w-full bg-pine text-pine-foreground hover:bg-primary-deep"
          >
            <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer">
              <BookOpen />
              मोफत ई-बुक वाचा (अनलॉक)
            </a>
          </Button>
        ) : (
          <Button asChild size="xl" className="mt-4 w-full">
            <a href={EBOOK_URL} target="_blank" rel="noopener noreferrer">
              <BookOpen />
              ई-बुक खरेदी करा (₹99)
            </a>
          </Button>
        )}
      </Panel>
      {!hasFreeEbook ? (
        <Button asChild variant="outline">
          <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer">
            <BookOpen />
            ई-बुक झलक
          </a>
        </Button>
      ) : null}
      <HatchLog />
      <Plans />
      <p className="flex items-center justify-center gap-1 text-center text-xs text-muted-foreground">
        <FlaskConical className="size-3.5" />
        support@gavranfarm.in
      </p>
    </div>
  );
}
