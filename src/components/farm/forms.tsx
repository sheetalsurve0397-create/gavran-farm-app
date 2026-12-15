import {
  AlertTriangle,
  Banknote,
  Bird,
  Calendar,
  ChevronDown,
  ChevronUp,
  Egg,
  FlaskConical,
  HandCoins,
  Layers,
  Receipt,
  Scale,
  ShoppingCart,
  Syringe,
  UserPlus,
  Wallet,
  Wheat,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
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
  batchBirds,
  cashBankBalances,
  customerBalance,
  eggStock,
  FEED_TYPES,
  feedStock,
  inferPayMode,
  isBatchActive,
  supplierLedgers,
  totalBirds,
} from "@/lib/farm/calc";
import { formatDate, todayStr } from "@/lib/farm/dates";
import { fmtKg, fmtNum, fmtRupee, fromKg, toKg, type FeedUnit } from "@/lib/farm/format";
import { formatSaveToast } from "@/lib/farm/offline-queue";
import { farm, useFarm } from "@/lib/farm/store";
import {
  BATCH_KIND_LABELS,
  type BatchKind,
  type PayMode,
  SALE_ITEM_LABELS,
  SALE_ITEM_UNITS,
  type SaleItem,
} from "@/lib/farm/types";
import { scheduleForBatch } from "@/lib/farm/vaccines";
import { cn } from "@/lib/utils";
import { useForms, type FormKind } from "./forms-context";
import { useIsProLocked } from "./pro-activation";
import { FarmTypeDialog, ProSheetDialog } from "./promo-modals";
import { VetDisclaimer } from "./ui-bits";
import { VoiceMicButton } from "./voice-input";

const n = (v: string) => {
  const x = Number(v);
  return Number.isFinite(x) ? x : 0;
};
const str = (x: number | undefined) => (x ? String(x) : "");

function stripModePrefix(note: string | undefined): string {
  if (!note) return "";
  return note.replace(/^(रोख|ऑनलाईन-UPI|ऑनलाईन|बँक \/ UPI|बँक|उधारी)(\s*·\s*|\s*$)/u, "").trim();
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-semibold text-foreground">{label}</span>
      {children}
      {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

function NumInput(props: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  step?: string;
  max?: number | undefined;
  autoFocus?: boolean;
  voice?: boolean;
  voiceLabel?: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <input
        className="field min-w-0 flex-1"
        type="number"
        inputMode="decimal"
        min="0"
        max={props.max}
        step={props.step ?? "any"}
        value={props.value}
        placeholder={props.placeholder ?? "0"}
        autoFocus={props.autoFocus}
        onChange={(e) => props.onChange(e.target.value)}
      />
      {props.voice !== false ? (
        <VoiceMicButton
          mode="number"
          onResult={props.onChange}
          label={props.voiceLabel ?? "संख्या आवाजाने बोला"}
        />
      ) : null}
    </div>
  );
}

/** Quantity box with a किलो / ग्रॅम switch; value is converted to kg on save */
function FeedQty({
  value,
  unit,
  onValue,
  onUnit,
  autoFocus,
}: {
  value: string;
  unit: FeedUnit;
  onValue: (v: string) => void;
  onUnit: (u: FeedUnit) => void;
  autoFocus?: boolean;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
      <NumInput value={value} onChange={onValue} {...(autoFocus ? { autoFocus } : {})} />
      <div className="flex h-11 rounded-xl bg-muted p-1" role="radiogroup" aria-label="एकक">
        {(["kg", "g"] as const).map((u) => (
          <button
            key={u}
            type="button"
            role="radio"
            aria-checked={unit === u}
            onClick={() => onUnit(u)}
            className={cn(
              "rounded-lg px-2.5 text-sm font-semibold text-muted-foreground transition-colors",
              unit === u && "bg-card text-primary shadow-card",
            )}
          >
            {u === "kg" ? "किलो" : "ग्रॅम"}
          </button>
        ))}
      </div>
    </div>
  );
}

function DateInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      className="field"
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required
    />
  );
}

/** Uniform date picker header row with "आज" + "बदला" quick buttons */
function QuickDateField({
  label = "तारीख",
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const today = todayStr();
  const [editing, setEditing] = useState(value !== today);
  const isToday = value === today;

  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-foreground">{label}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onChange(today);
              setEditing(false);
            }}
            className={cn(
              "rounded-lg px-2.5 py-1 text-xs font-bold transition-colors",
              isToday ? "bg-pine text-pine-foreground" : "bg-secondary text-primary hover:bg-muted",
            )}
          >
            आज
          </button>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="rounded-lg border border-card-line bg-background px-2.5 py-1 text-xs font-bold text-primary hover:bg-muted"
          >
            बदला
          </button>
        </div>
      </div>
      {editing ? (
        <DateInput value={value} onChange={onChange} />
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="flex h-10 w-full items-center gap-2 rounded-xl border border-input bg-background px-3 text-left text-sm font-semibold text-foreground"
        >
          <Calendar className="size-4 text-primary" />
          <span>{formatDate(value)}</span>
        </button>
      )}
    </div>
  );
}

/** Collapsible "+ इतर ऐच्छिक तपशील" disclosure for note / remarks */
function OptionalNoteField({
  value,
  onChange,
  placeholder = "उदा. शेरा किंवा विशेष नोंद",
  defaultOpen = false,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen || Boolean(value.trim()));
  return (
    <div className="grid gap-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between rounded-xl border border-dashed border-card-line bg-muted/40 px-3 py-2 text-xs font-bold text-primary hover:bg-muted"
      >
        <span>+ इतर ऐच्छिक तपशील</span>
        {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
      </button>
      {open ? (
        <Field label="टीप / शेरा">
          <div className="flex min-w-0 items-center gap-1.5">
            <input
              className="field min-w-0 flex-1"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
            />
            <VoiceMicButton
              mode="text"
              label="टीप आवाजाने बोला"
              onResult={(spoken) => onChange(value.trim() ? `${value.trim()} ${spoken}` : spoken)}
            />
          </div>
        </Field>
      ) : null}
    </div>
  );
}

function Shell({
  title,
  desc,
  children,
  onSubmit,
  submitLabel = "नोंद जतन करा",
}: {
  title: string;
  desc?: string;
  children: ReactNode;
  onSubmit: () => boolean;
  submitLabel?: string;
}) {
  const { close } = useForms();
  const handle = (e: FormEvent) => {
    e.preventDefault();
    if (onSubmit()) close();
  };
  return (
    <>
      <DialogHeader className="text-left">
        <DialogTitle className="font-display text-xl font-extrabold text-primary">
          {title}
        </DialogTitle>
        {desc ? <DialogDescription>{desc}</DialogDescription> : null}
      </DialogHeader>
      <form onSubmit={handle} className="grid gap-3.5">
        {children}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <Button type="button" variant="soft" size="xl" onClick={close}>
            रद्द करा
          </Button>
          <Button
            type="submit"
            size="xl"
            className="bg-pine text-pine-foreground hover:bg-primary-deep"
          >
            {submitLabel}
          </Button>
        </div>
      </form>
    </>
  );
}

function BatchSelect({
  value,
  onChange,
  allowNone = true,
}: {
  value: string;
  onChange: (v: string) => void;
  allowNone?: boolean;
}) {
  const d = useFarm();
  return (
    <select
      className="field"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required={!allowNone}
    >
      {allowNone ? <option value="">सर्व / बॅच नाही</option> : <option value="">बॅच निवडा</option>}
      {d.batches.map((b) => (
        <option key={b.id} value={b.id}>
          {b.name} ({fmtNum(batchBirds(d, b.id))} पक्षी)
        </option>
      ))}
    </select>
  );
}

const UPDATE_LABEL = "बदल जतन करा";

/** 1. "एकत्र रोजची नोंद" form */
function DailyForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.daily.find((x) => x.id === preset.editId) : undefined;
  const feed0 = fromKg(ex?.feedUsedKg ?? 0);
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [batchId, setBatchId] = useState(
    ex
      ? ex.batchId
      : preset.batchId
        ? preset.batchId
        : d.batches.length === 1
          ? (d.batches[0]?.id ?? "")
          : "",
  );
  const [feedType, setFeedType] = useState(ex?.feedType ?? "लेयर खाद्य");
  const [eggs, setEggs] = useState(str(ex?.eggs));
  const [broken, setBroken] = useState(str(ex?.brokenEggs));
  const [homeEggs, setHomeEggs] = useState(str(ex?.homeEggs));
  const [feed, setFeed] = useState(feed0.value);
  const [unit, setUnit] = useState<FeedUnit>(feed0.unit);
  const [mortality, setMortality] = useState(str(ex?.mortality));
  const [note, setNote] = useState(ex?.note ?? "");

  const feedUsedKg = toKg(n(feed), unit);
  const currentFeedStock = feedStock(d) + (ex ? ex.feedUsedKg : 0);
  const remainingFeedAfter = Math.round((currentFeedStock - feedUsedKg) * 100) / 100;
  const duplicateOnDate = !ex && d.daily.some((e) => e.date === date);

  return (
    <Shell
      title={ex ? "रोजची नोंद संपादित करा" : "एकत्र रोजची नोंद"}
      desc="अंडी, घरगुती वापर, वापरलेले खाद्य आणि मृत पक्षी एकाच वेळी नोंदवा."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (!eggs && !broken && !homeEggs && !feed && !mortality) {
          toast.error("किमान एक आकडा भरा");
          return false;
        }
        if (n(broken) + n(homeEggs) > n(eggs) && n(eggs) > 0) {
          toast.error("फुटलेली व घरगुती अंडी एकूण अंड्यांपेक्षा जास्त असू शकत नाहीत");
          return false;
        }
        const rec = {
          date,
          batchId,
          feedType,
          eggs: n(eggs),
          brokenEggs: n(broken),
          homeEggs: n(homeEggs),
          feedUsedKg,
          mortality: n(mortality),
          note,
        };
        if (ex) farm.updateDaily(ex.id, rec);
        else farm.addDaily(rec);
        toast.success(formatSaveToast(ex ? "नोंद अपडेट झाली" : "रोजची नोंद जतन झाली"));
        return true;
      }}
    >
      {duplicateOnDate ? (
        <div className="flex items-start gap-2 rounded-xl border border-alert-line bg-alert p-2.5 text-xs font-semibold text-alert-ink">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>
            {formatDate(date)} साठी आजची नोंद आधीच जतन आहे. दुहेरी नोंद टाळण्यासाठी खात्री करून जतन करा.
          </span>
        </div>
      ) : null}

      <QuickDateField value={date} onChange={setDate} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="खाद्य प्रकार">
          <select className="field" value={feedType} onChange={(e) => setFeedType(e.target.value)}>
            {FEED_TYPES.map((ft) => (
              <option key={ft} value={ft}>
                {ft}
              </option>
            ))}
          </select>
        </Field>
        <Field label="बॅच (ऐच्छिक)">
          <BatchSelect value={batchId} onChange={setBatchId} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <Field label="आजची अंडी">
          <NumInput value={eggs} onChange={setEggs} step="1" autoFocus />
        </Field>
        <Field label="फुटलेली अंडी">
          <NumInput value={broken} onChange={setBroken} step="1" />
        </Field>
        <Field label="घरगुती वापर">
          <NumInput value={homeEggs} onChange={setHomeEggs} step="1" />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="आज वापरलेले खाद्य (किलो)">
          <FeedQty value={feed} unit={unit} onValue={setFeed} onUnit={setUnit} />
        </Field>
        <Field label="आज मृत्यू झालेले पक्षी">
          <NumInput value={mortality} onChange={setMortality} step="1" />
        </Field>
      </div>

      <div className="rounded-xl border border-primary/20 bg-tint-green px-3.5 py-2.5 text-sm font-bold text-tint-green-ink">
        सध्याच्या साठ्यानंतर खाद्य: <span className="tabular-nums">{fmtKg(remainingFeedAfter)}</span>
      </div>

      <OptionalNoteField value={note} onChange={setNote} placeholder="उदा. पाणी बदलले" />
    </Shell>
  );
}

/** 2. "अंडी / खाद्य" focused daily eggs & feed form */
function EggsFeedForm() {
  const d = useFarm();
  const [date, setDate] = useState(todayStr());
  const [feedType, setFeedType] = useState("लेयर खाद्य");
  const [eggs, setEggs] = useState("");
  const [broken, setBroken] = useState("");
  const [homeEggs, setHomeEggs] = useState("");
  const [feed, setFeed] = useState("");
  const [unit, setUnit] = useState<FeedUnit>("kg");
  const [note, setNote] = useState("");

  const feedUsedKg = toKg(n(feed), unit);
  const remainingFeedAfter = Math.round((feedStock(d) - feedUsedKg) * 100) / 100;

  return (
    <Shell
      title="अंडी / खाद्य"
      desc="मिळालेली अंडी, घरगुती वापर आणि वापरलेल्या खाद्याची नोंद."
      onSubmit={() => {
        if (!eggs && !broken && !homeEggs && !feed) {
          toast.error("अंडी किंवा खाद्य प्रमाण भरा");
          return false;
        }
        if (n(broken) + n(homeEggs) > n(eggs) && n(eggs) > 0) {
          toast.error("फुटलेली व घरगुती अंडी एकूण अंड्यांपेक्षा जास्त असू शकत नाहीत");
          return false;
        }
        farm.addDaily({
          date,
          batchId: d.batches.length === 1 ? (d.batches[0]?.id ?? "") : "",
          feedType,
          eggs: n(eggs),
          brokenEggs: n(broken),
          homeEggs: n(homeEggs),
          feedUsedKg,
          mortality: 0,
          note: note.trim(),
        });
        toast.success(formatSaveToast("अंडी / खाद्य नोंद जतन झाली"));
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />

      <Field label="खाद्य प्रकार">
        <select className="field" value={feedType} onChange={(e) => setFeedType(e.target.value)}>
          {FEED_TYPES.map((ft) => (
            <option key={ft} value={ft}>
              {ft}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <Field label="मिळालेली अंडी">
          <NumInput value={eggs} onChange={setEggs} step="1" autoFocus />
        </Field>
        <Field label="फुटलेली अंडी">
          <NumInput value={broken} onChange={setBroken} step="1" />
        </Field>
        <Field label="घरगुती वापर (अंडी)">
          <NumInput value={homeEggs} onChange={setHomeEggs} step="1" />
        </Field>
      </div>

      <Field label="आज वापरलेले खाद्य (किलो)">
        <FeedQty value={feed} unit={unit} onValue={setFeed} onUnit={setUnit} />
      </Field>

      <div className="rounded-xl border border-primary/20 bg-tint-green px-3.5 py-2.5 text-sm font-bold text-tint-green-ink">
        सध्याच्या साठ्यानंतर खाद्य: <span className="tabular-nums">{fmtKg(remainingFeedAfter)}</span>
      </div>

      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

/** 3. "विक्री" form with tray calculator, inline new customer, payment channel & live bill bar */
function SaleForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.sales.find((x) => x.id === preset.editId) : undefined;
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [customerId, setCustomerId] = useState(ex?.customerId ?? preset.customerId ?? "");
  const [newCustomerMode, setNewCustomerMode] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [item, setItem] = useState<SaleItem>(ex?.item ?? "eggs");
  const [batchId, setBatchId] = useState(ex?.batchId ?? "");
  const [countInTrays, setCountInTrays] = useState(!ex);
  const [trays, setTrays] = useState("");
  const [looseEggs, setLooseEggs] = useState("");
  const [qty, setQty] = useState(str(ex?.qty));
  const [rate, setRate] = useState(str(ex?.rate));
  const [paid, setPaid] = useState(ex ? String(ex.paid) : "");
  const initialSaleMode: "रोख" | "ऑनलाइन-UPI" | "बँक" = ex
    ? ex.note.startsWith("ऑनलाइन-UPI")
      ? "ऑनलाइन-UPI"
      : inferPayMode(ex.payMode, ex.note) === "bank"
        ? "बँक"
        : "रोख"
    : "रोख";
  const [payMode, setPayMode] = useState<"रोख" | "ऑनलाइन-UPI" | "बँक">(initialSaleMode);
  const [note, setNote] = useState(stripModePrefix(ex?.note));

  const effectiveQty =
    item === "eggs" && countInTrays ? Math.max(0, n(trays) * 30 + n(looseEggs)) : n(qty);
  const total = Math.round(effectiveQty * n(rate) * 100) / 100;
  const paidVal = Math.min(total, n(paid));
  const due = Math.max(0, total - paidVal);

  const eggsAvailable = eggStock(d) + (ex && ex.item === "eggs" ? ex.qty : 0);
  const birdsAvailable =
    (batchId ? Math.max(0, batchBirds(d, batchId)) : Math.max(0, totalBirds(d))) +
    (ex && ex.item === "birds" && (ex.batchId ?? "") === batchId ? ex.qty : 0);
  const updatedEggsStock = item === "eggs" ? eggsAvailable - effectiveQty : eggsAvailable;
  const updatedBirdsStock = item === "birds" ? birdsAvailable - effectiveQty : birdsAvailable;
  const selectedCustomerName = d.customers.find((c) => c.id === customerId)?.name ?? "";

  return (
    <Shell
      title={ex ? "विक्री संपादित करा" : "विक्री"}
      desc="विक्री, अंडी ट्रे मोजणी आणि उधारीचा हिशोब."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (effectiveQty <= 0) {
          toast.error("संख्या / प्रमाण भरा");
          return false;
        }
        if (n(paid) > total && total > 0) {
          toast.error("मिळालेले पैसे एकूण बिलापेक्षा जास्त आहेत");
          return false;
        }
        if (due > 0 && !customerId && !customerName.trim()) {
          toast.error("उधारीसाठी ग्राहक निवडा किंवा ग्राहकाचे नाव भरा");
          return false;
        }
        if (item === "eggs" && effectiveQty > eggsAvailable) {
          toast.error(`शिल्लक अंडी फक्त ${fmtNum(eggsAvailable)} आहेत`);
          return false;
        }

        let finalCustomerId = customerId;
        if (!finalCustomerId && (newCustomerMode || customerName.trim())) {
          if (customerName.trim()) {
            finalCustomerId = farm.addCustomer({
              name: customerName.trim(),
              phone: customerPhone.trim(),
              village: "",
            });
          }
        }

        const modeNote = [payMode, note.trim()].filter(Boolean).join(" · ");
        const storedPayMode: PayMode = payMode === "रोख" ? "cash" : "bank";
        const rec = {
          date,
          customerId: finalCustomerId,
          item,
          batchId: item === "birds" ? batchId : "",
          qty: effectiveQty,
          rate: n(rate),
          total,
          paid: paidVal,
          payMode: storedPayMode,
          note: modeNote,
        };
        if (ex) farm.updateSale(ex.id, rec);
        else farm.addSale(rec);
        toast.success(
          formatSaveToast(
            ex
              ? "विक्री अपडेट झाली"
              : due > 0
                ? `विक्री जतन झाली · ${fmtRupee(due)} उधारी`
                : "विक्री जतन झाली",
          ),
        );
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />

      <Field label="ग्राहक निवडा">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
          <select
            className="field"
            value={newCustomerMode ? "__new__" : customerId}
            onChange={(e) => {
              const v = e.target.value;
              if (v === "__new__") {
                setNewCustomerMode(true);
                setCustomerId("");
              } else {
                setNewCustomerMode(false);
                setCustomerId(v);
              }
            }}
          >
            <option value="">रोख ग्राहक (नाव नाही)</option>
            {d.customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            {!ex ? <option value="__new__">+ नवीन ग्राहक</option> : null}
          </select>
          {!ex ? (
            <Button
              type="button"
              variant="soft"
              className="h-11"
              onClick={() => {
                setNewCustomerMode((v) => !v);
                setCustomerId("");
              }}
            >
              + नवीन ग्राहक
            </Button>
          ) : null}
        </div>
      </Field>

      {newCustomerMode || (!customerId && !ex) ? (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Field label="ग्राहकाचे नाव">
            <div className="flex min-w-0 items-center gap-1.5">
              <input
                className="field min-w-0 flex-1"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="उदा. रमेश पाटील"
              />
              <VoiceMicButton
                mode="text"
                label="ग्राहकाचे नाव आवाजाने बोला"
                onResult={setCustomerName}
              />
            </div>
          </Field>
          <Field label="मोबाईल (ऐच्छिक)">
            <input
              className="field"
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="98xxxxxxxx"
            />
          </Field>
        </div>
      ) : (
        <div className="rounded-xl bg-muted/60 px-3 py-2 text-xs font-semibold text-foreground">
          ग्राहकाचे नाव: <span className="text-primary">{selectedCustomerName || "रोख ग्राहक"}</span>
        </div>
      )}

      <div className="grid gap-1.5">
        <span className="text-sm font-semibold text-foreground">काय विकले?</span>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "eggs", label: "अंडी" },
              { id: "birds", label: "पक्षी" },
              { id: "other", label: "इतर" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setItem(opt.id)}
              className={cn(
                "rounded-xl border px-3 py-2 text-sm font-bold transition-colors",
                item === opt.id
                  ? "border-pine bg-pine text-pine-foreground"
                  : "bg-background text-foreground",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {item === "birds" ? (
        <Field label="कोणत्या बॅचमधून">
          <BatchSelect value={batchId} onChange={setBatchId} />
        </Field>
      ) : null}

      {item === "eggs" ? (
        <div className="grid gap-2 rounded-2xl border border-card-line bg-muted/40 p-3">
          <label className="flex items-center justify-between gap-2 text-xs font-bold text-primary">
            <span>ट्रेमध्ये मोजा (1 ट्रे = 30 अंडी)</span>
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={countInTrays}
              onChange={(e) => {
                const next = e.target.checked;
                setCountInTrays(next);
                if (!next) setQty(String(effectiveQty || ""));
              }}
            />
          </label>
          {countInTrays ? (
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="ट्रे (30 अंडी)">
                <NumInput value={trays} onChange={setTrays} step="1" autoFocus />
              </Field>
              <Field label="सुटी अंडी">
                <NumInput value={looseEggs} onChange={setLooseEggs} step="1" />
              </Field>
            </div>
          ) : null}
          <div className="text-xs font-semibold text-muted-foreground">
            शिल्लक अंडी: <b className="text-foreground">{fmtNum(eggsAvailable)}</b>
            {countInTrays ? (
              <>
                {" "}
                · एकूण अंडी: <b className="text-primary">{fmtNum(effectiveQty)}</b>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label={`संख्या / प्रमाण (${SALE_ITEM_UNITS[item]})`}>
          <NumInput
            value={item === "eggs" && countInTrays ? String(effectiveQty) : qty}
            onChange={(v) => {
              if (item === "eggs" && countInTrays) setCountInTrays(false);
              setQty(v);
            }}
            autoFocus={item !== "eggs" || !countInTrays}
          />
        </Field>
        <Field label="एक दर (₹)">
          <NumInput value={rate} onChange={setRate} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
        <Field label="आता मिळालेले पैसे (₹)">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-1.5">
            <NumInput value={paid} onChange={setPaid} />
            <Button
              type="button"
              variant="soft"
              className="h-11 px-2.5"
              onClick={() => setPaid(String(total))}
            >
              पूर्ण
            </Button>
          </div>
        </Field>
        <div className="grid gap-1.5">
          <span className="text-sm font-semibold text-foreground">पैसे कुठे मिळाले?</span>
          <div className="grid grid-cols-3 gap-1">
            {(["रोख", "ऑनलाइन-UPI", "बँक"] as const).map((pm) => (
              <button
                key={pm}
                type="button"
                onClick={() => setPayMode(pm)}
                className={cn(
                  "h-11 rounded-xl border px-1 text-[11px] font-bold transition-colors",
                  payMode === pm
                    ? "border-gold bg-gold text-gold-foreground"
                    : "bg-background text-muted-foreground",
                )}
              >
                {pm === "ऑनलाइन-UPI" ? "UPI" : pm}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-2 rounded-2xl border border-primary/20 bg-tint-green px-3.5 py-3 text-xs font-bold text-tint-green-ink sm:text-sm">
        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-extrabold text-primary">
          <span data-no-translate>{d.settings.farmName?.trim() || "माझा पोल्ट्री फार्म"}</span>
          <span>थेट हिशोब व साठा</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="rounded-xl bg-card/90 px-2.5 py-2">
            <div className="text-[11px] font-semibold text-muted-foreground">एकूण बिल</div>
            <div className="font-display text-base font-extrabold text-primary tabular-nums">
              {fmtRupee(total)}
            </div>
          </div>
          <div className="rounded-xl bg-card/90 px-2.5 py-2">
            <div className="text-[11px] font-semibold text-muted-foreground">उधारी बाकी</div>
            <div
              className={cn(
                "font-display text-base font-extrabold tabular-nums",
                due > 0 ? "text-destructive" : "text-primary",
              )}
            >
              {fmtRupee(due)}
            </div>
            <div className="text-[10px] font-semibold text-muted-foreground tabular-nums">
              मिळाले: {fmtRupee(paidVal)}
            </div>
          </div>
          <div className="rounded-xl bg-card/90 px-2.5 py-2">
            <div className="text-[11px] font-semibold text-muted-foreground">अपडेटेड साठा</div>
            {item === "eggs" ? (
              <>
                <div
                  className={cn(
                    "font-display text-base font-extrabold tabular-nums",
                    updatedEggsStock < 0 ? "text-destructive" : "text-primary",
                  )}
                >
                  {fmtNum(updatedEggsStock)} अंडी
                </div>
                <div className="text-[10px] font-semibold text-muted-foreground tabular-nums">
                  आधी: {fmtNum(eggsAvailable)}
                </div>
              </>
            ) : item === "birds" ? (
              <>
                <div
                  className={cn(
                    "font-display text-base font-extrabold tabular-nums",
                    updatedBirdsStock < 0 ? "text-destructive" : "text-primary",
                  )}
                >
                  {fmtNum(updatedBirdsStock)} पक्षी
                </div>
                <div className="text-[10px] font-semibold text-muted-foreground tabular-nums">
                  आधी: {fmtNum(birdsAvailable)}
                </div>
              </>
            ) : (
              <div className="font-display text-sm font-extrabold text-foreground tabular-nums">
                {fmtNum(effectiveQty)} {SALE_ITEM_UNITS[item]}
              </div>
            )}
          </div>
        </div>
      </div>

      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

/** FeedPurchase edit form (kept for editing existing feedPurchases from reports/feed-health) */
function FeedForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.feedPurchases.find((x) => x.id === preset.editId) : undefined;
  const q0 = fromKg(ex?.qtyKg ?? 0);
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [feedType, setFeedType] = useState(ex?.feedType ?? "लेयर खाद्य");
  const [qty, setQty] = useState(q0.value);
  const [unit, setUnit] = useState<FeedUnit>(q0.unit);
  const [rate, setRate] = useState(str(ex?.ratePerKg));
  const [paid, setPaid] = useState(ex ? String(ex.paid ?? ex.total) : "");
  const [payMode, setPayMode] = useState<PayMode>(ex?.payMode ?? "cash");
  const [supplier, setSupplier] = useState(ex?.supplier ?? preset.supplier ?? "");
  const qtyKg = toKg(n(qty), unit);
  const total = Math.round(qtyKg * n(rate) * 100) / 100;
  const paidVal = paid === "" ? total : Math.min(total, n(paid));
  const due = Math.max(0, total - paidVal);
  return (
    <Shell
      title={ex ? "खाद्य खरेदी संपादित करा" : "खाद्य खरेदी नोंद"}
      desc={`खरेदी केलेले खाद्य शिल्लक साठ्यात जोडले जाते. सध्या: ${fmtKg(feedStock(d))}`}
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (qtyKg <= 0) {
          toast.error("खाद्य किती किलो / ग्रॅम ते भरा");
          return false;
        }
        const rec = {
          date,
          feedType,
          qtyKg,
          ratePerKg: n(rate),
          total,
          paid: paidVal,
          payMode,
          supplier,
        };
        if (ex) farm.updateFeedPurchase(ex.id, rec);
        else farm.addFeedPurchase(rec);
        toast.success(formatSaveToast(ex ? "खरेदी अपडेट झाली" : `${fmtKg(qtyKg)} खाद्य साठ्यात जोडले`));
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />
      <Field label="खाद्य प्रकार">
        <select className="field" value={feedType} onChange={(e) => setFeedType(e.target.value)}>
          {FEED_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>
      <Field
        label="प्रमाण"
        hint={qtyKg > 0 ? `= ${fmtKg(qtyKg)} · 1 पोते = 50 किलो` : "1 पोते = 50 किलो"}
      >
        <FeedQty value={qty} unit={unit} onValue={setQty} onUnit={setUnit} autoFocus />
      </Field>
      <Field label="दर (₹ / किलो)">
        <NumInput value={rate} onChange={setRate} />
      </Field>
      <div className="rounded-2xl bg-muted p-3 text-sm">
        <div className="flex justify-between">
          <span>एकूण खर्च</span>
          <b>{fmtRupee(total)}</b>
        </div>
        {due > 0 ? (
          <div className="mt-1 flex justify-between text-muted-foreground">
            <span>देणे बाकी</span>
            <b className="text-destructive">{fmtRupee(due)}</b>
          </div>
        ) : null}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
        <Field label="दिलेली रक्कम (₹)" hint="रिकामे ठेवल्यास पूर्ण मानले जाईल">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-1.5">
            <NumInput value={paid} onChange={setPaid} placeholder={String(total)} />
            <Button
              type="button"
              variant="soft"
              className="h-11 px-2.5"
              onClick={() => setPaid(String(total))}
            >
              पूर्ण
            </Button>
          </div>
        </Field>
        <div className="grid gap-1.5">
          <span className="text-sm font-semibold text-foreground">पैसे कुठून दिले?</span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: "cash", label: "रोख" },
                { id: "bank", label: "ऑनलाईन / बँक" },
              ] as const
            ).map((src) => (
              <button
                key={src.id}
                type="button"
                onClick={() => setPayMode(src.id)}
                className={cn(
                  "h-11 rounded-xl border text-xs font-bold transition-colors",
                  payMode === src.id
                    ? "border-pine bg-pine text-pine-foreground"
                    : "bg-background text-muted-foreground",
                )}
              >
                {src.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Field label="विक्रेता / दुकान (ऐच्छिक)">
        <input className="field" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
      </Field>
    </Shell>
  );
}

/** 4. "खर्च / खरेदी" form */
const EXPENSE_TYPES = [
  "खाद्य",
  "पिल्ले / पक्षी खरेदी",
  "औषध",
  "लस",
  "औषध / लस",
  "हर्बल / आयुर्वेदिक",
  "फार्म साहित्य / उपकरणे",
  "मजुरी",
  "वीज",
  "इतर",
] as const;

function ExpenseForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? (d.expenses ?? []).find((x) => x.id === preset.editId) : undefined;
  const knownSuppliers = supplierLedgers(d).map((s) => s.supplier);

  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [category, setCategory] = useState<string>(ex?.category ?? EXPENSE_TYPES[0]);
  const [feedType, setFeedType] = useState("लेयर खाद्य");
  const [itemName, setItemName] = useState(ex && ex.title !== ex.category ? ex.title : "");
  const [expenseDetail, setExpenseDetail] = useState(
    ex && ex.title !== ex.category ? ex.title : "",
  );
  const [supplierChoice, setSupplierChoice] = useState(
    ex?.supplier ? (knownSuppliers.includes(ex.supplier) ? ex.supplier : "__new__") : "",
  );
  const [supplierName, setSupplierName] = useState(ex?.supplier ?? preset.supplier ?? "");
  const [amount, setAmount] = useState(str(ex?.amount));
  const [paid, setPaid] = useState(ex ? String(ex.paid) : "");
  const [feedQtyKg, setFeedQtyKg] = useState("");
  const [unitQty, setUnitQty] = useState("");
  const [paySource, setPaySource] = useState<"रोख" | "ऑनलाईन" | "उधारी">(() => {
    if (!ex) return "रोख";
    if (ex.paid < ex.amount) return "उधारी";
    return inferPayMode(ex.payMode, ex.note, ex.category) === "bank" ? "ऑनलाईन" : "रोख";
  });
  const [lastPayMode, setLastPayMode] = useState<PayMode>(() =>
    ex ? inferPayMode(ex.payMode, ex.note, ex.category) : "cash",
  );
  const [note, setNote] = useState(stripModePrefix(ex?.note));

  const totalAmt = n(amount);
  const paidVal = paid === "" ? totalAmt : Math.min(totalAmt, Math.max(0, n(paid)));
  const due = Math.max(0, totalAmt - paidVal);
  const finalSupplier =
    supplierChoice === "__new__" ? supplierName.trim() : supplierChoice || supplierName.trim();
  const categoryOptions = Array.from(
    new Set([...EXPENSE_TYPES, ...(ex?.category ? [ex.category] : [])]),
  );

  const isFeedExpense = category === "खाद्य";
  const isChicksExpense = category === "पिल्ले / पक्षी खरेदी" || category === "पिल्ले";
  const isHealthExpense =
    category === "औषध" ||
    category === "लस" ||
    category === "औषध / लस" ||
    category === "हर्बल / आयुर्वेदिक";
  const isEquipmentExpense = category === "फार्म साहित्य / उपकरणे";
  const isOtherExpense = !isFeedExpense && !isHealthExpense && !isChicksExpense;

  const boughtKg = isFeedExpense ? Math.max(0, n(feedQtyKg)) : 0;
  const boughtUnits = !isFeedExpense ? Math.max(0, n(unitQty)) : 0;
  const feedRatePerKg = isFeedExpense && totalAmt > 0 && boughtKg > 0 ? totalAmt / boughtKg : null;
  const unitRatePerPiece =
    !isFeedExpense && totalAmt > 0 && boughtUnits > 0 ? totalAmt / boughtUnits : null;

  return (
    <Shell
      title={ex ? "खरेदी / खर्च संपादित करा" : "खरेदी / खर्च नोंदवा"}
      desc="खाद्य, पिल्ले, औषधे, फार्म साहित्य किंवा इतर खर्च नोंदवा."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (isFeedExpense && totalAmt <= 0 && boughtKg <= 0) {
          toast.error("एकूण खर्च किंवा खरेदी केलेले खाद्य भरा");
          return false;
        }
        if (!isFeedExpense && totalAmt <= 0) {
          toast.error("एकूण खर्च भरा");
          return false;
        }
        if (due > 0 && !finalSupplier) {
          toast.error("उधारी असल्यास पुरवठादाराचे नाव भरा");
          return false;
        }

        const storedPayMode: PayMode =
          paySource === "ऑनलाईन" ? "bank" : paySource === "रोख" ? "cash" : lastPayMode;

        if (isFeedExpense && !ex && boughtKg > 0) {
          farm.addFeedPurchase({
            date,
            feedType,
            qtyKg: boughtKg,
            ratePerKg: Math.round((totalAmt / boughtKg) * 100) / 100,
            total: totalAmt,
            paid: paidVal,
            payMode: storedPayMode,
            supplier: finalSupplier,
          });
          toast.success(formatSaveToast(`${fmtKg(boughtKg)} खाद्य साठ्यात व खरेदीत जोडले`));
          return true;
        }

        const itemWithQty = (base: string, unitText: string) =>
          base.trim()
            ? boughtUnits > 0
              ? `${base.trim()} (${fmtNum(boughtUnits)} ${unitText})`
              : base.trim()
            : note.trim() || ex?.title || category;

        const computedTitle = isHealthExpense
          ? itemWithQty(itemName, "नग")
          : isChicksExpense
            ? itemWithQty(itemName, "पक्षी")
            : isOtherExpense
              ? itemWithQty(expenseDetail, "नग")
              : note.trim() || ex?.title || feedType || category;

        const rateHint =
          unitRatePerPiece !== null
            ? isChicksExpense
              ? `प्रति पिल्लू ₹ ${unitRatePerPiece.toFixed(2)}`
              : `प्रति नग ₹ ${unitRatePerPiece.toFixed(2)}`
            : "";

        const modeLabel =
          due > 0 && paidVal === 0 ? "उधारी" : storedPayMode === "bank" ? "ऑनलाईन" : "रोख";

        const rec = {
          date,
          category,
          title: computedTitle,
          amount: totalAmt,
          paid: paidVal,
          payMode: storedPayMode,
          supplier: finalSupplier,
          note: [modeLabel, rateHint, note.trim()].filter(Boolean).join(" · "),
        };
        if (ex) farm.updateExpense(ex.id, rec);
        else farm.addExpense(rec);
        toast.success(formatSaveToast(ex ? "खरेदी / खर्च अपडेट झाला" : "खरेदी / खर्च नोंदवला"));
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="खरेदी / खर्च प्रकार">
          <select className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>

        {isFeedExpense ? (
          <Field label="खाद्य प्रकार">
            <select
              className="field"
              value={feedType}
              onChange={(e) => setFeedType(e.target.value)}
            >
              {FEED_TYPES.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
          </Field>
        ) : null}

        {isChicksExpense ? (
          <Field label="पिल्ले / पक्षांची जात">
            <div className="flex min-w-0 items-center gap-1.5">
              <input
                className="field min-w-0 flex-1"
                list="chicks-expense-suggestions"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="उदा. सोनाली पिल्ले / अस्सल गावरान"
              />
              <VoiceMicButton mode="text" label="पिल्ले जात आवाजाने बोला" onResult={setItemName} />
            </div>
            <datalist id="chicks-expense-suggestions">
              <option value="सोनाली पिल्ले" />
              <option value="अस्सल गावरान पिल्ले" />
              <option value="कावेरी पिल्ले" />
              <option value="आर.आय.आर (RIR) पिल्ले" />
              <option value="कडकनाथ पिल्ले" />
              <option value="बॉयलर पिल्ले" />
            </datalist>
          </Field>
        ) : null}

        {isHealthExpense ? (
          <Field label="औषध / लसीचे नाव">
            <div className="flex min-w-0 items-center gap-1.5">
              <input
                className="field min-w-0 flex-1"
                list="health-expense-suggestions"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="उदा. लासोटा लस / कॅल्शियम"
              />
              <VoiceMicButton mode="text" label="औषध नाव आवाजाने बोला" onResult={setItemName} />
            </div>
            <datalist id="health-expense-suggestions">
              <option value="लासोटा लस" />
              <option value="गंबोरो लस" />
              <option value="मारक लस" />
              <option value="व्हिटॅमिन व कॅल्शियम" />
              <option value="जंतनाशक औषध" />
              <option value="हर्बल टॉनिक" />
            </datalist>
          </Field>
        ) : null}

        {isOtherExpense ? (
          <Field label={isEquipmentExpense ? "साहित्य / उपकरणाचे नाव" : "खरेदी / खर्चाचा तपशील"}>
            <div className="flex min-w-0 items-center gap-1.5">
              <input
                className="field min-w-0 flex-1"
                list={isEquipmentExpense ? "equipment-expense-suggestions" : undefined}
                value={expenseDetail}
                onChange={(e) => setExpenseDetail(e.target.value)}
                placeholder={
                  isEquipmentExpense
                    ? "उदा. फिडर, ड्रिंकर, ब्रूडर, जाळी"
                    : "उदा. साहित्य / मजुरी / वीज बिल / दुरुस्ती"
                }
              />
              <VoiceMicButton mode="text" label="तपशील आवाजाने बोला" onResult={setExpenseDetail} />
            </div>
            <datalist id="equipment-expense-suggestions">
              <option value="फिडर (खाद्य भांडे)" />
              <option value="ड्रिंकर (पाणी भांडे)" />
              <option value="ब्रूडर / हीटर" />
              <option value="अंडी ट्रे" />
              <option value="शेड जाळी / पडदे" />
              <option value="तुषार / कूलिंग साहित्य" />
            </datalist>
          </Field>
        ) : null}
      </div>

      {isHealthExpense ? <VetDisclaimer className="-mt-1" /> : null}

      <Field label="पुरवठादार निवडा">
        <select
          className="field"
          value={supplierChoice}
          onChange={(e) => {
            const v = e.target.value;
            setSupplierChoice(v);
            if (v !== "__new__") setSupplierName(v);
          }}
        >
          <option value="">पुरवठादार नाही</option>
          {knownSuppliers.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
          <option value="__new__">+ नवीन पुरवठादार</option>
        </select>
      </Field>

      {supplierChoice === "__new__" || due > 0 ? (
        <Field label="पुरवठादाराचे नाव">
          <input
            className="field"
            value={supplierName}
            onChange={(e) => setSupplierName(e.target.value)}
            placeholder="उदा. सह्याद्री फीड्स / पाटण अ‍ॅग्रो"
          />
        </Field>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="एकूण रक्कम (₹)">
          <NumInput value={amount} onChange={setAmount} autoFocus />
        </Field>
        <Field
          label="आता दिलेली रक्कम (₹)"
          hint={due > 0 ? `उधारी बाकी: ${fmtRupee(due)}` : "रिकामे = पूर्ण दिले"}
        >
          <NumInput
            value={paid}
            onChange={(v) => {
              setPaid(v);
              if (v !== "" && totalAmt > 0 && n(v) < totalAmt) {
                setPaySource("उधारी");
              } else if (paySource === "उधारी" && (v === "" || n(v) >= totalAmt)) {
                setPaySource(lastPayMode === "bank" ? "ऑनलाईन" : "रोख");
              }
            }}
            placeholder={String(totalAmt)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
        {isFeedExpense ? (
          <Field label="खरेदी केलेले खाद्य (किलो)">
            <NumInput value={feedQtyKg} onChange={setFeedQtyKg} placeholder="0" />
          </Field>
        ) : (
          <Field label={isChicksExpense ? "संख्या (पिल्ले / पक्षी)" : "प्रमाण / नग (ऐच्छिक)"}>
            <NumInput value={unitQty} onChange={setUnitQty} placeholder="0" />
          </Field>
        )}

        <div className="grid gap-1.5">
          <span className="text-sm font-semibold text-foreground">देयक प्रकार (पैसे कसे दिले?)</span>
          <div className="grid grid-cols-3 gap-1.5">
            {(["रोख", "ऑनलाईन", "उधारी"] as const).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => {
                  setPaySource(src);
                  if (src === "रोख") {
                    setLastPayMode("cash");
                    if (paid === "0" || (totalAmt > 0 && n(paid) < totalAmt)) setPaid("");
                  } else if (src === "ऑनलाईन") {
                    setLastPayMode("bank");
                    if (paid === "0" || (totalAmt > 0 && n(paid) < totalAmt)) setPaid("");
                  } else {
                    if (paid === "" || n(paid) >= totalAmt) setPaid("0");
                  }
                }}
                className={cn(
                  "h-11 rounded-xl border text-xs font-bold transition-colors",
                  paySource === src
                    ? "border-pine bg-pine text-pine-foreground"
                    : "bg-background text-muted-foreground",
                )}
              >
                {src}
              </button>
            ))}
          </div>
        </div>
      </div>

      {feedRatePerKg !== null ? (
        <div className="rounded-xl border border-primary/20 bg-tint-green px-3.5 py-2 text-xs font-extrabold text-tint-green-ink tabular-nums sm:text-sm">
          प्रति किलो दर: ₹ {feedRatePerKg.toFixed(2)}
        </div>
      ) : null}

      {unitRatePerPiece !== null ? (
        <div className="rounded-xl border border-primary/20 bg-tint-green px-3.5 py-2 text-xs font-extrabold text-tint-green-ink tabular-nums sm:text-sm">
          {isChicksExpense ? "प्रति पिल्लू दर" : "प्रति नग दर"}: ₹ {unitRatePerPiece.toFixed(2)}
        </div>
      ) : null}

      <OptionalNoteField value={note} onChange={setNote} placeholder="उदा. पावती क्र. / तपशील" />
    </Shell>
  );
}

/** 5. "नवीन पक्षी आले" form: विकत घेतले (खरेदी) / घरची उबवण / इतर -> syncs bird stock + expense ledger */
type NewBirdEntryType = "purchased" | "home";
type NewBirdPayOption = "cash" | "bank" | "credit";

const NEW_BIRD_BREEDS = [
  "सोनाली (Sonali)",
  "अस्सल गावरान (Gavran)",
  "कावेरी (Kaveri)",
  "आर.आय.आर (RIR)",
  "कडकनाथ (Kadaknath)",
  "बॉयलर (Boiler)",
  "इतर (Other)",
] as const;

function BirdEventForm() {
  const d = useFarm();
  const activeBatches = d.batches.filter(isBatchActive);
  const knownSuppliers = supplierLedgers(d).map((s) => s.supplier);

  const [entryType, setEntryType] = useState<NewBirdEntryType>("purchased");
  const [date, setDate] = useState(todayStr());
  const [breed, setBreed] = useState<string>(NEW_BIRD_BREEDS[0]);
  const [batchId, setBatchId] = useState(
    activeBatches.length === 1 ? (activeBatches[0]?.id ?? "") : "",
  );
  const [count, setCount] = useState("");
  const [ageDays, setAgeDays] = useState("1");
  const [avgWeightG, setAvgWeightG] = useState("");
  const [purchaseCost, setPurchaseCost] = useState("");
  const [payOption, setPayOption] = useState<NewBirdPayOption>("cash");
  const [supplierChoice, setSupplierChoice] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [paidNow, setPaidNow] = useState("");
  const [note, setNote] = useState("");

  const qty = Math.max(0, Math.round(n(count)));
  const age = Math.max(0, Math.round(n(ageDays)));
  const weight = Math.max(0, Math.round(n(avgWeightG)));
  const totalCost = entryType === "purchased" ? Math.max(0, n(purchaseCost)) : 0;
  const perChickRate =
    entryType === "purchased" && qty > 0 && totalCost > 0 ? totalCost / qty : null;

  const finalSupplier =
    supplierChoice === "__new__" ? supplierName.trim() : supplierChoice || supplierName.trim();
  const paidVal =
    entryType !== "purchased"
      ? 0
      : payOption === "credit"
        ? Math.min(totalCost, Math.max(0, n(paidNow)))
        : totalCost;
  const creditDue = entryType === "purchased" ? Math.max(0, totalCost - paidVal) : 0;

  const currentTotal = totalBirds(d);
  const previewTotal = currentTotal + qty;

  return (
    <Shell
      title="नवीन पक्षी आले"
      desc="विकत घेतलेले किंवा घरचे पिल्ले / पक्षी एकाच वेळी पक्षी साठ्यात व खर्चात नोंदवा."
      onSubmit={() => {
        if (qty <= 0) {
          toast.error("पिल्ले / पक्षी संख्या भरा");
          return false;
        }
        if (entryType === "purchased" && totalCost <= 0) {
          toast.error("एकूण खरेदी किंमत (₹) भरा");
          return false;
        }
        if (entryType === "purchased" && creditDue > 0 && !finalSupplier) {
          toast.error("उधारी असल्यास पुरवठादाराचे नाव भरा");
          return false;
        }

        const targetBatch = batchId ? d.batches.find((b) => b.id === batchId) : undefined;
        if (targetBatch) {
          const nextWeights =
            weight > 0
              ? [...(targetBatch.weights ?? []), { date, g: weight }].sort((a, b) =>
                  a.date.localeCompare(b.date),
                )
              : targetBatch.weights;
          farm.updateBatch(targetBatch.id, {
            birdCount: targetBatch.birdCount + qty,
            ...(weight > 0
              ? { weights: nextWeights, avgWeightG: nextWeights?.at(-1)?.g ?? weight }
              : {}),
          });
        } else {
          farm.updateSettings({ looseBirds: (d.settings.looseBirds ?? 0) + qty });
        }

        if (entryType === "purchased" && totalCost > 0) {
          const payModeLabel =
            payOption === "bank" ? "बँक" : payOption === "credit" ? "उधारी" : "रोख";
          const storedPayMode: PayMode = payOption === "bank" ? "bank" : "cash";
          const details = [
            payModeLabel,
            `वय ${fmtNum(age)} दिवस`,
            weight > 0 ? `वजन ${fmtNum(weight)} ग्रॅम` : "",
            perChickRate !== null ? `प्रति पिल्लू ₹ ${perChickRate.toFixed(2)}` : "",
            note.trim(),
          ]
            .filter(Boolean)
            .join(" · ");

          farm.addExpense({
            date,
            category: "पिल्ले / पक्षी खरेदी",
            title: `${breed} · ${fmtNum(qty)} पक्षी`,
            amount: totalCost,
            paid: paidVal,
            payMode: storedPayMode,
            supplier: finalSupplier,
            note: details,
            ...(targetBatch ? { batchId: targetBatch.id } : {}),
          });
          toast.success(`${fmtNum(qty)} पक्षी साठ्यात आणि ${fmtRupee(totalCost)} खर्च खात्यात जोडले`);
          return true;
        }

        toast.success(`${fmtNum(qty)} पक्षी जिवंत पक्षी साठ्यात जोडले`);
        return true;
      }}
    >
      <div className="grid gap-1.5">
        <span className="text-sm font-semibold text-foreground">नोंदीचा प्रकार</span>
        <div
          className="grid grid-cols-1 gap-2 sm:grid-cols-2"
          role="radiogroup"
          aria-label="नोंदीचा प्रकार"
        >
          {(
            [
              { id: "purchased", label: "विकत घेतले (खरेदी)" },
              { id: "home", label: "घरची उबवण / इतर" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={entryType === opt.id}
              onClick={() => setEntryType(opt.id)}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors",
                entryType === opt.id
                  ? "border-pine bg-pine text-pine-foreground"
                  : "bg-background text-foreground hover:bg-muted",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <QuickDateField label="आल्याची तारीख" value={date} onChange={setDate} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="पक्षांची जात">
          <select className="field" value={breed} onChange={(e) => setBreed(e.target.value)}>
            {NEW_BIRD_BREEDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </Field>
        <Field label="बॅच (ऐच्छिक)">
          <select className="field" value={batchId} onChange={(e) => setBatchId(e.target.value)}>
            <option value="">सैल पक्षी / मुख्य साठा (बॅच नाही)</option>
            {activeBatches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({fmtNum(batchBirds(d, b.id))} पक्षी)
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Field label="पिल्ले / पक्षी संख्या">
          <NumInput value={count} onChange={setCount} step="1" autoFocus />
        </Field>
        <Field label="वय (दिवस)">
          <NumInput value={ageDays} onChange={setAgeDays} step="1" />
        </Field>
        <Field label="सरासरी वजन (ग्रॅम - ऐच्छिक)">
          <NumInput value={avgWeightG} onChange={setAvgWeightG} step="1" placeholder="ऐच्छिक" />
        </Field>
      </div>

      {entryType === "purchased" ? (
        <div className="grid gap-3 rounded-2xl border border-card-line bg-muted/35 p-3">
          <Field label="एकूण खरेदी किंमत (₹)">
            <NumInput value={purchaseCost} onChange={setPurchaseCost} />
          </Field>

          {perChickRate !== null ? (
            <div className="rounded-xl border border-primary/20 bg-tint-green px-3.5 py-2 text-xs font-extrabold text-tint-green-ink tabular-nums sm:text-sm">
              प्रति पिल्लू दर: ₹ {perChickRate.toFixed(2)}
            </div>
          ) : null}

          <div className="grid gap-1.5">
            <span className="text-sm font-semibold text-foreground">पेमेंट पद्धत</span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                [
                  { id: "cash", label: "रोख (Cash)" },
                  { id: "bank", label: "ऑनलाईन / बँक (UPI/Bank)" },
                  { id: "credit", label: "उधारी (Credit - पुरवठादार)" },
                ] as const
              ).map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPayOption(pm.id)}
                  className={cn(
                    "min-h-10 rounded-xl border px-2.5 py-2 text-xs font-bold leading-snug transition-colors",
                    payOption === pm.id
                      ? "border-pine bg-pine text-pine-foreground"
                      : "bg-background text-muted-foreground hover:bg-muted",
                  )}
                >
                  {pm.label}
                </button>
              ))}
            </div>
          </div>

          {payOption === "credit" ? (
            <div className="grid gap-3">
              <Field label="पुरवठादार निवडा">
                <select
                  className="field"
                  value={supplierChoice}
                  onChange={(e) => {
                    const v = e.target.value;
                    setSupplierChoice(v);
                    if (v !== "__new__") setSupplierName(v);
                  }}
                >
                  <option value="">पुरवठादार निवडा</option>
                  {knownSuppliers.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                  <option value="__new__">+ नवीन पुरवठादार</option>
                </select>
              </Field>
              {supplierChoice === "__new__" || !supplierChoice ? (
                <Field label="पुरवठादाराचे नाव">
                  <input
                    className="field"
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    placeholder="उदा. पाटण हॅचरी / पोल्ट्री फार्म"
                  />
                </Field>
              ) : null}
              <Field
                label="आता दिलेली रक्कम (₹)"
                hint={creditDue > 0 ? `उधारी देणे बाकी: ${fmtRupee(creditDue)}` : "रिकामे = पूर्ण उधारी"}
              >
                <NumInput value={paidNow} onChange={setPaidNow} placeholder="0" />
              </Field>
            </div>
          ) : (
            <Field label="विक्रेता / हॅचरी (ऐच्छिक)">
              <input
                className="field"
                value={supplierName}
                onChange={(e) => {
                  setSupplierChoice("");
                  setSupplierName(e.target.value);
                }}
                placeholder="उदा. पाटण हॅचरी"
              />
            </Field>
          )}
        </div>
      ) : null}

      <div className="rounded-xl border border-primary/20 bg-tint-green px-3.5 py-2.5 text-sm font-bold text-tint-green-ink">
        सध्याचे जिवंत पक्षी: <span className="tabular-nums">{fmtNum(currentTotal)}</span> → नोंदीनंतर:{" "}
        <span className="tabular-nums">{fmtNum(previewTotal)}</span>
      </div>

      <OptionalNoteField value={note} onChange={setNote} placeholder="उदा. हॅचरी पावती / विशेष नोंद" />
    </Shell>
  );
}

/** 6. "आरोग्य / लसीकरण" form */
const HEALTH_TYPES = ["लसीकरण", "औषधोपचार", "तपासणी"] as const;
type HealthType = (typeof HEALTH_TYPES)[number];

function VaccineForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.vaccines.find((x) => x.id === preset.editId) : undefined;
  const [healthType, setHealthType] = useState<HealthType>("लसीकरण");
  const [batchId, setBatchId] = useState(ex?.batchId ?? preset.batchId ?? d.batches[0]?.id ?? "");
  const [name, setName] = useState(ex?.name ?? "");
  const [birdCount, setBirdCount] = useState(
    batchId ? String(Math.max(0, batchBirds(d, batchId))) : String(Math.max(0, totalBirds(d))),
  );
  // Separate actual given date (doneDate) and due/next due date (dueDate)
  const [givenDate, setGivenDate] = useState(ex ? ex.doneDate : todayStr());
  const [dueDate, setDueDate] = useState(ex ? ex.dueDate : "");
  const [note, setNote] = useState(ex?.note ?? "");

  return (
    <Shell
      title={ex ? "आरोग्य / लसीकरण संपादित करा" : "आरोग्य / लसीकरण"}
      desc="लस दिलेली प्रत्यक्ष तारीख आणि पुढील देय तारीख वेगवेगळी नोंदवा."
      submitLabel={ex ? UPDATE_LABEL : "नोंद जतन करा"}
      onSubmit={() => {
        if (!name.trim()) {
          toast.error("लस / औषध / तपासणीचे नाव भरा");
          return false;
        }
        if (ex && !dueDate) {
          toast.error("देय तारीख भरा");
          return false;
        }
        if (!ex && !givenDate && !dueDate) {
          toast.error("लस दिलेली प्रत्यक्ष तारीख किंवा पुढील देय तारीख भरा");
          return false;
        }
        const birdsInfo = n(birdCount) > 0 ? `${fmtNum(n(birdCount))} पक्षी` : "";
        const fullNote = ex
          ? note.trim()
          : [healthType, birdsInfo, note.trim()].filter(Boolean).join(" · ");

        if (ex) {
          farm.updateVaccine(ex.id, {
            batchId,
            name: name.trim(),
            dueDate,
            doneDate: givenDate,
            note: fullNote,
          });
          toast.success("आरोग्य नोंद अपडेट झाली");
          return true;
        }

        if (healthType === "लसीकरण") {
          if (givenDate) {
            farm.addVaccine({
              batchId,
              name: name.trim(),
              dueDate: givenDate,
              doneDate: givenDate,
              note: fullNote,
            });
          }
          if (dueDate && dueDate !== givenDate) {
            farm.addVaccine({
              batchId,
              name: givenDate ? `${name.trim()} (पुढील डोस)` : name.trim(),
              dueDate,
              doneDate: "",
              note: fullNote,
            });
          }
        } else {
          if (givenDate) {
            farm.addTask({
              title: `${healthType}: ${name.trim()}${birdsInfo ? ` (${birdsInfo})` : ""}`,
              dueDate: givenDate,
              doneDate: givenDate,
              note: note.trim(),
            });
          }
          if (dueDate && dueDate !== givenDate) {
            farm.addTask({
              title: `${healthType}: ${name.trim()}${birdsInfo ? ` (${birdsInfo})` : ""}`,
              dueDate,
              doneDate: "",
              note: note.trim(),
            });
          }
        }

        toast.success(
          dueDate && dueDate !== givenDate
            ? "प्रत्यक्ष नोंद व पुढील देय आठवण वेगवेगळी जतन झाली"
            : "आरोग्य / लसीकरण नोंद जतन झाली",
        );
        return true;
      }}
    >
      {!ex ? (
        <div className="grid gap-1.5">
          <span className="text-sm font-semibold text-foreground">आरोग्य नोंद प्रकार</span>
          <div className="grid grid-cols-3 gap-2">
            {HEALTH_TYPES.map((ht) => (
              <button
                key={ht}
                type="button"
                onClick={() => setHealthType(ht)}
                className={cn(
                  "rounded-xl border px-2 py-2 text-xs font-bold transition-colors sm:text-sm",
                  healthType === ht
                    ? "border-pine bg-pine text-pine-foreground"
                    : "bg-background text-foreground",
                )}
              >
                {ht}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <Field label="लस / औषध / तपासणीचे नाव">
        <input
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="उदा. लासोटा बूस्टर / व्हिटॅमिन"
          autoFocus
        />
      </Field>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="किती पक्षी">
          <NumInput value={birdCount} onChange={setBirdCount} step="1" />
        </Field>
        <Field label="बॅच (ऐच्छिक)">
          <BatchSelect value={batchId} onChange={setBatchId} />
        </Field>
      </div>

      <div className="grid gap-3 rounded-2xl border border-card-line bg-muted/40 p-3">
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">
              प्रत्यक्ष दिलेली तारीख (Given Date)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGivenDate(todayStr())}
                className={cn(
                  "rounded-lg px-2 py-0.5 text-xs font-bold",
                  givenDate === todayStr()
                    ? "bg-pine text-pine-foreground"
                    : "bg-secondary text-primary",
                )}
              >
                आज
              </button>
              <button
                type="button"
                onClick={() => setGivenDate("")}
                className={cn(
                  "rounded-lg px-2 py-0.5 text-xs font-bold",
                  !givenDate ? "bg-pine text-pine-foreground" : "bg-secondary text-primary",
                )}
              >
                अजून दिली नाही
              </button>
            </div>
          </div>
          <input
            className="field"
            type="date"
            value={givenDate}
            onChange={(e) => setGivenDate(e.target.value)}
          />
          <span className="text-xs text-muted-foreground">
            लस / औषध प्रत्यक्षात ज्या दिवशी दिले ती तारीख (बाकी असल्यास रिकामे ठेवा).
          </span>
        </div>

        <Field
          label={ex ? "देय तारीख (Due Date)" : "पुढील देय तारीख (Next Due Date)"}
          hint="आठवण यादीसाठी नियोजित देय तारीख — प्रत्यक्ष तारखेपेक्षा वेगळी ठेवता येते."
        >
          <input
            className="field"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required={Boolean(ex || !givenDate)}
          />
        </Field>
      </div>

      <VetDisclaimer className="-mt-1" />
      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

function BatchForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.batches.find((x) => x.id === preset.editId) : undefined;
  const [name, setName] = useState(ex?.name ?? "");
  const [breed, setBreed] = useState(ex?.breed ?? "गावरान");
  const [startDate, setStartDate] = useState(ex?.startDate ?? todayStr());
  const [age, setAge] = useState(ex ? String(ex.ageAtStartDays) : "1");
  const [count, setCount] = useState(str(ex?.birdCount));
  const [purchaseCost, setPurchaseCost] = useState(str(ex?.purchaseCost));
  const [note, setNote] = useState(ex?.note ?? "");
  const [withSchedule, setWithSchedule] = useState(true);
  const [kind, setKind] = useState<BatchKind>(ex?.kind ?? "meat");
  return (
    <Shell
      title={ex ? "बॅच दुरुस्त करा" : "नवीन बॅच"}
      desc={
        ex
          ? "बॅचची माहिती बदला. पक्षी संख्या आणि हिशोब आपोआप अपडेट होईल."
          : "नवीन पक्षी आल्यावर बॅच जोडा. एकूण पक्षी आपोआप वाढतील."
      }
      submitLabel={ex ? UPDATE_LABEL : "नोंद जतन करा"}
      onSubmit={() => {
        if (!name.trim()) {
          toast.error("बॅचचे नाव भरा");
          return false;
        }
        if (n(count) <= 0) {
          toast.error("पक्ष्यांची संख्या भरा");
          return false;
        }
        const costVal = Math.max(0, n(purchaseCost));
        const rec = {
          name: name.trim(),
          breed,
          startDate,
          ageAtStartDays: Math.max(0, Math.round(n(age))),
          birdCount: Math.round(n(count)),
          purchaseCost: costVal > 0 ? costVal : undefined,
          note,
          kind,
        };
        if (ex) {
          farm.updateBatch(ex.id, rec);
          toast.success("बॅच अपडेट झाली");
        } else {
          farm.addBatch(rec, withSchedule);
          toast.success(withSchedule ? "बॅच आणि लसीकरण वेळापत्रक जोडले" : "बॅच जोडली");
        }
        return true;
      }}
    >
      <QuickDateField label="आल्याची तारीख" value={startDate} onChange={setStartDate} />
      <Field label="बॅचचे नाव">
        <input
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="उदा. बॅच 1 - शेड A"
          autoFocus
        />
      </Field>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="बॅचचा प्रकार">
        {(["meat", "egg"] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={kind === k}
            onClick={() => setKind(k)}
            className={cn(
              "rounded-xl border px-2 py-2.5 text-sm font-semibold",
              kind === k
                ? "border-primary bg-tint-green text-primary"
                : "bg-background text-muted-foreground",
            )}
          >
            {BATCH_KIND_LABELS[k]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Field label="जात">
          <select className="field" value={breed} onChange={(e) => setBreed(e.target.value)}>
            {Array.from(
              new Set(["गावरान", "सोनाली", "सातपुडा", "कावेरी", "कडकनाथ", "इतर", breed]),
            ).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
        <Field label="पक्षी संख्या">
          <NumInput value={count} onChange={setCount} step="1" />
        </Field>
        <Field label="पिल्लांचे वय (दिवस)">
          <NumInput value={age} onChange={setAge} step="1" />
        </Field>
      </div>
      <Field label="खरेदी खर्च (₹ - ऐच्छिक)">
        <NumInput value={purchaseCost} onChange={setPurchaseCost} placeholder="ऐच्छिक" />
      </Field>
      {ex ? null : (
        <label className="flex items-start gap-3 rounded-2xl bg-tint-green p-3">
          <input
            type="checkbox"
            className="mt-1 size-4 accent-primary"
            checked={withSchedule}
            onChange={(e) => setWithSchedule(e.target.checked)}
          />
          <span className="text-sm">
            <b className="text-primary">लसीकरण आठवण जोडा</b>
            <span className="block text-muted-foreground">
              पिल्लांच्या वयानुसार लसीकरणाच्या तारखा आपोआप "आजची कामे" मध्ये जोडल्या जातील.
            </span>
            {withSchedule ? (
              <span className="mt-1.5 block text-xs text-primary/90">
                पुढील लसी:{" "}
                {scheduleForBatch(startDate, Math.max(0, Math.round(n(age))))
                  .slice(0, 2)
                  .map((s) => `${s.name} (${formatDate(s.dueDate)})`)
                  .join(" · ") || "—"}
              </span>
            ) : null}
          </span>
        </label>
      )}
      {!ex && withSchedule ? <VetDisclaimer className="-mt-2" /> : null}
      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

function CustomerForm() {
  const d = useFarm();
  const { preset, open } = useForms();
  const ex = preset.editId ? d.customers.find((x) => x.id === preset.editId) : undefined;
  const [name, setName] = useState(ex?.name ?? "");
  const [phone, setPhone] = useState(ex?.phone ?? "");
  const [village, setVillage] = useState(ex?.village ?? "");
  return (
    <Shell
      title={ex ? "ग्राहक संपादित करा" : "नवीन ग्राहक"}
      desc="ग्राहक जोडल्यावर त्यांची उधारी आणि जमा रक्कम वेगळी दिसेल."
      submitLabel={ex ? UPDATE_LABEL : "नोंद जतन करा"}
      onSubmit={() => {
        if (!name.trim()) {
          toast.error("ग्राहकाचे नाव भरा");
          return false;
        }
        const rec = { name: name.trim(), phone: phone.trim(), village: village.trim() };
        if (ex) {
          farm.updateCustomer(ex.id, rec);
          toast.success("ग्राहक अपडेट झाला");
          return true;
        }
        const id = farm.addCustomer(rec);
        toast.success("ग्राहक जोडला");
        if (preset.customerId === "__return_sale") {
          open("sale", { customerId: id });
          return false;
        }
        return true;
      }}
    >
      <Field label="नाव">
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
      </Field>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="मोबाईल">
          <input
            className="field"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </Field>
        <Field label="गाव">
          <input className="field" value={village} onChange={(e) => setVillage(e.target.value)} />
        </Field>
      </div>
    </Shell>
  );
}

function PaymentForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.payments.find((x) => x.id === preset.editId) : undefined;
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [customerId, setCustomerId] = useState(ex?.customerId ?? preset.customerId ?? "");
  const [amount, setAmount] = useState(str(ex?.amount));
  const [payMode, setPayMode] = useState<PayMode>(ex ? inferPayMode(ex.payMode, ex.note) : "cash");
  const [note, setNote] = useState(stripModePrefix(ex?.note));

  const maxPayable = Math.max(
    0,
    customerId
      ? customerBalance(d, customerId) + (ex && ex.customerId === customerId ? ex.amount : 0)
      : 0,
  );
  const entered = n(amount);
  const overLimit = customerId !== "" && entered > maxPayable;
  const balances = cashBankBalances(d);
  const prevWallet =
    (payMode === "bank" ? balances.bankBalance : balances.cashBalance) -
    (ex && inferPayMode(ex.payMode, ex.note) === payMode ? ex.amount : 0);
  const nextWallet = prevWallet + (overLimit ? 0 : entered);

  return (
    <Shell
      title={ex ? "जमा रक्कम संपादित करा" : "उधारी वसुली"}
      desc="देय रकमेपेक्षा जास्त रक्कम स्वीकारली जात नाही. वसुलीनंतर ग्राहकाची बाकी कमी होऊन रोख / बँक शिल्लक वाढते."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (!customerId) {
          toast.error("ग्राहक निवडा");
          return false;
        }
        if (maxPayable <= 0) {
          toast.error("या ग्राहकाची कोणतीही उधारी बाकी नाही");
          return false;
        }
        if (entered <= 0) {
          toast.error("रक्कम भरा");
          return false;
        }
        if (entered > maxPayable) {
          toast.error(`देय रक्कम (${fmtRupee(maxPayable)}) पेक्षा जास्त रक्कम स्वीकारता येत नाही`);
          return false;
        }
        const modeLabel = payMode === "bank" ? "बँक / UPI" : "रोख";
        const modeNote = [modeLabel, note.trim()].filter(Boolean).join(" · ");
        const rec = { date, customerId, amount: entered, payMode, note: modeNote };
        if (ex) farm.updatePayment(ex.id, rec);
        else farm.addPayment(rec);
        toast.success(
          formatSaveToast(
            ex
              ? "जमा रक्कम अपडेट झाली"
              : `${fmtRupee(entered)} ${modeLabel} मध्ये जमा · बाकी ${fmtRupee(Math.max(0, maxPayable - entered))}`,
          ),
        );
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />
      <Field
        label="ग्राहक"
        {...(customerId ? { hint: `सध्याची देय उधारी: ${fmtRupee(maxPayable)}` } : {})}
      >
        <select
          className="field"
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
        >
          <option value="">ग्राहक निवडा</option>
          {d.customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} · बाकी {fmtRupee(customerBalance(d, c.id))}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
        <Field label="वसुली रक्कम (₹)">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-1.5">
            <NumInput value={amount} onChange={setAmount} max={maxPayable || undefined} autoFocus />
            <Button
              type="button"
              variant="soft"
              className="h-11 px-2.5"
              disabled={maxPayable <= 0}
              onClick={() => setAmount(String(maxPayable))}
            >
              पूर्ण
            </Button>
          </div>
        </Field>

        <div className="grid gap-1.5">
          <span className="text-sm font-semibold text-foreground">कुठे जमा झाले?</span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: "cash", label: "रोख" },
                { id: "bank", label: "बँक / UPI" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPayMode(m.id)}
                className={cn(
                  "h-11 rounded-xl border text-xs font-bold transition-colors",
                  payMode === m.id
                    ? "border-gold bg-gold text-gold-foreground"
                    : "bg-background text-muted-foreground",
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {overLimit ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-tint-rose p-2.5 text-xs font-bold text-tint-rose-ink">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>देय रक्कम {fmtRupee(maxPayable)} पेक्षा जास्त रक्कम स्वीकारता येत नाही.</span>
        </div>
      ) : customerId ? (
        <div className="grid gap-1 rounded-xl border border-primary/20 bg-tint-green px-3.5 py-2.5 text-xs font-bold text-tint-green-ink">
          <div>
            ग्राहक बाकी: {fmtRupee(maxPayable)} → वसुलीनंतर:{" "}
            <span className="tabular-nums">{fmtRupee(Math.max(0, maxPayable - entered))}</span>
          </div>
          <div>
            {payMode === "bank" ? "बँक / UPI शिल्लक" : "रोख शिल्लक"}: {fmtRupee(prevWallet)} →{" "}
            <span className="tabular-nums">{fmtRupee(nextWallet)}</span>
          </div>
        </div>
      ) : null}

      <OptionalNoteField value={note} onChange={setNote} placeholder="उदा. फोन पे / रोख पावती" />
    </Shell>
  );
}

function OwnerForm() {
  const d = useFarm();
  const [ownerName, setOwnerName] = useState(d.settings.ownerName);
  const [phone, setPhone] = useState(d.settings.phone);
  const [upiId, setUpiId] = useState(d.settings.upiId);
  return (
    <Shell
      title="मालकाची माहिती"
      desc="बॅनरवर दिसणारे मालकाचे नाव आणि मोबाईल नंबर."
      submitLabel="नोंद जतन करा"
      onSubmit={() => {
        farm.updateSettings({
          ownerName: ownerName.trim(),
          phone: phone.trim(),
          upiId: upiId.trim(),
        });
        toast.success("माहिती जतन झाली");
        return true;
      }}
    >
      <Field label="मालकाचे नाव">
        <input
          className="field"
          value={ownerName}
          onChange={(e) => setOwnerName(e.target.value)}
          placeholder="उदा. श्री. गणेश पाटील"
          autoFocus
        />
      </Field>
      <Field label="मो. नं.">
        <input
          className="field"
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </Field>
      <Field label="UPI ID">
        <input
          className="field"
          value={upiId}
          onChange={(e) => setUpiId(e.target.value)}
          placeholder="name@okaxis"
        />
      </Field>
    </Shell>
  );
}

function WeightForm() {
  const d = useFarm();
  const { preset } = useForms();
  const [batchId, setBatchId] = useState(preset.batchId ?? d.batches[0]?.id ?? "");
  const b = d.batches.find((x) => x.id === batchId);
  const editIndex = preset.editId === undefined ? undefined : Number(preset.editId);
  const existing = editIndex === undefined ? undefined : b?.weights?.[editIndex];
  const [date, setDate] = useState(existing?.date ?? todayStr());
  const [g, setG] = useState(existing ? String(existing.g) : "");
  const [feed, setFeed] = useState("");
  const [unit, setUnit] = useState<FeedUnit>("kg");
  const [note, setNote] = useState("");
  return (
    <Shell
      title={existing ? "वजन नोंद संपादित करा" : "वजन / खाद्य (बॅच)"}
      submitLabel={existing ? UPDATE_LABEL : "नोंद जतन करा"}
      desc={b ? `${b.name} · पक्ष्याचे सरासरी वजन व बॅचचे खाद्य` : "बॅच निवडा आणि वजन किंवा खाद्य नोंदवा"}
      onSubmit={() => {
        if (!b) {
          toast.error("आधी बॅच जोडा / निवडा");
          return false;
        }
        const feedKg = toKg(n(feed), unit);
        if (n(g) <= 0 && feedKg <= 0) {
          toast.error("वजन किंवा खाद्य भरा");
          return false;
        }
        if (n(g) > 0) {
          const record = { date, g: Math.round(n(g)) };
          const weights = (
            existing
              ? (b.weights ?? []).map((w, i) => (i === editIndex ? record : w))
              : [...(b.weights ?? []), record]
          ).sort((x, y) => x.date.localeCompare(y.date));
          const latest = weights.at(-1);
          if (latest) farm.updateBatch(b.id, { weights, avgWeightG: latest.g });
        }
        if (!existing && feedKg > 0) {
          farm.addDaily({
            date,
            batchId: b.id,
            eggs: 0,
            brokenEggs: 0,
            feedUsedKg: feedKg,
            mortality: 0,
            note: note.trim() || "बॅच खाद्य नोंद",
          });
        }
        toast.success("बॅच वजन / खाद्य जतन झाले");
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />
      {!preset.batchId ? (
        <Field label="बॅच">
          <BatchSelect value={batchId} onChange={setBatchId} allowNone={false} />
        </Field>
      ) : null}
      <Field label="सरासरी वजन (ग्रॅम)">
        <NumInput value={g} onChange={setG} step="1" autoFocus />
      </Field>
      {!existing ? (
        <Field label="वापरलेले खाद्य (ऐच्छिक)">
          <FeedQty value={feed} unit={unit} onValue={setFeed} onUnit={setUnit} />
        </Field>
      ) : null}
      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

function SupplierPaymentForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId
    ? (d.supplierPayments ?? []).find((x) => x.id === preset.editId)
    : undefined;
  const suppliers = supplierLedgers(d);
  const [date, setDate] = useState(ex?.date ?? todayStr());
  const [supplier, setSupplier] = useState(
    ex?.supplier ?? preset.supplier ?? suppliers[0]?.supplier ?? "",
  );
  const [amount, setAmount] = useState(str(ex?.amount));
  const [payMode, setPayMode] = useState<PayMode>(ex ? inferPayMode(ex.payMode, ex.note) : "cash");
  const [note, setNote] = useState(stripModePrefix(ex?.note));
  const currentDue = suppliers.find((s) => s.supplier === supplier.trim())?.due;

  return (
    <Shell
      title={ex ? "पुरवठादार पेमेंट संपादित करा" : "पुरवठादार पेमेंट"}
      desc="पुरवठादाराला दिलेली उधारीची रक्कम नोंदवा."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (!supplier.trim() || n(amount) <= 0) {
          toast.error("पुरवठादाराचे नाव आणि रक्कम भरा");
          return false;
        }
        const modeLabel = payMode === "bank" ? "बँक / UPI" : "रोख";
        const rec = {
          date,
          supplier: supplier.trim(),
          amount: n(amount),
          payMode,
          note: [modeLabel, note.trim()].filter(Boolean).join(" · "),
        };
        if (ex) farm.updateSupplierPayment(ex.id, rec);
        else farm.addSupplierPayment(rec);
        toast.success(ex ? "पुरवठादार देणे अपडेट झाले" : "पुरवठादार देणे नोंदवले");
        return true;
      }}
    >
      <QuickDateField value={date} onChange={setDate} />
      <Field label="पुरवठादार" {...(currentDue ? { hint: `देणे बाकी: ${fmtRupee(currentDue)}` } : {})}>
        <input
          className="field"
          list="supplier-list"
          value={supplier}
          onChange={(e) => setSupplier(e.target.value)}
          required
          autoFocus
        />
        <datalist id="supplier-list">
          {suppliers.map((s) => (
            <option key={s.supplier} value={s.supplier} />
          ))}
        </datalist>
      </Field>
      <div className="grid grid-cols-2 gap-3 items-end">
        <Field label="दिलेली रक्कम (₹)">
          <NumInput value={amount} onChange={setAmount} />
        </Field>
        <div className="grid gap-1.5">
          <span className="text-sm font-semibold text-foreground">माध्यम</span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: "cash", label: "रोख" },
                { id: "bank", label: "बँक" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPayMode(m.id)}
                className={cn(
                  "h-11 rounded-xl border text-xs font-bold transition-colors",
                  payMode === m.id
                    ? "border-pine bg-pine text-pine-foreground"
                    : "bg-background text-muted-foreground",
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

function TaskForm() {
  const { preset } = useForms();
  const d = useFarm();
  const ex = preset.editId ? (d.tasks ?? []).find((x) => x.id === preset.editId) : undefined;
  const [title, setTitle] = useState(ex?.title ?? "");
  const [dueDate, setDueDate] = useState(ex?.dueDate ?? todayStr());
  const [note, setNote] = useState(ex?.note ?? "");

  return (
    <Shell
      title={ex ? "काम संपादित करा" : "नवीन काम जोडा"}
      desc="आजची कामे यादीत दिसणारे काम."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (!title.trim()) {
          toast.error("कामाचे नाव भरा");
          return false;
        }
        const rec = {
          title: title.trim(),
          dueDate,
          doneDate: ex?.doneDate ?? "",
          note: note.trim(),
        };
        if (ex) farm.updateTask(ex.id, rec);
        else farm.addTask(rec);
        toast.success("काम जतन झाले");
        return true;
      }}
    >
      <QuickDateField value={dueDate} onChange={setDueDate} />
      <Field label="कामाचे नाव">
        <input
          className="field"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="उदा. पाण्याची भांडी स्वच्छ करा"
          autoFocus
        />
      </Field>
      <OptionalNoteField value={note} onChange={setNote} />
    </Shell>
  );
}

function CashBankForm() {
  const d = useFarm();
  const balances = cashBankBalances(d);
  const [kind, setKind] = useState<"in" | "out">("in");
  const [mode, setMode] = useState<"रोख" | "बँक / UPI">("रोख");
  const [date, setDate] = useState(todayStr());
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  return (
    <Shell
      title="रोख / बँक"
      desc="रोख किंवा बँक / UPI द्वारे आलेली किंवा खर्च झालेली रक्कम नोंदवा."
      onSubmit={() => {
        const amt = n(amount);
        if (amt <= 0) {
          toast.error("रक्कम भरा");
          return false;
        }
        const storedPayMode: PayMode = mode === "रोख" ? "cash" : "bank";
        const summary = [mode, note.trim()].filter(Boolean).join(" · ");
        if (kind === "in") {
          farm.addSale({
            date,
            customerId: "",
            item: "other",
            batchId: "",
            qty: 1,
            rate: amt,
            total: amt,
            paid: amt,
            payMode: storedPayMode,
            note: summary,
          });
        } else {
          farm.addExpense({
            date,
            category: mode,
            title: note.trim() || `${mode} व्यवहार`,
            amount: amt,
            paid: amt,
            payMode: storedPayMode,
            supplier: "",
            note: mode,
          });
        }
        toast.success("रोख / बँक नोंद जतन झाली");
        return true;
      }}
    >
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted p-2.5 text-center text-xs">
        <div>
          <div className="text-muted-foreground">रोख शिल्लक</div>
          <div className="font-display text-sm font-bold text-primary tabular-nums">
            {fmtRupee(balances.cashBalance)}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">बँक / UPI शिल्लक</div>
          <div className="font-display text-sm font-bold text-primary tabular-nums">
            {fmtRupee(balances.bankBalance)}
          </div>
        </div>
      </div>

      <QuickDateField value={date} onChange={setDate} />
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            { id: "in", label: "रोख / बँक जमा" },
            { id: "out", label: "रोख / बँक खर्च" },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setKind(opt.id)}
            className={cn(
              "rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors",
              kind === opt.id
                ? "border-pine bg-pine text-pine-foreground"
                : "bg-background text-foreground",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {(["रोख", "बँक / UPI"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn(
              "rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
              mode === m
                ? "border-gold bg-gold text-gold-foreground"
                : "bg-background text-muted-foreground",
            )}
          >
            {m}
          </button>
        ))}
      </div>
      <Field label="रक्कम (₹)">
        <NumInput value={amount} onChange={setAmount} autoFocus />
      </Field>
      <OptionalNoteField value={note} onChange={setNote} placeholder="उदा. बँक जमा / फोनपे" />
    </Shell>
  );
}

function HatchForm() {
  const d = useFarm();
  const { preset } = useForms();
  const ex = preset.editId ? d.hatches.find((x) => x.id === preset.editId) : undefined;
  const isCompleteMode = Boolean(
    ex && (preset.hatchAction === "complete" || ex.status === "completed"),
  );

  const [setDate, setSetDate] = useState(ex?.setDate ?? todayStr());
  const [eggsSet, setEggsSet] = useState(str(ex?.eggsSet));
  const [hatchDate, setHatchDate] = useState(ex?.hatchDate ?? todayStr());
  const [hatched, setHatched] = useState(ex?.status === "completed" ? String(ex.hatched) : "");
  const [targetBatchId, setTargetBatchId] = useState(ex?.targetBatchId ?? "");
  const [note, setNote] = useState(ex?.note ?? "");

  const eggsAvailable = eggStock(d) + (ex ? ex.eggsSet : 0);
  const enteredEggs = Math.max(0, Math.round(n(eggsSet)));
  const remainingAfterSet = eggsAvailable - enteredEggs;

  if (isCompleteMode && ex) {
    return (
      <Shell
        title="Hatch Complete · पिल्ले नोंद"
        desc="प्रत्यक्ष निघालेली जिवंत पिल्ले भरा — त्यानंतरच पिल्ले व पक्षी संख्येत वाढ होईल."
        submitLabel="Hatch Complete करा"
        onSubmit={() => {
          if (hatched.trim() === "") {
            toast.error("प्रत्यक्ष जिवंत पिल्लांची संख्या भरा");
            return false;
          }
          const live = Math.round(n(hatched));
          if (live < 0 || live > ex.eggsSet) {
            toast.error(`जिवंत पिल्ले 0 ते ${fmtNum(ex.eggsSet)} दरम्यान असावीत`);
            return false;
          }
          farm.completeHatch(ex.id, live, hatchDate, targetBatchId || undefined);
          toast.success(`${fmtNum(live)} जिवंत पिल्ले पिल्ले संख्येत जोडली!`);
          return true;
        }}
      >
        <div className="rounded-2xl border bg-muted/60 p-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">अंडी ठेवल्याची तारीख</span>
            <b>{formatDate(ex.setDate)}</b>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-muted-foreground">सेट केलेली अंडी</span>
            <b>{fmtNum(ex.eggsSet)} अंडी</b>
          </div>
        </div>

        <QuickDateField label="पिल्ले निघाल्याची तारीख" value={hatchDate} onChange={setHatchDate} />

        <Field
          label="प्रत्यक्ष जिवंत पिल्ले"
          hint={`कमाल ${fmtNum(ex.eggsSet)} · ही संख्या भरल्यावरच पिल्ले संख्या वाढेल`}
        >
          <NumInput value={hatched} onChange={setHatched} step="1" max={ex.eggsSet} autoFocus />
        </Field>

        <Field
          label="पिल्ले कुठे जोडायची? (ऐच्छिक)"
          hint="न निवडल्यास एकूण पक्षी / पिल्ले साठ्यात जोडली जातील"
        >
          <BatchSelect value={targetBatchId} onChange={setTargetBatchId} />
        </Field>
      </Shell>
    );
  }

  return (
    <Shell
      title={ex ? "हॅचरी नोंद संपादित करा" : "हॅचरी अंडी सेट करा"}
      desc="इनक्युबेटरमध्ये अंडी सेट करताच ती विक्रीयोग्य अंडी साठ्यातून वजा होतात. पिल्ले निघाल्यावर 'Hatch Complete' करा."
      {...(ex ? { submitLabel: UPDATE_LABEL } : {})}
      onSubmit={() => {
        if (enteredEggs <= 0) {
          toast.error("ठेवलेली अंडी संख्या भरा");
          return false;
        }
        if (d.daily.length > 0 && enteredEggs > eggsAvailable) {
          toast.error(`विक्रीयोग्य अंडी साठा फक्त ${fmtNum(eggsAvailable)} आहे`);
          return false;
        }
        if (ex) {
          farm.updateHatch(ex.id, {
            setDate,
            eggsSet: enteredEggs,
            note: note.trim(),
          });
          toast.success("हॅचरी नोंद अपडेट झाली");
        } else {
          farm.addHatch({
            setDate,
            eggsSet: enteredEggs,
            hatched: 0,
            status: "incubating",
            note: note.trim(),
          });
          toast.success(`${fmtNum(enteredEggs)} अंडी हॅचरीत सेट केली (साठ्यातून वजा)`);
        }
        return true;
      }}
    >
      <QuickDateField label="अंडी ठेवल्याची तारीख" value={setDate} onChange={setSetDate} />
      <Field label="इनक्युबेटरमध्ये ठेवलेली अंडी">
        <NumInput value={eggsSet} onChange={setEggsSet} step="1" autoFocus />
      </Field>
      <div className="rounded-xl border border-primary/20 bg-tint-green px-3.5 py-2.5 text-xs font-bold text-tint-green-ink sm:text-sm">
        विक्रीयोग्य अंडी साठा: {fmtNum(eggsAvailable)} → सेट केल्यानंतर:{" "}
        <span className={remainingAfterSet < 0 ? "text-destructive" : "tabular-nums"}>
          {fmtNum(remainingAfterSet)}
        </span>
      </div>
      <OptionalNoteField value={note} onChange={setNote} placeholder="उदा. इनक्युबेटर बॅच 1" />
    </Shell>
  );
}

const FORMS: Record<FormKind, () => ReactNode> = {
  weight: WeightForm,
  loose: BirdEventForm,
  daily: DailyForm,
  eggsFeed: EggsFeedForm,
  sale: SaleForm,
  feed: FeedForm,
  expense: ExpenseForm,
  supplierPayment: SupplierPaymentForm,
  task: TaskForm,
  batch: BatchForm,
  customer: CustomerForm,
  payment: PaymentForm,
  vaccine: VaccineForm,
  owner: OwnerForm,
  cash: CashBankForm,
  hatch: HatchForm,
};

type EntryCardItem = {
  kind: FormKind;
  label: string;
  icon: typeof Egg;
  tone: string;
  pro?: boolean;
};

const ALL_ENTRY_CARDS: EntryCardItem[] = [
  // Row 1
  { kind: "daily", label: "रोजची नोंद", icon: Egg, tone: "bg-tint-amber text-tint-amber-ink" },
  { kind: "eggsFeed", label: "अंडी / खाद्य", icon: Wheat, tone: "bg-tint-sky text-tint-sky-ink" },
  { kind: "sale", label: "विक्री", icon: ShoppingCart, tone: "bg-tint-green text-tint-green-ink" },
  // Row 2
  { kind: "expense", label: "खर्च", icon: Receipt, tone: "bg-tint-rose text-tint-rose-ink" },
  { kind: "loose", label: "नवीन पक्षी आले", icon: Bird, tone: "bg-tint-green text-tint-green-ink" },
  { kind: "vaccine", label: "आरोग्य / लस", icon: Syringe, tone: "bg-tint-rose text-tint-rose-ink" },
  // Row 3 (PRO)
  {
    kind: "payment",
    label: "उधारी वसुली",
    icon: HandCoins,
    tone: "bg-tint-lilac text-tint-lilac-ink",
    pro: true,
  },
  {
    kind: "cash",
    label: "रोख / बँक",
    icon: Banknote,
    tone: "bg-tint-green text-tint-green-ink",
    pro: true,
  },
  {
    kind: "supplierPayment",
    label: "पुरवठादार पेमेंट",
    icon: Wallet,
    tone: "bg-tint-amber text-tint-amber-ink",
    pro: true,
  },
  // Row 4 (PRO)
  {
    kind: "customer",
    label: "नवीन ग्राहक",
    icon: UserPlus,
    tone: "bg-tint-sky text-tint-sky-ink",
    pro: true,
  },
  {
    kind: "weight",
    label: "वजन / खाद्य (बॅच)",
    icon: Scale,
    tone: "bg-tint-amber text-tint-amber-ink",
    pro: true,
  },
  {
    kind: "batch",
    label: "नवीन बॅच",
    icon: Layers,
    tone: "bg-tint-green text-tint-green-ink",
    pro: true,
  },
  // Row 5 (PRO)
  {
    kind: "hatch",
    label: "हॅचरी नोंद",
    icon: FlaskConical,
    tone: "bg-tint-amber text-tint-amber-ink",
    pro: true,
  },
];

/** All entry popups, mounted once in the root layout. Closed dialogs unmount, so fields start empty. */
export function FarmDialogs() {
  const { kind, preset, close, allEntriesOpen, closeAllEntries, open } = useForms();
  const locked = useIsProLocked();
  const Form = kind ? FORMS[kind] : null;
  return (
    <>
      <Dialog open={allEntriesOpen} onOpenChange={(o) => !o && closeAllEntries()}>
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-xl font-extrabold text-primary">
              सर्व नोंदी
            </DialogTitle>
            <DialogDescription>नोंद भरण्यासाठी खालीलपैकी पर्याय निवडा.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {ALL_ENTRY_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={`${card.kind}-${card.label}`}
                  type="button"
                  onClick={() => open(card.kind)}
                  className="flex flex-col items-center justify-between gap-1.5 rounded-2xl border border-card-line bg-background px-2 py-3 text-center transition-transform hover:border-primary/40 hover:bg-muted/50 active:scale-[0.97]"
                >
                  <span className={cn("grid size-10 place-items-center rounded-xl", card.tone)}>
                    <Icon className="size-5" />
                  </span>
                  <span className="text-[11px] font-bold leading-tight text-foreground sm:text-xs">
                    {card.label}
                  </span>
                  {card.pro && locked ? (
                    <span
                      data-no-translate
                      className="rounded bg-gold px-1.5 py-0.5 text-[9px] font-extrabold leading-none text-gold-foreground"
                    >
                      PRO
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={kind !== null} onOpenChange={(o) => !o && close()}>
        <DialogContent>
          {Form ? (
            <Form
              key={`${kind}-${preset.editId ?? "new"}-${preset.hatchAction ?? ""}-${preset.customerId ?? ""}-${preset.batchId ?? ""}`}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <FarmTypeDialog />
      <ProSheetDialog />
    </>
  );
}
