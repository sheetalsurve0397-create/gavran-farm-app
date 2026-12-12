import { beforeEach, describe, expect, it } from "vitest";
import { farm } from "./store";
import { emptyFarmData, type FarmData } from "./types";

describe("batch lifecycle preserves records", () => {
  beforeEach(() => {
    const d = emptyFarmData();
    d.batches = [
      {
        id: "b",
        name: "My batch",
        breed: "गावरान",
        kind: "meat",
        startDate: "2026-12-01",
        ageAtStartDays: 1,
        birdCount: 100,
        note: "Keep me",
        weights: [{ date: "2026-12-01", g: 450 }],
      },
    ];
    d.daily = [
      {
        id: "d",
        date: "2026-12-02",
        batchId: "b",
        eggs: 20,
        brokenEggs: 2,
        feedUsedKg: 0.75,
        mortality: 1,
        note: "Daily",
      },
    ];
    d.vaccines = [
      { id: "v", batchId: "b", name: "Checkup", dueDate: "2026-12-03", doneDate: "", note: "Keep" },
    ];
    d.sales = [
      {
        id: "s",
        date: "2026-12-02",
        batchId: "b",
        customerId: "",
        item: "birds",
        qty: 2,
        rate: 400,
        total: 800,
        paid: 800,
        note: "Sale",
      },
    ];
    farm.importJson(JSON.stringify(d));
  });

  it("completing changes only status, never deletes records", () => {
    const before = JSON.parse(farm.exportJson()) as FarmData;
    farm.updateBatch("b", { status: "completed" });
    const after = JSON.parse(farm.exportJson()) as FarmData;
    expect(after).toEqual({
      ...before,
      batches: before.batches.map((b) => ({ ...b, status: "completed" })),
    });
    expect(JSON.parse(window.localStorage.getItem("gavranfarm:data:v1") ?? "null")).toEqual(after);
  });

  it("reopening restores active status and keeps every historical entry", () => {
    const before = JSON.parse(farm.exportJson()) as FarmData;
    farm.updateBatch("b", { status: "completed" });
    farm.updateBatch("b", { status: "active" });
    expect(JSON.parse(farm.exportJson())).toEqual({
      ...before,
      batches: before.batches.map((b) => ({ ...b, status: "active" })),
    });
  });

  it("auto-generates vaccination schedule into pendingTasks when adding a batch", async () => {
    const { pendingTasks } = await import("./calc");
    farm.addBatch(
      {
        name: "सातपुडा शेड",
        breed: "सातपुडा",
        kind: "meat",
        startDate: "2026-12-10",
        ageAtStartDays: 1,
        birdCount: 150,
        note: "",
      },
      true,
    );
    const data = farm.snapshot();
    const tasks = pendingTasks(data, "2026-12-10", 7);
    expect(tasks.some((t) => t.kind === "vaccine" && t.dueDate === "2026-12-10")).toBe(true);
    expect(tasks.some((t) => t.kind === "vaccine" && t.dueDate === "2026-12-16")).toBe(true);
  });

  it("adds and switches between multiple farms independently", () => {
    const secondId = farm.addFarm("शेड 2", "सातारा");
    expect(farm.snapshot().settings.farmName).toBe("शेड 2");
    expect(farm.snapshot().batches).toHaveLength(0);
    farm.switchFarm("default");
    expect(farm.snapshot().batches).toHaveLength(1);
    farm.switchFarm(secondId);
    expect(farm.snapshot().settings.farmName).toBe("शेड 2");
  });

  it("caches farms metadata snapshots so useSyncExternalStore never loops", async () => {
    const { readFarmsMeta, getFarmsServerSnapshot } = await import("./store");
    expect(readFarmsMeta()).toBe(readFarmsMeta());
    expect(getFarmsServerSnapshot()).toBe(getFarmsServerSnapshot());
  });

  it("deducts eggs on hatch set and increases live chicks only on completeHatch", async () => {
    const { eggStock, hatchTotals, totalBirds } = await import("./calc");
    const beforeBirds = totalBirds(farm.snapshot());
    const beforeEggs = eggStock(farm.snapshot());

    farm.addHatch({
      setDate: "2026-12-02",
      eggsSet: 10,
      hatched: 5, // ignored while incubating
      status: "incubating",
      note: "Incubator 1",
    });

    const afterSet = farm.snapshot();
    expect(eggStock(afterSet)).toBe(beforeEggs - 10);
    expect(hatchTotals(afterSet)).toEqual({ eggsSet: 10, hatched: 0 });
    expect(totalBirds(afterSet)).toBe(beforeBirds);

    const hatchId = afterSet.hatches[0]?.id;
    if (!hatchId) throw new Error("Missing hatch");
    farm.completeHatch(hatchId, 8, "2026-12-23");

    const afterComplete = farm.snapshot();
    expect(hatchTotals(afterComplete)).toEqual({ eggsSet: 10, hatched: 8 });
    expect(totalBirds(afterComplete)).toBe(beforeBirds + 8);

    // Updating hatched count adjusts chick stock without double counting
    farm.updateHatch(hatchId, { hatched: 7 });
    expect(totalBirds(farm.snapshot())).toBe(beforeBirds + 7);

    // Deleting completed hatch reverts added chicks
    farm.deleteHatch(hatchId);
    expect(totalBirds(farm.snapshot())).toBe(beforeBirds);
    expect(eggStock(farm.snapshot())).toBe(beforeEggs);
  });

  it("logs edit and delete actions to editHistory without altering FarmData exportJson", async () => {
    const { readEditHistory } = await import("./store");
    const countBefore = readEditHistory().length;
    farm.updateDaily("d", { eggs: 25 });
    farm.deleteSale("s");

    const history = readEditHistory();
    expect(history.length).toBeGreaterThanOrEqual(countBefore + 2);
    expect(history[0]?.action).toBe("हटवले");
    expect(history[0]?.recordType).toBe("विक्री");
    expect(history[1]?.action).toBe("दुरुस्ती");
    expect(history[1]?.recordType).toBe("रोजची नोंद");

    const exported = JSON.parse(farm.exportJson()) as Record<string, unknown>;
    expect("editHistory" in exported).toBe(false);
  });

  it("deleteBatch removes the batch, updates live bird stock, and removes linked purchase expense", async () => {
    const { accountingSummary, totalBirds } = await import("./calc");
    farm.addBatch(
      {
        name: "बॅच 2",
        breed: "सोनाली (Sonali)",
        kind: "meat",
        startDate: "2026-12-05",
        ageAtStartDays: 1,
        birdCount: 50,
        purchaseCost: 1500,
        note: "",
      },
      true,
    );
    const addedBatch = farm.snapshot().batches.find((b) => b.name === "बॅच 2");
    expect(addedBatch).toBeDefined();
    if (!addedBatch) return;

    farm.addExpense({
      date: "2026-12-06",
      category: "पिल्ले / पक्षी खरेदी",
      title: "सोनाली (Sonali) · 25 पक्षी",
      amount: 1000,
      paid: 1000,
      payMode: "cash",
      supplier: "",
      note: "रोख",
      batchId: addedBatch.id,
    });
    farm.updateBatch(addedBatch.id, { birdCount: 75 });

    const beforeBirds = totalBirds(farm.snapshot());
    const beforeExpenses = accountingSummary(farm.snapshot()).expenses;
    expect(beforeBirds).toBe(97 + 75);

    farm.deleteBatch(addedBatch.id);

    const after = farm.snapshot();
    expect(after.batches.some((b) => b.id === addedBatch.id)).toBe(false);
    expect(after.vaccines.some((v) => v.batchId === addedBatch.id)).toBe(false);
    expect((after.expenses ?? []).some((e) => e.batchId === addedBatch.id)).toBe(false);
    expect(totalBirds(after)).toBe(beforeBirds - 75);
    expect(accountingSummary(after).expenses).toBe(beforeExpenses - 2500);
  });
});
