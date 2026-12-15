import { useSyncExternalStore } from "react";
import { DEFAULT_SETTINGS, emptyFarmData, type FarmData } from "./types";
import { scheduleForBatch } from "./vaccines";
import { demoFarm } from "./demo";
import { todayStr } from "./dates";
import {
  clearOfflineQueue,
  enqueueOfflineRecord,
  removeOfflineRecordByRecordId,
  type OfflineRecordKind,
} from "./offline-queue";
import type {
  Batch,
  Customer,
  EditHistoryEntry,
  Expense,
  FarmOrder,
  FarmTask,
  Hatch,
  DailyEntry,
  FeedPurchase,
  Payment,
  Sale,
  Settings,
  SupplierPayment,
  TransferRecord,
  VaccineDose,
} from "./types";

const STORAGE_KEY = "gavranfarm:data:v1";
const FARMS_META_KEY = "gavranfarm:farms:v1";
const EDIT_HISTORY_PREFIX = "gavranfarm:edits:v1:";

export type FarmProfile = {
  id: string;
  name: string;
  storageKey: string;
};

type FarmsMeta = {
  activeId: string;
  farms: FarmProfile[];
};

const DEFAULT_FARMS_META: FarmsMeta = {
  activeId: "default",
  farms: [{ id: "default", name: DEFAULT_SETTINGS.farmName, storageKey: STORAGE_KEY }],
};

let cache: FarmData | null = null;
let serverSnapshot: FarmData | null = null;
let farmsMetaCache: FarmsMeta | null = null;
const listeners = new Set<() => void>();
const metaListeners = new Set<() => void>();

export function readFarmsMeta(): FarmsMeta {
  if (typeof window === "undefined") return DEFAULT_FARMS_META;
  if (farmsMetaCache) return farmsMetaCache;
  try {
    const raw = window.localStorage.getItem(FARMS_META_KEY);
    if (!raw) {
      farmsMetaCache = DEFAULT_FARMS_META;
      return farmsMetaCache;
    }
    const parsed = JSON.parse(raw) as Partial<FarmsMeta>;
    if (!Array.isArray(parsed.farms) || parsed.farms.length === 0) {
      farmsMetaCache = DEFAULT_FARMS_META;
      return farmsMetaCache;
    }
    const activeId =
      parsed.activeId && parsed.farms.some((f) => f.id === parsed.activeId)
        ? parsed.activeId
        : (parsed.farms[0]?.id ?? "default");
    farmsMetaCache = { activeId, farms: parsed.farms };
    return farmsMetaCache;
  } catch {
    farmsMetaCache = DEFAULT_FARMS_META;
    return farmsMetaCache;
  }
}

function writeFarmsMeta(meta: FarmsMeta) {
  farmsMetaCache = meta;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FARMS_META_KEY, JSON.stringify(meta));
  } catch {
    // ignore storage errors
  }
  metaListeners.forEach((l) => l());
}

function activeStorageKey(): string {
  const meta = readFarmsMeta();
  return meta.farms.find((f) => f.id === meta.activeId)?.storageKey ?? STORAGE_KEY;
}

export function getFarmsServerSnapshot(): FarmsMeta {
  return DEFAULT_FARMS_META;
}

function subscribeFarmsMeta(cb: () => void) {
  metaListeners.add(cb);
  return () => void metaListeners.delete(cb);
}

export function useFarms(): FarmsMeta {
  return useSyncExternalStore(subscribeFarmsMeta, readFarmsMeta, getFarmsServerSnapshot);
}

// The farm's old number is swapped for the current default; any other number the user typed is kept.
function migrateSettings(s: FarmData["settings"]): FarmData["settings"] {
  return s.phone === "9922566472" ? { ...s, phone: DEFAULT_SETTINGS.phone } : s;
}

function normalize(raw: unknown): FarmData {
  const base = emptyFarmData();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<FarmData>;
  return {
    version: 1,
    settings: migrateSettings({ ...base.settings, ...(r.settings ?? {}) }),
    batches: Array.isArray(r.batches) ? r.batches : [],
    daily: Array.isArray(r.daily) ? r.daily : [],
    feedPurchases: Array.isArray(r.feedPurchases) ? r.feedPurchases : [],
    expenses: Array.isArray(r.expenses) ? r.expenses : [],
    supplierPayments: Array.isArray(r.supplierPayments) ? r.supplierPayments : [],
    tasks: Array.isArray(r.tasks) ? r.tasks : [],
    customers: Array.isArray(r.customers) ? r.customers : [],
    sales: Array.isArray(r.sales) ? r.sales : [],
    payments: Array.isArray(r.payments) ? r.payments : [],
    vaccines: Array.isArray(r.vaccines) ? r.vaccines : [],
    hatches: Array.isArray(r.hatches) ? r.hatches : [],
    transfers: Array.isArray(r.transfers) ? r.transfers : [],
    orders: Array.isArray(r.orders) ? r.orders : [],
  };
}

function load(): FarmData {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(activeStorageKey());
    cache = normalize(raw ? JSON.parse(raw) : null);
  } catch {
    cache = emptyFarmData();
  }
  return cache;
}

const editHistoryListeners = new Set<() => void>();
const editHistoryCache = new Map<string, EditHistoryEntry[]>();
const EMPTY_EDIT_HISTORY: EditHistoryEntry[] = [];

function editHistoryKey(): string {
  return `${EDIT_HISTORY_PREFIX}${readFarmsMeta().activeId}`;
}

export function readEditHistory(): EditHistoryEntry[] {
  if (typeof window === "undefined") return EMPTY_EDIT_HISTORY;
  const key = editHistoryKey();
  const cached = editHistoryCache.get(key);
  if (cached) return cached;
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const list = Array.isArray(parsed) ? (parsed as EditHistoryEntry[]) : [];
    editHistoryCache.set(key, list);
    return list;
  } catch {
    editHistoryCache.set(key, EMPTY_EDIT_HISTORY);
    return EMPTY_EDIT_HISTORY;
  }
}

function appendEditHistory(
  action: EditHistoryEntry["action"],
  recordType: string,
  summary: string,
) {
  if (typeof window === "undefined" || demo !== null) return;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const entry: EditHistoryEntry = {
    id: crypto.randomUUID(),
    timestamp: now.toISOString(),
    date: todayStr(),
    time: `${hh}:${mm}`,
    action,
    recordType,
    summary,
  };
  const key = editHistoryKey();
  const next = [entry, ...readEditHistory()].slice(0, 50);
  editHistoryCache.set(key, next);
  try {
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  editHistoryListeners.forEach((l) => l());
}

function subscribeEditHistory(cb: () => void) {
  editHistoryListeners.add(cb);
  return () => void editHistoryListeners.delete(cb);
}

export function useEditHistory(): EditHistoryEntry[] {
  return useSyncExternalStore(subscribeEditHistory, readEditHistory, () => EMPTY_EDIT_HISTORY);
}

const changeListeners = new Set<(fromCloud: boolean) => void>();

/** Notified after every save; fromCloud is true when the change came from the account copy. */
export function onFarmChange(cb: (fromCloud: boolean) => void) {
  changeListeners.add(cb);
  return () => void changeListeners.delete(cb);
}

function commit(next: FarmData, fromCloud = false) {
  if (demo !== null && !fromCloud) {
    demo = next;
    listeners.forEach((l) => l());
    return;
  }
  cache = next;
  try {
    window.localStorage.setItem(activeStorageKey(), JSON.stringify(next));
    const meta = readFarmsMeta();
    const cur = meta.farms.find((f) => f.id === meta.activeId);
    if (cur && next.settings.farmName && cur.name !== next.settings.farmName) {
      writeFarmsMeta({
        ...meta,
        farms: meta.farms.map((f) =>
          f.id === meta.activeId ? { ...f, name: next.settings.farmName } : f,
        ),
      });
    }
  } catch {
    // storage full or blocked: keep the in-memory copy
  }
  listeners.forEach((l) => l());
  changeListeners.forEach((l) => l(fromCloud));
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === activeStorageKey() || e.key === FARMS_META_KEY) {
      cache = null;
      farmsMetaCache = null;
      cb();
      metaListeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getServerSnapshot(): FarmData {
  if (!serverSnapshot) serverSnapshot = emptyFarmData();
  return serverSnapshot;
}

// Demo mode swaps what screens read for sample data; real records are untouched.
let demo: FarmData | null = null;
const demoListeners = new Set<() => void>();
export function setDemoMode(on: boolean) {
  demo = on ? demoFarm(todayStr()) : null;
  listeners.forEach((l) => l());
  demoListeners.forEach((l) => l());
}
export function isDemoActive(): boolean {
  return demo !== null;
}
export function useDemoMode(): boolean {
  return useSyncExternalStore(
    (cb) => {
      demoListeners.add(cb);
      return () => void demoListeners.delete(cb);
    },
    () => demo !== null,
    () => false,
  );
}
const read = () => demo ?? load();

export function useFarm(): FarmData {
  return useSyncExternalStore(subscribe, read, getServerSnapshot);
}

const uid = () => crypto.randomUUID();

type Without<T> = Omit<T, "id">;
type Patch<T> = Partial<Omit<T, "id">>;

function patchList<T extends { id: string }>(xs: T[], id: string, patch: Patch<T>): T[] {
  return xs.map((x) => (x.id === id ? { ...x, ...patch } : x));
}

function queueOfflineIfReal(recordId: string, kind: OfflineRecordKind, summary: string) {
  if (demo !== null) return;
  enqueueOfflineRecord({ recordId, kind, summary });
}

export const farm = {
  switchFarm(id: string) {
    const meta = readFarmsMeta();
    if (!meta.farms.some((f) => f.id === id)) return;
    cache = null;
    writeFarmsMeta({ ...meta, activeId: id });
    listeners.forEach((l) => l());
    editHistoryListeners.forEach((l) => l());
    changeListeners.forEach((l) => l(false));
  },
  addFarm(name: string, village = "") {
    const clean = name.trim() || "नवीन फार्म";
    const meta = readFarmsMeta();
    const curData = load();
    const syncedFarms = meta.farms.map((f) =>
      f.id === meta.activeId ? { ...f, name: curData.settings.farmName || f.name } : f,
    );
    const id = uid();
    const storageKey = `gavranfarm:data:farm:${id}`;
    const nextData: FarmData = {
      ...emptyFarmData(),
      settings: {
        ...DEFAULT_SETTINGS,
        farmName: clean,
        village: village.trim() || DEFAULT_SETTINGS.village,
      },
    };
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextData));
    } catch {
      // ignore storage errors
    }
    cache = nextData;
    writeFarmsMeta({
      activeId: id,
      farms: [...syncedFarms, { id, name: clean, storageKey }],
    });
    listeners.forEach((l) => l());
    changeListeners.forEach((l) => l(false));
    return id;
  },
  saveFarmName(name: string): string {
    const clean = name.trim() || DEFAULT_SETTINGS.farmName;
    const persisted = load();
    const nextPersisted: FarmData = {
      ...persisted,
      settings: { ...persisted.settings, farmName: clean },
    };
    cache = nextPersisted;
    try {
      window.localStorage.setItem(activeStorageKey(), JSON.stringify(nextPersisted));
      const meta = readFarmsMeta();
      writeFarmsMeta({
        ...meta,
        farms: meta.farms.map((f) => (f.id === meta.activeId ? { ...f, name: clean } : f)),
      });
    } catch {
      // storage full or blocked: keep the in-memory copy
    }
    if (demo !== null) {
      demo = { ...demo, settings: { ...demo.settings, farmName: clean } };
    }
    listeners.forEach((l) => l());
    changeListeners.forEach((l) => l(false));
    return clean;
  },
  updateSettings(s: Partial<Settings>) {
    const d = read();
    commit({ ...d, settings: { ...d.settings, ...s } });
  },
  addBatch(b: Without<Batch>, withSchedule: boolean) {
    const d = read();
    const batch: Batch = { ...b, id: uid() };
    const doses: VaccineDose[] = withSchedule
      ? scheduleForBatch(b.startDate, b.ageAtStartDays).map((s) => ({
          id: uid(),
          batchId: batch.id,
          name: s.name,
          dueDate: s.dueDate,
          doneDate: "",
          note: "",
        }))
      : [];
    commit({ ...d, batches: [...d.batches, batch], vaccines: [...d.vaccines, ...doses] });
    queueOfflineIfReal(batch.id, "batch", `${batch.name} (${batch.birdCount} पक्षी)`);
  },
  updateBatch(id: string, p: Patch<Batch>) {
    const d = read();
    const prev = d.batches.find((b) => b.id === id);
    commit({ ...d, batches: patchList(d.batches, id, p) });
    if (prev) {
      const summary = `${p.name ?? prev.name} (${p.birdCount ?? prev.birdCount} पक्षी)`;
      appendEditHistory("दुरुस्ती", "बॅच", summary);
      queueOfflineIfReal(id, "batch", summary);
    }
  },
  deleteBatch(id: string) {
    const d = read();
    const prev = d.batches.find((b) => b.id === id);
    const nextExpenses = (d.expenses ?? []).filter((e) => {
      if (e.batchId === id) return false;
      if (
        prev &&
        !e.batchId &&
        e.category === "पिल्ले / पक्षी खरेदी" &&
        e.date === prev.startDate &&
        (prev.purchaseCost ? e.amount === prev.purchaseCost : e.title.includes(prev.name))
      ) {
        return false;
      }
      return true;
    });
    const nextDaily = d.daily
      .map((entry) => {
        if (entry.batchId !== id) return entry;
        const hasOtherMetrics =
          entry.eggs > 0 ||
          entry.brokenEggs > 0 ||
          (entry.homeEggs ?? 0) > 0 ||
          entry.feedUsedKg > 0;
        return hasOtherMetrics ? { ...entry, batchId: "", mortality: 0 } : null;
      })
      .filter((entry): entry is DailyEntry => entry !== null);

    const nextTransfers = (d.transfers ?? [])
      .filter((t) => t.batchId !== id)
      .map((t) => {
        if (t.toBatchId !== id) return t;
        const { toBatchId: _, ...rest } = t;
        return rest;
      });

    commit({
      ...d,
      batches: d.batches.filter((b) => b.id !== id),
      vaccines: d.vaccines.filter((v) => v.batchId !== id),
      expenses: nextExpenses,
      daily: nextDaily,
      transfers: nextTransfers,
    });
    if (prev) appendEditHistory("हटवले", "बॅच", prev.name);
    if (demo === null) removeOfflineRecordByRecordId(id);
  },
  addDaily(e: Without<DailyEntry>) {
    const d = read();
    const id = uid();
    commit({ ...d, daily: [...d.daily, { ...e, id }] });
    queueOfflineIfReal(id, "daily", `${e.date} · अंडी ${e.eggs} · खाद्य ${e.feedUsedKg} किलो`);
  },
  updateDaily(id: string, p: Patch<DailyEntry>) {
    const d = read();
    const prev = d.daily.find((x) => x.id === id);
    commit({ ...d, daily: patchList(d.daily, id, p) });
    if (prev) {
      const summary = `${p.date ?? prev.date} · अंडी ${p.eggs ?? prev.eggs} · खाद्य ${p.feedUsedKg ?? prev.feedUsedKg} किलो`;
      appendEditHistory("दुरुस्ती", "रोजची नोंद", summary);
      queueOfflineIfReal(id, "daily", summary);
    }
  },
  deleteDaily(id: string) {
    const d = read();
    const prev = d.daily.find((x) => x.id === id);
    commit({ ...d, daily: d.daily.filter((x) => x.id !== id) });
    if (prev) appendEditHistory("हटवले", "रोजची नोंद", `${prev.date} · अंडी ${prev.eggs}`);
    if (demo === null) removeOfflineRecordByRecordId(id);
  },
  addFeedPurchase(p: Without<FeedPurchase>) {
    const d = read();
    const id = uid();
    commit({ ...d, feedPurchases: [...d.feedPurchases, { ...p, id }] });
    queueOfflineIfReal(id, "feed", `${p.feedType} · ${p.qtyKg} किलो · ₹${p.total}`);
  },
  updateFeedPurchase(id: string, p: Patch<FeedPurchase>) {
    const d = read();
    const prev = d.feedPurchases.find((x) => x.id === id);
    commit({ ...d, feedPurchases: patchList(d.feedPurchases, id, p) });
    if (prev) {
      const summary = `${p.feedType ?? prev.feedType} · ${p.qtyKg ?? prev.qtyKg} किलो · ₹${p.total ?? prev.total}`;
      appendEditHistory("दुरुस्ती", "खाद्य खरेदी", summary);
      queueOfflineIfReal(id, "feed", summary);
    }
  },
  deleteFeedPurchase(id: string) {
    const d = read();
    const prev = d.feedPurchases.find((x) => x.id === id);
    commit({ ...d, feedPurchases: d.feedPurchases.filter((x) => x.id !== id) });
    if (prev) appendEditHistory("हटवले", "खाद्य खरेदी", `${prev.feedType} · ₹${prev.total}`);
    if (demo === null) removeOfflineRecordByRecordId(id);
  },
  addExpense(e: Without<Expense>) {
    const d = read();
    const id = uid();
    commit({ ...d, expenses: [...(d.expenses ?? []), { ...e, id }] });
    queueOfflineIfReal(id, "expense", `${e.title} · ₹${e.amount}`);
  },
  updateExpense(id: string, p: Patch<Expense>) {
    const d = read();
    const prev = (d.expenses ?? []).find((x) => x.id === id);
    commit({ ...d, expenses: patchList(d.expenses ?? [], id, p) });
    if (prev) {
      const summary = `${p.title ?? prev.title} · ₹${p.amount ?? prev.amount}`;
      appendEditHistory("दुरुस्ती", "खर्च", summary);
      queueOfflineIfReal(id, "expense", summary);
    }
  },
  deleteExpense(id: string) {
    const d = read();
    const prev = (d.expenses ?? []).find((x) => x.id === id);
    commit({ ...d, expenses: (d.expenses ?? []).filter((x) => x.id !== id) });
    if (prev) appendEditHistory("हटवले", "खर्च", `${prev.title} · ₹${prev.amount}`);
    if (demo === null) removeOfflineRecordByRecordId(id);
  },
  addSupplierPayment(sp: Without<SupplierPayment>) {
    const d = read();
    const id = uid();
    commit({ ...d, supplierPayments: [...(d.supplierPayments ?? []), { ...sp, id }] });
    queueOfflineIfReal(id, "supplierPayment", `${sp.supplier} · ₹${sp.amount}`);
  },
  updateSupplierPayment(id: string, p: Patch<SupplierPayment>) {
    const d = read();
    const prev = (d.supplierPayments ?? []).find((x) => x.id === id);
    commit({ ...d, supplierPayments: patchList(d.supplierPayments ?? [], id, p) });
    if (prev) {
      const summary = `${p.supplier ?? prev.supplier} · ₹${p.amount ?? prev.amount}`;
      appendEditHistory("दुरुस्ती", "पुरवठादार पेमेंट", summary);
      queueOfflineIfReal(id, "supplierPayment", summary);
    }
  },
  deleteSupplierPayment(id: string) {
    const d = read();
    const prev = (d.supplierPayments ?? []).find((x) => x.id === id);
    commit({ ...d, supplierPayments: (d.supplierPayments ?? []).filter((x) => x.id !== id) });
    if (prev) appendEditHistory("हटवले", "पुरवठादार पेमेंट", `${prev.supplier} · ₹${prev.amount}`);
    if (demo === null) removeOfflineRecordByRecordId(id);
  },
  addTask(t: Without<FarmTask>) {
    const d = read();
    const id = uid();
    commit({ ...d, tasks: [...(d.tasks ?? []), { ...t, id }] });
    queueOfflineIfReal(id, "task", t.title);
  },
  updateTask(id: string, p: Patch<FarmTask>) {
    const d = read();
    const prev = (d.tasks ?? []).find((x) => x.id === id);
    commit({ ...d, tasks: patchList(d.tasks ?? [], id, p) });
    if (prev) appendEditHistory("दुरुस्ती", "काम", p.title ?? prev.title);
  },
  setTaskDone(id: string, doneDate: string) {
    const d = read();
    commit({ ...d, tasks: (d.tasks ?? []).map((t) => (t.id === id ? { ...t, doneDate } : t)) });
  },
  postponeTask(id: string, dueDate: string) {
    const d = read();
    commit({ ...d, tasks: (d.tasks ?? []).map((t) => (t.id === id ? { ...t, dueDate } : t)) });
  },
  deleteTask(id: string) {
    const d = read();
    const prev = (d.tasks ?? []).find((t) => t.id === id);
    commit({ ...d, tasks: (d.tasks ?? []).filter((t) => t.id !== id) });
    if (prev) appendEditHistory("हटवले", "काम", prev.title);
    if (demo === null) removeOfflineRecordByRecordId(id);
  },
  addCustomer(c: Without<Customer>): string {
    const d = read();
    const id = uid();
    commit({ ...d, customers: [...d.customers, { ...c, id }] });
    return id;
  },
  updateCustomer(id: string, p: Patch<Customer>) {
    const d = read();
    const prev = d.customers.find((c) => c.id === id);
    commit({ ...d, customers: patchList(d.customers, id, p) });
    if (prev) appendEditHistory("दुरुस्ती", "ग्राहक", p.name ?? prev.name);
  },
  deleteCustomer(id: string) {
    const d = read();
    const prev = d.customers.find((c) => c.id === id);
    commit({
      ...d,
      customers: d.customers.filter((c) => c.id !== id),
      sales: d.sales.filter((s) => s.customerId !== id),
      payments: d.payments.filter((p) => p.customerId !== id),
    });
    if (prev) appendEditHistory("हटवले", "ग्राहक", prev.name);
  },
  addSale(s: Without<Sale>) {
    const d = read();
    const id = uid();
    commit({ ...d, sales: [...d.sales, { ...s, id }] });
    queueOfflineIfReal(id, "sale", `${s.date} · ₹${s.total}`);
  },
  updateSale(id: string, p: Patch<Sale>) {
    const d = read();
    const prev = d.sales.find((x) => x.id === id);
    commit({ ...d, sales: patchList(d.sales, id, p) });
    if (prev) {
      const summary = `${p.date ?? prev.date} · ₹${p.total ?? prev.total}`;
      appendEditHistory("दुरुस्ती", "विक्री", summary);
      queueOfflineIfReal(id, "sale", summary);
    }
  },
  deleteSale(id: string) {
    const d = read();
    const prev = d.sales.find((x) => x.id === id);
    commit({ ...d, sales: d.sales.filter((x) => x.id !== id) });
    if (prev) appendEditHistory("हटवले", "विक्री", `${prev.date} · ₹${prev.total}`);
    if (demo === null) removeOfflineRecordByRecordId(id);
  },
  addPayment(p: Without<Payment>) {
    const d = read();
    const id = uid();
    commit({ ...d, payments: [...d.payments, { ...p, id }] });
    queueOfflineIfReal(id, "payment", `${p.date} · ₹${p.amount}`);
  },
  updatePayment(id: string, p: Patch<Payment>) {
    const d = read();
    const prev = d.payments.find((x) => x.id === id);
    commit({ ...d, payments: patchList(d.payments, id, p) });
    if (prev) {
      const summary = `${p.date ?? prev.date} · ₹${p.amount ?? prev.amount}`;
      appendEditHistory("दुरुस्ती", "उधारी वसुली", summary);
      queueOfflineIfReal(id, "payment", summary);
    }
  },
  deletePayment(id: string) {
    const d = read();
    const prev = d.payments.find((x) => x.id === id);
    commit({ ...d, payments: d.payments.filter((x) => x.id !== id) });
    if (prev) appendEditHistory("हटवले", "उधारी वसुली", `${prev.date} · ₹${prev.amount}`);
    if (demo === null) removeOfflineRecordByRecordId(id);
  },
  addVaccine(v: Without<VaccineDose>) {
    const d = read();
    const id = uid();
    commit({ ...d, vaccines: [...d.vaccines, { ...v, id }] });
    queueOfflineIfReal(id, "vaccine", v.name);
  },
  updateVaccine(id: string, p: Patch<VaccineDose>) {
    const d = read();
    const prev = d.vaccines.find((x) => x.id === id);
    commit({ ...d, vaccines: patchList(d.vaccines, id, p) });
    if (prev) appendEditHistory("दुरुस्ती", "आरोग्य / लस", p.name ?? prev.name);
  },
  setVaccineDone(id: string, doneDate: string) {
    const d = read();
    commit({ ...d, vaccines: d.vaccines.map((v) => (v.id === id ? { ...v, doneDate } : v)) });
  },
  postponeVaccine(id: string, dueDate: string) {
    const d = read();
    commit({ ...d, vaccines: d.vaccines.map((v) => (v.id === id ? { ...v, dueDate } : v)) });
  },
  deleteVaccine(id: string) {
    const d = read();
    const prev = d.vaccines.find((x) => x.id === id);
    commit({ ...d, vaccines: d.vaccines.filter((x) => x.id !== id) });
    if (prev) appendEditHistory("हटवले", "आरोग्य / लस", prev.name);
    if (demo === null) removeOfflineRecordByRecordId(id);
  },
  addHatch(h: Without<Hatch>) {
    const d = read();
    const id = uid();
    const status = h.status ?? "incubating";
    const hatched = status === "completed" ? Math.max(0, Math.round(h.hatched)) : 0;
    commit({ ...d, hatches: [...d.hatches, { ...h, hatched, status, id }] });
    queueOfflineIfReal(id, "hatch", `${h.eggsSet} अंडी सेट`);
  },
  completeHatch(id: string, hatchedCount: number, hatchDate: string, targetBatchId?: string) {
    const d = read();
    const existing = d.hatches.find((x) => x.id === id);
    if (!existing) return;
    const live = Math.max(0, Math.min(existing.eggsSet, Math.round(hatchedCount)));
    const prevAdded = existing.chicksAddedToStock ? existing.hatched : 0;
    const delta = live - prevAdded;
    const chosenBatchId = targetBatchId ?? existing.targetBatchId ?? "";
    const targetBatch = chosenBatchId ? d.batches.find((b) => b.id === chosenBatchId) : undefined;

    let nextBatches = d.batches;
    let nextLoose = d.settings.looseBirds ?? 0;

    if (
      existing.chicksAddedToStock &&
      existing.targetBatchId &&
      existing.targetBatchId !== chosenBatchId
    ) {
      // Revert previous target before applying to new target
      const oldBatch = d.batches.find((b) => b.id === existing.targetBatchId);
      if (oldBatch) {
        nextBatches = nextBatches.map((b) =>
          b.id === oldBatch.id ? { ...b, birdCount: Math.max(0, b.birdCount - prevAdded) } : b,
        );
      } else {
        nextLoose = Math.max(0, nextLoose - prevAdded);
      }
      if (targetBatch) {
        nextBatches = nextBatches.map((b) =>
          b.id === targetBatch.id ? { ...b, birdCount: b.birdCount + live } : b,
        );
      } else {
        nextLoose += live;
      }
    } else if (delta !== 0) {
      if (targetBatch) {
        nextBatches = nextBatches.map((b) =>
          b.id === targetBatch.id ? { ...b, birdCount: Math.max(0, b.birdCount + delta) } : b,
        );
      } else {
        nextLoose = Math.max(0, nextLoose + delta);
      }
    }

    commit({
      ...d,
      settings: { ...d.settings, looseBirds: nextLoose },
      batches: nextBatches,
      hatches: d.hatches.map((x) =>
        x.id === id
          ? {
              ...x,
              hatched: live,
              status: "completed" as const,
              hatchDate,
              chicksAddedToStock: true,
              ...(chosenBatchId ? { targetBatchId: chosenBatchId } : {}),
            }
          : x,
      ),
    });
    appendEditHistory("पूर्ण", "हॅचरी", `${existing.eggsSet} अंड्यांतून ${live} जिवंत पिल्ले`);
  },
  updateHatch(id: string, p: Patch<Hatch>) {
    const d = read();
    const existing = d.hatches.find((x) => x.id === id);
    if (!existing) return;

    let nextBatches = d.batches;
    let nextLoose = d.settings.looseBirds ?? 0;

    if (existing.chicksAddedToStock && typeof p.hatched === "number") {
      const nextHatched = Math.max(
        0,
        Math.min(p.eggsSet ?? existing.eggsSet, Math.round(p.hatched)),
      );
      const delta = nextHatched - existing.hatched;
      if (delta !== 0) {
        const tb = existing.targetBatchId
          ? d.batches.find((b) => b.id === existing.targetBatchId)
          : undefined;
        if (tb) {
          nextBatches = nextBatches.map((b) =>
            b.id === tb.id ? { ...b, birdCount: Math.max(0, b.birdCount + delta) } : b,
          );
        } else {
          nextLoose = Math.max(0, nextLoose + delta);
        }
      }
    }

    commit({
      ...d,
      settings: { ...d.settings, looseBirds: nextLoose },
      batches: nextBatches,
      hatches: patchList(d.hatches, id, p),
    });
    appendEditHistory("दुरुस्ती", "हॅचरी", `${p.eggsSet ?? existing.eggsSet} अंडी सेट`);
  },
  deleteHatch(id: string) {
    const d = read();
    const existing = d.hatches.find((x) => x.id === id);
    let nextBatches = d.batches;
    let nextLoose = d.settings.looseBirds ?? 0;

    if (existing?.chicksAddedToStock && existing.hatched > 0) {
      const tb = existing.targetBatchId
        ? d.batches.find((b) => b.id === existing.targetBatchId)
        : undefined;
      if (tb) {
        nextBatches = nextBatches.map((b) =>
          b.id === tb.id ? { ...b, birdCount: Math.max(0, b.birdCount - existing.hatched) } : b,
        );
      } else {
        nextLoose = Math.max(0, nextLoose - existing.hatched);
      }
    }

    commit({
      ...d,
      settings: { ...d.settings, looseBirds: nextLoose },
      batches: nextBatches,
      hatches: d.hatches.filter((x) => x.id !== id),
    });
    if (existing) appendEditHistory("हटवले", "हॅचरी", `${existing.eggsSet} अंडी`);
    if (demo === null) removeOfflineRecordByRecordId(id);
  },
  addTransfer(t: Without<TransferRecord>): string {
    const d = read();
    const id = uid();
    commit({
      ...d,
      transfers: [...(d.transfers ?? []), { ...t, id }],
    });
    queueOfflineIfReal(id, "transfer", t.destination);
    return id;
  },
  deleteTransfer(id: string) {
    const d = read();
    const prev = (d.transfers ?? []).find((x) => x.id === id);
    commit({
      ...d,
      transfers: (d.transfers ?? []).filter((x) => x.id !== id),
    });
    if (prev) {
      appendEditHistory(
        "हटवले",
        "ट्रान्स्फर",
        `${prev.destination} · ${prev.type === "cash_bank" ? `₹${prev.amount ?? 0}` : `${prev.qty}`}`,
      );
    }
    if (demo === null) removeOfflineRecordByRecordId(id);
  },
  addOrder(o: Without<FarmOrder>): string {
    const d = read();
    const id = uid();
    commit({
      ...d,
      orders: [...(d.orders ?? []), { ...o, id }],
    });
    queueOfflineIfReal(id, "order", `${o.customerName} · ₹${o.total}`);
    return id;
  },
  updateOrder(id: string, p: Patch<FarmOrder>) {
    const d = read();
    const prev = (d.orders ?? []).find((x) => x.id === id);
    commit({
      ...d,
      orders: patchList(d.orders ?? [], id, p),
    });
    if (prev) {
      appendEditHistory(
        "दुरुस्ती",
        "ऑर्डर",
        `${p.customerName ?? prev.customerName} · ₹${p.total ?? prev.total}`,
      );
    }
  },
  completeOrder(id: string, deliveredDate: string): { ok: boolean; saleId?: string } {
    const d = read();
    const order = (d.orders ?? []).find((x) => x.id === id);
    if (!order || order.status === "delivered") {
      return { ok: false };
    }

    // Match existing customer or create one so ledger stays consistent
    let finalCustomerId = order.customerId;
    const cleanName = order.customerName.trim();
    const cleanPhone = order.customerPhone.trim();
    if (!finalCustomerId && cleanName) {
      const match = d.customers.find(
        (c) =>
          c.name.trim().toLowerCase() === cleanName.toLowerCase() &&
          (!cleanPhone || c.phone.trim() === cleanPhone),
      );
      if (match) {
        finalCustomerId = match.id;
      }
    }

    let nextCustomers = d.customers;
    if (!finalCustomerId && cleanName) {
      finalCustomerId = uid();
      nextCustomers = [
        ...d.customers,
        { id: finalCustomerId, name: cleanName, phone: cleanPhone, village: "" },
      ];
    }

    const saleItem: Sale["item"] =
      order.itemKind === "eggs" ? "eggs" : order.itemKind === "manure" ? "manure" : "birds";

    const stockQty =
      order.itemKind === "eggs"
        ? Math.round(order.unit === "tray" ? order.qty * 30 : order.qty)
        : order.itemKind === "live_birds" && order.unit === "kg"
          ? Math.max(1, Math.round(order.birdHeadCount || order.qty))
          : Math.round(order.qty);

    const perStockRate =
      stockQty > 0 ? Math.round((order.total / stockQty) * 100) / 100 : order.rate;

    const unitLabel =
      order.unit === "tray"
        ? "ट्रे"
        : order.unit === "kg"
          ? "किलो"
          : order.unit === "bag"
            ? "गोणी"
            : order.itemKind === "chicks"
              ? "पिल्ले"
              : order.itemKind === "live_birds"
                ? "पक्षी"
                : "नग";

    const itemLabel =
      order.itemKind === "eggs"
        ? "अंडी"
        : order.itemKind === "live_birds"
          ? "जिवंत पक्षी"
          : order.itemKind === "chicks"
            ? "पिल्ले (Chicks)"
            : "कोंबडी खत";

    const saleId = uid();
    const remaining = Math.max(0, Math.round((order.total - order.advancePaid) * 100) / 100);
    const payLabel = order.payMode === "bank" ? "ऑनलाईन-UPI" : "रोख";
    const noteParts = [
      payLabel,
      `ऑर्डर डिलिव्हरी`,
      `${itemLabel}: ${order.qty} ${unitLabel}`,
      order.advancePaid > 0 ? `अ‍ॅडव्हान्स ₹${order.advancePaid} + बाकी ₹${remaining}` : "",
      order.note.trim(),
    ].filter(Boolean);

    const sale: Sale = {
      id: saleId,
      date: deliveredDate,
      customerId: finalCustomerId,
      item: saleItem,
      batchId: saleItem === "birds" ? (order.batchId ?? "") : "",
      qty: stockQty,
      rate: perStockRate,
      total: order.total,
      paid: order.total,
      payMode: order.payMode ?? "cash",
      note: noteParts.join(" · "),
      itemLabel,
      unitQty: order.qty,
      unitRate: order.rate,
      unitLabel,
    };

    commit({
      ...d,
      customers: nextCustomers,
      sales: [...d.sales, sale],
      orders: (d.orders ?? []).map((x) =>
        x.id === id
          ? {
              ...x,
              customerId: finalCustomerId,
              status: "delivered" as const,
              deliveredDate,
              saleId,
            }
          : x,
      ),
    });
    appendEditHistory("पूर्ण", "ऑर्डर डिलिव्हरी", `${order.customerName} · ₹${order.total}`);
    return { ok: true, saleId };
  },
  deleteOrder(id: string) {
    const d = read();
    const prev = (d.orders ?? []).find((x) => x.id === id);
    commit({
      ...d,
      orders: (d.orders ?? []).filter((x) => x.id !== id),
    });
    if (prev) {
      appendEditHistory("हटवले", "ऑर्डर", `${prev.customerName} · ₹${prev.total}`);
    }
    if (demo === null) removeOfflineRecordByRecordId(id);
  },
  /** Current data, for the account sync. */
  snapshot(): FarmData {
    return load();
  },
  /** Replace local data with the copy saved in the farmer's account. */
  replaceFromCloud(raw: unknown) {
    commit(normalize(raw), true);
  },
  exportJson(): string {
    return JSON.stringify(load(), null, 2);
  },
  importJson(text: string) {
    commit(normalize(JSON.parse(text)));
  },
  reset() {
    commit(emptyFarmData());
    if (demo === null) clearOfflineQueue();
  },
};
