import { useSyncExternalStore } from "react";

const PRO_STORAGE_KEY = "gavranfarm:pro:v1";
const DAY_MS = 86_400_000;

export type ProPlanId = "monthly" | "yearly";

export const ADMIN_EMAILS = [
  "sheetalsurve0397@gmail.com",
  "dattatraysurve.pune@gmail.com",
] as const;

export const ADMIN_ACCESS_CODE = "ADMIN9185";

export type ProLicense = {
  plan: ProPlanId;
  code: string;
  mobile: string;
  ebookUnlocked: boolean;
  activatedAt: string;
  expiresAt: string;
};

export type ProState = {
  active: boolean;
  plan: ProPlanId | null;
  daysRemaining: number;
  expiresAt: string | null;
  code: string | null;
  mobile: string | null;
  ebookUnlocked: boolean;
};

const INACTIVE_STATE: ProState = {
  active: false,
  plan: null,
  daysRemaining: 0,
  expiresAt: null,
  code: null,
  mobile: null,
  ebookUnlocked: false,
};

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedState: ProState = INACTIVE_STATE;

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return (ADMIN_EMAILS as readonly string[]).includes(clean);
}

export function normalizeMobile10(raw: string): string | null {
  const digits = raw.trim().replace(/[\s-]/g, "");
  return /^\d{10}$/.test(digits) ? digits : null;
}

export type GeneratedCodesResult =
  | { ok: true; mobile: string; last4: number; monthlyCode: string; yearlyCode: string }
  | { ok: false; error: string };

export function generateActivationCodes(rawMobile: string): GeneratedCodesResult {
  const mobile = normalizeMobile10(rawMobile);
  if (!mobile) {
    return { ok: false, error: "कृपया 10 अंकी मोबाईल नंबर टाका." };
  }
  const last4 = Number.parseInt(mobile.slice(-4), 10);
  const monthlyCode = `GF${last4 * 2}`;
  const yearlyCode = `PRO${last4 * 3}`;
  return { ok: true, mobile, last4, monthlyCode, yearlyCode };
}

function computeStateFromLicense(license: ProLicense | null, nowMs: number): ProState {
  if (!license || !license.expiresAt) return INACTIVE_STATE;
  const expiresMs = Date.parse(license.expiresAt);
  if (!Number.isFinite(expiresMs) || expiresMs <= nowMs) return INACTIVE_STATE;
  const daysRemaining = Math.max(1, Math.ceil((expiresMs - nowMs) / DAY_MS));
  const ebookUnlocked =
    typeof license.ebookUnlocked === "boolean" ? license.ebookUnlocked : license.plan === "yearly";
  return {
    active: true,
    plan: license.plan,
    daysRemaining,
    expiresAt: license.expiresAt,
    code: license.code,
    mobile: typeof license.mobile === "string" ? license.mobile : null,
    ebookUnlocked,
  };
}

function readRawFromStorage(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(PRO_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getProState(now: Date = new Date()): ProState {
  if (typeof window === "undefined") return INACTIVE_STATE;
  const raw = readRawFromStorage();
  if (raw === cachedRaw && cachedState) {
    if (!cachedState.active || !cachedState.expiresAt) return cachedState;
    if (Date.parse(cachedState.expiresAt) > now.getTime()) return cachedState;
  }
  cachedRaw = raw;
  if (!raw) {
    cachedState = INACTIVE_STATE;
    return cachedState;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<ProLicense>;
    if (
      (parsed.plan === "monthly" || parsed.plan === "yearly") &&
      typeof parsed.expiresAt === "string" &&
      typeof parsed.activatedAt === "string" &&
      typeof parsed.code === "string"
    ) {
      cachedState = computeStateFromLicense(
        {
          plan: parsed.plan,
          code: parsed.code,
          mobile: typeof parsed.mobile === "string" ? parsed.mobile : "",
          ebookUnlocked:
            typeof parsed.ebookUnlocked === "boolean"
              ? parsed.ebookUnlocked
              : parsed.plan === "yearly",
          activatedAt: parsed.activatedAt,
          expiresAt: parsed.expiresAt,
        },
        now.getTime(),
      );
      return cachedState;
    }
  } catch {
    // ignore corrupted storage
  }
  cachedState = INACTIVE_STATE;
  return cachedState;
}

function notify() {
  cachedRaw = undefined;
  listeners.forEach((cb) => cb());
}

export type ActivateCodeResult =
  { ok: true; state: ProState; label: string } | { ok: false; error: string };

export function activateProCode(
  rawMobile: string,
  rawCode: string,
  now: Date = new Date(),
): ActivateCodeResult {
  const generated = generateActivationCodes(rawMobile);
  const cleanCode = rawCode.trim().toUpperCase();
  if (!generated.ok) {
    return {
      ok: false,
      error: cleanCode
        ? "चुकीचा कोड! हा कोड तुमच्या मोबाईल नंबरशी जुळत नाही."
        : "कृपया पेमेंटवेळी वापरलेला 10 अंकी मोबाईल नंबर टाका.",
    };
  }
  if (!cleanCode) {
    return { ok: false, error: "चुकीचा कोड! हा कोड तुमच्या मोबाईल नंबरशी जुळत नाही." };
  }

  let plan: ProPlanId | null = null;

  if (cleanCode === generated.monthlyCode) {
    plan = "monthly";
  } else if (cleanCode === generated.yearlyCode) {
    plan = "yearly";
  } else {
    return { ok: false, error: "चुकीचा कोड! हा कोड तुमच्या मोबाईल नंबरशी जुळत नाही." };
  }

  const { state, label } = activateProWithLicenseData(plan, cleanCode, generated.mobile, now);
  return { ok: true, state, label };
}

export const RAZORPAY_PAYMENT_ID_REGEX = /^pay_[A-Za-z0-9]{14}$/;
const USED_PAYMENT_IDS_KEY = "gavranfarm:used-payment-ids:v1";

export function isValidRazorpayPaymentId(rawId: string): boolean {
  return RAZORPAY_PAYMENT_ID_REGEX.test(rawId.trim());
}

export function getUsedPaymentIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(USED_PAYMENT_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string" && isValidRazorpayPaymentId(id))
      : [];
  } catch {
    return [];
  }
}

export function isPaymentIdUsedLocally(paymentId: string): boolean {
  const clean = paymentId.trim();
  if (!clean) return false;
  if (getUsedPaymentIds().includes(clean)) return true;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(PRO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProLicense>;
        if (parsed.code === clean) return true;
      }
    } catch {
      // ignore storage errors
    }
  }
  return false;
}

export function recordUsedPaymentIdLocally(paymentId: string): void {
  const clean = paymentId.trim();
  if (typeof window === "undefined" || !isValidRazorpayPaymentId(clean)) return;
  try {
    const current = getUsedPaymentIds();
    if (!current.includes(clean)) {
      window.localStorage.setItem(USED_PAYMENT_IDS_KEY, JSON.stringify([...current, clean]));
    }
  } catch {
    // ignore storage errors
  }
}

export function activateProWithLicenseData(
  plan: ProPlanId,
  code: string,
  mobile: string,
  now: Date = new Date(),
): { state: ProState; label: string } {
  const days = plan === "yearly" ? 365 : 30;
  const ebookUnlocked = plan === "yearly";
  const label = plan === "yearly" ? "वार्षिक PRO (365 दिवस + मोफत ई-बुक)" : "मासिक PRO (30 दिवस)";

  const license: ProLicense = {
    plan,
    code,
    mobile,
    ebookUnlocked,
    activatedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + days * DAY_MS).toISOString(),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PRO_STORAGE_KEY, JSON.stringify(license));
    } catch {
      // keep in-memory cache fallback if storage fails
    }
  }
  cachedRaw = JSON.stringify(license);
  cachedState = computeStateFromLicense(license, now.getTime());
  listeners.forEach((cb) => cb());
  return { state: cachedState, label };
}

export async function activateWithRazorpayPaymentId(
  rawPaymentId: string,
  plan: ProPlanId,
  now: Date = new Date(),
): Promise<ActivateCodeResult> {
  const paymentId = rawPaymentId.trim();
  if (!isValidRazorpayPaymentId(paymentId)) {
    return {
      ok: false,
      error:
        "चुकीचा Payment ID! Razorpay Payment ID 'pay_' ने सुरू होऊन पुढे 14 अक्षरे/अंक असणे आवश्यक आहे (उदा. pay_P9x7K2mL8qR1zW).",
    };
  }

  if (isPaymentIdUsedLocally(paymentId)) {
    return {
      ok: false,
      error: "हा Payment ID आधीच वापरलेला आहे! एक Payment ID फक्त एकदाच वापरता येतो.",
    };
  }

  if (typeof fetch === "function") {
    try {
      const response = await fetch("/api/verify-payment", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ paymentId, plan }),
      });
      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        const data = (await response.json()) as {
          ok?: boolean;
          alreadyUsed?: boolean;
          error?: string;
        };
        if (response.status === 409 || data.alreadyUsed) {
          recordUsedPaymentIdLocally(paymentId);
          return {
            ok: false,
            error:
              data.error ||
              "हा Payment ID आधीच दुसऱ्या डिव्हाइसवर वापरलेला आहे! एक Payment ID फक्त एकदाच वापरता येतो.",
          };
        }
        if (!response.ok) {
          return {
            ok: false,
            error: data.error || "चुकीचा Payment ID! कृपया बरोबर Razorpay Payment ID टाका.",
          };
        }
      }
    } catch {
      // Offline-first fallback: local uniqueness check already passed
    }
  }

  recordUsedPaymentIdLocally(paymentId);
  const { state, label } = activateProWithLicenseData(plan, paymentId, "", now);
  return { ok: true, state, label };
}

export function clearProActivation() {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PRO_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }
  cachedState = INACTIVE_STATE;
  notify();
}

function subscribePro(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === PRO_STORAGE_KEY) {
      notify();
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

export function useProState(): ProState {
  return useSyncExternalStore(
    subscribePro,
    () => getProState(),
    () => INACTIVE_STATE,
  );
}

/* ── Strict Admin / Owner Mode (Email Verified + ADMIN9185 + Lock Preview) ── */

const ADMIN_STORAGE_KEY = "gavranfarm:admin:v1";

export type AdminState = {
  active: boolean;
  email: string | null;
  previewCustomerLock: boolean;
  loggedInAt: string | null;
};

const INACTIVE_ADMIN_STATE: AdminState = {
  active: false,
  email: null,
  previewCustomerLock: false,
  loggedInAt: null,
};

const adminListeners = new Set<() => void>();
let cachedAdminRaw: string | null | undefined;
let cachedAdminState: AdminState = INACTIVE_ADMIN_STATE;

function readAdminRawFromStorage(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ADMIN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getAdminState(): AdminState {
  if (typeof window === "undefined") return INACTIVE_ADMIN_STATE;
  const raw = readAdminRawFromStorage();
  if (raw === cachedAdminRaw && cachedAdminState) {
    return cachedAdminState;
  }
  cachedAdminRaw = raw;
  if (!raw) {
    cachedAdminState = INACTIVE_ADMIN_STATE;
    return cachedAdminState;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<AdminState>;
    const email = typeof parsed.email === "string" ? parsed.email.trim().toLowerCase() : null;
    if (parsed.active === true && isAdminEmail(email)) {
      cachedAdminState = {
        active: true,
        email,
        previewCustomerLock: Boolean(parsed.previewCustomerLock),
        loggedInAt: typeof parsed.loggedInAt === "string" ? parsed.loggedInAt : null,
      };
      return cachedAdminState;
    }
  } catch {
    // ignore corrupted storage
  }
  cachedAdminState = INACTIVE_ADMIN_STATE;
  return cachedAdminState;
}

function writeAdminState(next: AdminState | null) {
  if (!next || !next.active || !isAdminEmail(next.email)) {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(ADMIN_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
    }
    cachedAdminRaw = null;
    cachedAdminState = INACTIVE_ADMIN_STATE;
  } else {
    const serialized = JSON.stringify(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(ADMIN_STORAGE_KEY, serialized);
      } catch {
        // keep in-memory fallback
      }
    }
    cachedAdminRaw = serialized;
    cachedAdminState = next;
  }
  adminListeners.forEach((cb) => cb());
}

export type AdminLoginResult = { ok: true; state: AdminState } | { ok: false; error: string };

export function loginAdminOwner(
  rawEmail: string,
  rawCode: string,
  sessionEmail?: string | null,
  now: Date = new Date(),
): AdminLoginResult {
  const email = rawEmail.trim().toLowerCase();
  const code = rawCode.trim().toUpperCase();

  if (sessionEmail && !isAdminEmail(sessionEmail)) {
    return {
      ok: false,
      error: "हा ईमेल Admin प्रवेशासाठी अधिकृत नाही.",
    };
  }
  if (!isAdminEmail(email)) {
    return {
      ok: false,
      error: "हा ईमेल Admin प्रवेशासाठी अधिकृत नाही.",
    };
  }
  if (sessionEmail && sessionEmail.trim().toLowerCase() !== email) {
    return {
      ok: false,
      error: "लॉगिन केलेला ईमेल आणि Admin ईमेल जुळत नाही.",
    };
  }
  if (code !== ADMIN_ACCESS_CODE) {
    return { ok: false, error: "चुकीचा Admin कोड! कृपया बरोबर कोड टाका." };
  }

  const next: AdminState = {
    active: true,
    email,
    previewCustomerLock: false,
    loggedInAt: now.toISOString(),
  };
  writeAdminState(next);
  return { ok: true, state: next };
}

export function setAdminLockPreview(
  previewCustomerLock: boolean,
  sessionEmail?: string | null,
): AdminState {
  const current = getAdminState();
  const effectiveEmail =
    sessionEmail && isAdminEmail(sessionEmail) ? sessionEmail.trim().toLowerCase() : current.email;
  if (!current.active && !isAdminEmail(effectiveEmail)) {
    return INACTIVE_ADMIN_STATE;
  }
  if (sessionEmail && !isAdminEmail(sessionEmail)) {
    return INACTIVE_ADMIN_STATE;
  }
  const next: AdminState = {
    active: true,
    email: effectiveEmail,
    previewCustomerLock,
    loggedInAt: current.loggedInAt ?? new Date().toISOString(),
  };
  writeAdminState(next);
  return next;
}

export function toggleAdminLockPreview(sessionEmail?: string | null): AdminState {
  const current = getAdminState();
  if (sessionEmail && !isAdminEmail(sessionEmail)) return INACTIVE_ADMIN_STATE;
  if (!current.active && !isAdminEmail(sessionEmail)) return INACTIVE_ADMIN_STATE;
  return setAdminLockPreview(!current.previewCustomerLock, sessionEmail);
}

export function clearAdminOwner() {
  writeAdminState(null);
}

/** Strict effective admin status: non-admin signed-in email ALWAYS returns inactive. */
export function resolveEffectiveAdmin(
  sessionEmail: string | null | undefined,
  sessionSignedIn: boolean,
  adminState: AdminState = getAdminState(),
): { isAdmin: boolean; email: string | null; previewCustomerLock: boolean } {
  if (sessionSignedIn) {
    if (isAdminEmail(sessionEmail)) {
      const normalized = sessionEmail!.trim().toLowerCase();
      return {
        isAdmin: true,
        email: normalized,
        previewCustomerLock:
          adminState.active && adminState.email === normalized
            ? adminState.previewCustomerLock
            : false,
      };
    }
    // Any other logged-in email NEVER gets Admin access
    return { isAdmin: false, email: null, previewCustomerLock: false };
  }
  if (adminState.active && isAdminEmail(adminState.email)) {
    return {
      isAdmin: true,
      email: adminState.email,
      previewCustomerLock: adminState.previewCustomerLock,
    };
  }
  return { isAdmin: false, email: null, previewCustomerLock: false };
}

function subscribeAdmin(cb: () => void) {
  adminListeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === ADMIN_STORAGE_KEY) {
      cachedAdminRaw = undefined;
      adminListeners.forEach((fn) => fn());
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    adminListeners.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function useAdminState(): AdminState {
  return useSyncExternalStore(
    subscribeAdmin,
    () => getAdminState(),
    () => INACTIVE_ADMIN_STATE,
  );
}
