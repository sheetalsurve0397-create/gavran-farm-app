import { useSyncExternalStore } from "react";

export const OFFLINE_QUEUE_KEY = "gavranfarm:offline-queue:v1";

export type OfflineRecordKind =
  | "daily"
  | "feed"
  | "expense"
  | "sale"
  | "payment"
  | "supplierPayment"
  | "order"
  | "batch"
  | "hatch"
  | "transfer"
  | "task"
  | "vaccine";

export type OfflineQueueItem = {
  id: string;
  recordId: string;
  kind: OfflineRecordKind;
  summary: string;
  createdAt: string;
};

const EMPTY_QUEUE: OfflineQueueItem[] = [];
let cache: OfflineQueueItem[] | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

export function isDeviceOffline(): boolean {
  if (typeof navigator === "undefined") return false;
  return navigator.onLine === false;
}

export function readOfflineQueue(): OfflineQueueItem[] {
  if (typeof window === "undefined") return EMPTY_QUEUE;
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) {
      cache = EMPTY_QUEUE;
      return cache;
    }
    const parsed = JSON.parse(raw) as unknown;
    cache = Array.isArray(parsed)
      ? (parsed as OfflineQueueItem[]).filter(
          (x) => x && typeof x.id === "string" && typeof x.recordId === "string",
        )
      : EMPTY_QUEUE;
    return cache;
  } catch {
    cache = EMPTY_QUEUE;
    return cache;
  }
}

function writeOfflineQueue(next: OfflineQueueItem[]) {
  cache = next;
  if (typeof window !== "undefined") {
    try {
      if (next.length === 0) {
        window.localStorage.removeItem(OFFLINE_QUEUE_KEY);
      } else {
        window.localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(next));
      }
    } catch {
      // ignore storage errors
    }
  }
  notify();
}

export function enqueueOfflineRecord(
  entry: {
    recordId: string;
    kind: OfflineRecordKind;
    summary: string;
  },
  options?: { force?: boolean },
): OfflineQueueItem | null {
  if (!options?.force && !isDeviceOffline()) return null;
  const current = readOfflineQueue();
  const existingIdx = current.findIndex((x) => x.recordId === entry.recordId);
  const nextItem: OfflineQueueItem = {
    id: existingIdx >= 0 ? (current[existingIdx]?.id ?? crypto.randomUUID()) : crypto.randomUUID(),
    recordId: entry.recordId,
    kind: entry.kind,
    summary: entry.summary,
    createdAt: new Date().toISOString(),
  };
  const next =
    existingIdx >= 0
      ? current.map((item, idx) => (idx === existingIdx ? nextItem : item))
      : [nextItem, ...current].slice(0, 200);
  writeOfflineQueue(next);
  return nextItem;
}

export function removeOfflineRecordByRecordId(recordId: string) {
  const current = readOfflineQueue();
  if (!current.some((x) => x.recordId === recordId)) return;
  writeOfflineQueue(current.filter((x) => x.recordId !== recordId));
}

export function clearOfflineQueue(): number {
  const count = readOfflineQueue().length;
  if (count > 0) {
    writeOfflineQueue(EMPTY_QUEUE);
  }
  return count;
}

export function isRecordPendingOfflineSync(recordId: string): boolean {
  return readOfflineQueue().some((x) => x.recordId === recordId);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === OFFLINE_QUEUE_KEY) {
      cache = null;
      cb();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function useOfflineQueue(): OfflineQueueItem[] {
  return useSyncExternalStore(subscribe, readOfflineQueue, () => EMPTY_QUEUE);
}

export function formatSaveToast(onlineMessage: string): string {
  return isDeviceOffline()
    ? `${onlineMessage} · ऑफलाईन सेव्ह केले (इंटरनेट आल्यावर सिंक होईल)`
    : onlineMessage;
}

export function resetOfflineQueueCacheForTests() {
  cache = null;
}
