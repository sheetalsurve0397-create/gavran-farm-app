import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { clearOfflineQueue, readOfflineQueue } from "./offline-queue";
import { clearAdminOwner, isAdminEmail } from "./pro";
import { farm, onFarmChange } from "./store";
import { emptyFarmData } from "./types";

/*
 * The browser copy stays the working copy (offline first). When a farmer is
 * signed in, it is mirrored to their private farm_data row: on sign-in the
 * account copy wins unless this device has unsent changes; after that every
 * save is pushed (debounced), and retried when the device comes back online.
 */
const DIRTY_KEY = "gavranfarm:sync-dirty";
export type SyncState = {
  status: "signed-out" | "syncing" | "saved" | "offline" | "error";
  email: string | null;
  displayName: string | null;
  avatarUrl: string | null;
};

let state: SyncState = { status: "signed-out", email: null, displayName: null, avatarUrl: null };
const subs = new Set<() => void>();
const set = (s: Partial<SyncState>) => {
  state = { ...state, ...s };
  subs.forEach((f) => f());
};
let userId: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

const isDirty = () => window.localStorage.getItem(DIRTY_KEY) === "1";
const setDirty = (v: boolean) =>
  v ? window.localStorage.setItem(DIRTY_KEY, "1") : window.localStorage.removeItem(DIRTY_KEY);
const isEmpty = () =>
  JSON.stringify({ ...farm.snapshot(), settings: null }) ===
  JSON.stringify({ ...emptyFarmData(), settings: null });

async function push() {
  if (!userId) return;
  if (!navigator.onLine) return set({ status: "offline" });
  set({ status: "syncing" });
  const { error } = await supabase.from("farm_data").upsert({
    user_id: userId,
    data: JSON.parse(JSON.stringify(farm.snapshot())),
    updated_at: new Date().toISOString(),
  });
  if (error) return set({ status: "error" });
  setDirty(false);
  const syncedCount = clearOfflineQueue();
  set({ status: "saved" });
  if (syncedCount > 0) {
    toast.success(
      syncedCount === 1
        ? "ऑफलाईन नोंद सर्व्हरवर सिंक झाली!"
        : `${syncedCount} ऑफलाईन नोंदी सर्व्हरवर सिंक झाल्या!`,
    );
  }
}

let profileFarmName: string | null = null;

export async function syncFarmNameToUserProfile(farmName: string): Promise<void> {
  if (!userId) return;
  const auth = supabase.auth as unknown as {
    updateUser?: (attrs: { data: Record<string, unknown> }) => Promise<unknown>;
  };
  if (typeof auth.updateUser !== "function") return;
  try {
    await auth.updateUser({ data: { farm_name: farmName } });
  } catch {
    // ignore profile sync errors; farm_data row still mirrors settings.farmName
  }
}

async function pull(uid: string) {
  set({ status: "syncing" });
  const { data, error } = await supabase
    .from("farm_data")
    .select("data")
    .eq("user_id", uid)
    .maybeSingle();
  if (error) return set({ status: navigator.onLine ? "error" : "offline" });
  if (data && !isDirty()) {
    farm.replaceFromCloud(data.data);
    clearOfflineQueue();
  } else if (data && isEmpty()) {
    farm.replaceFromCloud(data.data);
    clearOfflineQueue();
  } else {
    await push();
  }
  if (profileFarmName && farm.snapshot().settings.farmName === emptyFarmData().settings.farmName) {
    farm.saveFarmName(profileFarmName);
  }
  set({ status: "saved" });
}

export function startCloudSync() {
  const offChange = onFarmChange((fromCloud) => {
    if (fromCloud) return;
    setDirty(true);
    if (!userId) return;
    if (!navigator.onLine) {
      set({ status: "offline" });
      return;
    }
    clearTimeout(timer);
    timer = setTimeout(push, 1500);
  });
  const onOnline = () => {
    if (!userId) return;
    if (isDirty() || readOfflineQueue().length > 0) {
      clearTimeout(timer);
      void push();
    }
  };
  window.addEventListener("online", onOnline);
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    const next = session?.user.id ?? null;
    const nextEmail = session?.user.email ?? null;
    const rawName =
      session?.user.user_metadata?.["full_name"] ?? session?.user.user_metadata?.["name"];
    const nextDisplayName = typeof rawName === "string" && rawName.trim() ? rawName.trim() : null;
    const rawAvatar =
      session?.user.user_metadata?.["avatar_url"] ?? session?.user.user_metadata?.["picture"];
    const nextAvatarUrl =
      typeof rawAvatar === "string" && rawAvatar.trim() ? rawAvatar.trim() : null;
    const metaFarm = session?.user.user_metadata?.["farm_name"];
    profileFarmName = typeof metaFarm === "string" && metaFarm.trim() ? metaFarm.trim() : null;
    if (next && !isAdminEmail(nextEmail)) {
      clearAdminOwner();
    }
    if (
      next === userId &&
      nextEmail === state.email &&
      nextDisplayName === state.displayName &&
      nextAvatarUrl === state.avatarUrl
    ) {
      return;
    }
    userId = next;
    if (!next) {
      return set({ status: "signed-out", email: null, displayName: null, avatarUrl: null });
    }
    set({
      email: nextEmail,
      displayName: nextDisplayName,
      avatarUrl: nextAvatarUrl,
      status: state.status === "signed-out" ? "syncing" : state.status,
    });
    setTimeout(() => void pull(next), 0);
  });
  return () => {
    offChange();
    window.removeEventListener("online", onOnline);
    data.subscription.unsubscribe();
  };
}

const SERVER_SYNC_STATE: SyncState = {
  status: "signed-out",
  email: null,
  displayName: null,
  avatarUrl: null,
};

export function getSyncState(): SyncState {
  return state;
}

export function useSyncState(): SyncState {
  return useSyncExternalStore(
    (cb) => (subs.add(cb), () => void subs.delete(cb)),
    () => state,
    () => SERVER_SYNC_STATE,
  );
}
