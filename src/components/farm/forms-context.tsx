import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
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
  secretAdminOpen: boolean;
  paymentModalOpen: boolean;
  paymentModalFromReturn: boolean;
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
  openSecretAdminGenerator: () => void;
  closeAdminPanel: () => void;
  openPaymentModal: (opts?: { fromReturn?: boolean }) => void;
  closePaymentModal: () => void;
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
  const [secretAdminOpen, setSecretAdminOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentModalFromReturn, setPaymentModalFromReturn] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment_success") !== "true") return;

    params.delete("payment_success");
    const nextSearch = params.toString();
    const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
    window.history.replaceState({}, "", cleanUrl);
    try {
      window.sessionStorage.setItem("gavranfarm:splash-seen", "1");
      document.documentElement.dataset.splashSeen = "1";
    } catch {
      // ignore storage errors
    }
    setProOpen(false);
    setAllEntriesOpen(false);
    setPaymentModalFromReturn(true);
    setPaymentModalOpen(true);
  }, []);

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
  const openSecretAdminGenerator = useCallback(() => {
    setAllEntriesOpen(false);
    setProOpen(false);
    setSecretAdminOpen(true);
  }, []);
  const closeAdminPanel = useCallback(() => {
    setAdminPanelOpen(false);
    setSecretAdminOpen(false);
  }, []);
  const openPaymentModal = useCallback((opts?: { fromReturn?: boolean }) => {
    setAllEntriesOpen(false);
    setProOpen(false);
    setPaymentModalFromReturn(Boolean(opts?.fromReturn));
    setPaymentModalOpen(true);
  }, []);
  const closePaymentModal = useCallback(() => {
    setPaymentModalOpen(false);
    setPaymentModalFromReturn(false);
  }, []);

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
      secretAdminOpen,
      paymentModalOpen,
      paymentModalFromReturn,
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
      openSecretAdminGenerator,
      closeAdminPanel,
      openPaymentModal,
      closePaymentModal,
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
      secretAdminOpen,
      paymentModalOpen,
      paymentModalFromReturn,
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
      openSecretAdminGenerator,
      closeAdminPanel,
      openPaymentModal,
      closePaymentModal,
    ],
  );
  return <FormsContext.Provider value={value}>{children}</FormsContext.Provider>;
}

export function useForms() {
  const ctx = useContext(FormsContext);
  if (!ctx) throw new Error("useForms must be used inside FormsProvider");
  return ctx;
}

export function useSecretAdminTrigger() {
  const { openSecretAdminGenerator } = useForms();
  const tapCountRef = useRef(0);
  const lastTapAtRef = useRef(0);

  return useCallback(() => {
    const now = Date.now();
    if (now - lastTapAtRef.current > 3000) {
      tapCountRef.current = 0;
    }
    lastTapAtRef.current = now;
    tapCountRef.current += 1;
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      openSecretAdminGenerator();
    }
  }, [openSecretAdminGenerator]);
}
