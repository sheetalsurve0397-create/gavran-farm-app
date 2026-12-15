import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearOfflineQueue,
  OFFLINE_QUEUE_KEY,
  readOfflineQueue,
  resetOfflineQueueCacheForTests,
} from "./offline-queue";
import { farm, setDemoMode } from "./store";

describe("offline entry queue and sync lifecycle", () => {
  const originalOnLine = Object.getOwnPropertyDescriptor(window.navigator, "onLine");

  function setNavigatorOnline(online: boolean) {
    Object.defineProperty(window.navigator, "onLine", {
      configurable: true,
      get: () => online,
    });
  }

  beforeEach(() => {
    window.localStorage.clear();
    resetOfflineQueueCacheForTests();
    farm.reset();
    setDemoMode(false);
  });

  afterEach(() => {
    setDemoMode(false);
    if (originalOnLine) {
      Object.defineProperty(window.navigator, "onLine", originalOnLine);
    } else {
      setNavigatorOnline(true);
    }
    vi.restoreAllMocks();
  });

  it("queues daily, feed, expense, and sale records in localStorage only when offline", () => {
    setNavigatorOnline(true);
    farm.addDaily({
      date: "2026-12-14",
      batchId: "",
      eggs: 40,
      brokenEggs: 1,
      feedUsedKg: 3,
      mortality: 0,
      note: "Online entry",
    });
    expect(readOfflineQueue()).toHaveLength(0);

    setNavigatorOnline(false);
    farm.addDaily({
      date: "2026-12-14",
      batchId: "",
      eggs: 55,
      brokenEggs: 0,
      feedUsedKg: 4,
      mortality: 0,
      note: "Offline egg entry",
    });
    farm.addFeedPurchase({
      date: "2026-12-14",
      feedType: "लेयर खाद्य",
      qtyKg: 50,
      ratePerKg: 32,
      total: 1600,
      paid: 1600,
      payMode: "cash",
      supplier: "कृषी केंद्र",
    });
    farm.addExpense({
      date: "2026-12-14",
      category: "औषध / लस",
      title: "लस",
      amount: 350,
      paid: 350,
      payMode: "cash",
      supplier: "",
      note: "रोख",
    });
    farm.addSale({
      date: "2026-12-14",
      customerId: "",
      item: "eggs",
      batchId: "",
      qty: 30,
      rate: 7,
      total: 210,
      paid: 210,
      payMode: "cash",
      note: "रोख",
    });

    const queue = readOfflineQueue();
    expect(queue).toHaveLength(4);
    expect(queue.map((q) => q.kind)).toEqual(["sale", "expense", "feed", "daily"]);
    expect(readOfflineQueue()).toBe(queue);

    const raw = window.localStorage.getItem(OFFLINE_QUEUE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw ?? "[]")).toHaveLength(4);
  });

  it("removes deleted records from offline queue and clears queue cleanly after sync", () => {
    setNavigatorOnline(false);
    farm.addExpense({
      date: "2026-12-14",
      category: "इतर",
      title: "दिवा",
      amount: 120,
      paid: 120,
      payMode: "cash",
      supplier: "",
      note: "",
    });
    farm.addDaily({
      date: "2026-12-14",
      batchId: "",
      eggs: 25,
      brokenEggs: 0,
      feedUsedKg: 2,
      mortality: 0,
      note: "",
    });
    expect(readOfflineQueue()).toHaveLength(2);

    const expId = farm.snapshot().expenses?.[0]?.id;
    expect(expId).toBeDefined();
    if (expId) farm.deleteExpense(expId);

    expect(readOfflineQueue()).toHaveLength(1);
    expect(readOfflineQueue()[0]?.kind).toBe("daily");

    const cleared = clearOfflineQueue();
    expect(cleared).toBe(1);
    expect(readOfflineQueue()).toHaveLength(0);
    expect(window.localStorage.getItem(OFFLINE_QUEUE_KEY)).toBeNull();
  });

  it("never queues sample demo records while demo mode is active", () => {
    setNavigatorOnline(false);
    setDemoMode(true);
    farm.addDaily({
      date: "2026-12-14",
      batchId: "",
      eggs: 10,
      brokenEggs: 0,
      feedUsedKg: 1,
      mortality: 0,
      note: "Demo",
    });
    expect(readOfflineQueue()).toHaveLength(0);
  });
});
