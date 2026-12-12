import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { getSyncState } from "@/lib/farm/cloud-sync";
import { getAdminState, getProState, resolveEffectiveAdmin } from "@/lib/farm/pro";
import { isDemoActive } from "@/lib/farm/store";

export type FormKind =
  | "daily"
  | "eggsFeed"
  | "sale"
  | "feed"
  | "expense"
  | "supplierPayment"
  | "task"
  | "batch"
  | "customer"
  | "payment"
  | "vaccine"
  | "owner"
  | "weight"
  | "loose"
  | "cash"
  | "hatch";

/** editId opens the form pre-filled to update that record instead of adding a new one */
export type FormPreset = {
  customerId?: string;
  batchId?: string;
  supplier?: string;
  editId?: string;
  hatchAction?: "complete";
};

export type ProPromptOptions = {
  locked?: boolean;
  feature?: string;
};

type Ctx = {
  kind: FormKind | null;
  preset: FormPreset;
  allEntriesOpen: boolean;
  farmTypeOpen: boolean;
  proOpen: boolean;
  proLockedFeature: string | null;
  proFromLock: boolean;
  adminPanelOpen: boolean;
  open: (kind: FormKind, preset?: FormPreset) => void;
  close: () => void;
  openAllEntries: () => void;
  closeAllEntries: () => void;
  openFarmType: () => void;
  closeFarmType: () => void;
  openPro: (opts?: ProPromptOptions) => void;
  openProLock: (feature?: string) => void;
  closePro: () => void;
  openAdminPanel: () => void;
  closeAdminPanel: () => void;
};

const FormsContext = createContext<Ctx | null>(null);

function isCurrentlyLocked() {
  const sync = getSyncState();
  const effectiveAdmin = resolveEffectiveAdmin(
    sync.email,
    sync.status !== "signed-out",
    getAdminState(),
  );
  if (effectiveAdmin.isAdmin) {
    return effectiveAdmin.previewCustomerLock;
  }
  return !isDemoActive() && !getProState().active;
}

export function FormsProvider({ children }: { children: ReactNode }) {
  const [kind, setKind] = useState<FormKind | null>(null);
  const [preset, setPreset] = useState<FormPreset>({});
  const [allEntriesOpen, setAllEntriesOpen] = useState(false);
  const [farmTypeOpen, setFarmTypeOpen] = useState(false);
  const [proOpen, setProOpen] = useState(false);
  const [proFromLock, setProFromLock] = useState(false);
  const [proLockedFeature, setProLockedFeature] = useState<string | null>(null);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);

  const openPro = useCallback((opts?: ProPromptOptions) => {
    setAllEntriesOpen(false);
    setKind(null);
    setProFromLock(Boolean(opts?.locked));
    setProLockedFeature(opts?.feature ?? null);
    setProOpen(true);
  }, []);

  const openProLock = useCallback(
    (feature?: string) => {
      openPro({ locked: true, feature });
    },
    [openPro],
  );

  const closePro = useCallback(() => {
    setProOpen(false);
    setProFromLock(false);
    setProLockedFeature(null);
  }, []);

  const open = useCallback(
    (k: FormKind, p?: FormPreset) => {
      if (isCurrentlyLocked()) {
        openProLock("नोंद भरा");
        return;
      }
      setAllEntriesOpen(false);
      setPreset(p ?? {});
      setKind(k);
    },
    [openProLock],
  );
  const close = useCallback(() => setKind(null), []);
  const openAllEntries = useCallback(() => {
    if (isCurrentlyLocked()) {
      openProLock("सर्व नोंदी");
      return;
    }
    setAllEntriesOpen(true);
  }, [openProLock]);
  const closeAllEntries = useCallback(() => setAllEntriesOpen(false), []);
  const openFarmType = useCallback(() => setFarmTypeOpen(true), []);
  const closeFarmType = useCallback(() => setFarmTypeOpen(false), []);
  const openAdminPanel = useCallback(() => {
    const sync = getSyncState();
    const effective = resolveEffectiveAdmin(
      sync.email,
      sync.status !== "signed-out",
      getAdminState(),
    );
    if (!effective.isAdmin) return;
    setAllEntriesOpen(false);
    setProOpen(false);
    setAdminPanelOpen(true);
  }, []);
  const closeAdminPanel = useCallback(() => setAdminPanelOpen(false), []);

  const value = useMemo(
    () => ({
      kind,
      preset,
      allEntriesOpen,
      farmTypeOpen,
      proOpen,
      proLockedFeature,
      proFromLock,
      adminPanelOpen,
      open,
      close,
      openAllEntries,
      closeAllEntries,
      openFarmType,
      closeFarmType,
      openPro,
      openProLock,
      closePro,
      openAdminPanel,
      closeAdminPanel,
    }),
    [
      kind,
      preset,
      allEntriesOpen,
      farmTypeOpen,
      proOpen,
      proLockedFeature,
      proFromLock,
      adminPanelOpen,
      open,
      close,
      openAllEntries,
      closeAllEntries,
      openFarmType,
      closeFarmType,
      openPro,
      openProLock,
      closePro,
      openAdminPanel,
      closeAdminPanel,
    ],
  );
  return <FormsContext.Provider value={value}>{children}</FormsContext.Provider>;
}

export function useForms() {
  const ctx = useContext(FormsContext);
  if (!ctx) throw new Error("useForms must be used inside FormsProvider");
  return ctx;
}
