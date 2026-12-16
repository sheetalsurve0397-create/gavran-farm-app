import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type PWAWindow = Window & {
  deferredPrompt?: BeforeInstallPromptEvent | null;
  __gavranAppInstalled?: boolean;
};

type PWAState = {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
};

const SERVER_SNAPSHOT: PWAState = {
  isInstallable: false,
  isInstalled: false,
  isIOS: false,
};

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let state: PWAState = SERVER_SNAPSHOT;
let initialized = false;
const listeners = new Set<() => void>();

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as PWAWindow;
  return (
    Boolean(win.__gavranAppInstalled) ||
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true ||
    (typeof document !== "undefined" && document.referrer.startsWith("android-app://"))
  );
}

function detectIOS(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const isClassicIOS = /iphone|ipad|ipod/.test(ua);
  const isIPadOS = window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1;
  return isClassicIOS || isIPadOS;
}

function emit(next: Partial<PWAState>) {
  const updated: PWAState = { ...state, ...next };
  if (
    updated.isInstallable === state.isInstallable &&
    updated.isInstalled === state.isInstalled &&
    updated.isIOS === state.isIOS
  ) {
    return;
  }
  state = updated;
  listeners.forEach((cb) => cb());
}

function ensureInitialized() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  const win = window as PWAWindow;
  if (!deferredPrompt && win.deferredPrompt) {
    deferredPrompt = win.deferredPrompt;
  }

  state = {
    isInstallable: Boolean(deferredPrompt),
    isInstalled: detectStandalone(),
    isIOS: detectIOS(),
  };

  const syncDisplayMode = () => {
    const standalone = detectStandalone();
    if (standalone) {
      deferredPrompt = null;
      win.deferredPrompt = null;
      emit({ isInstalled: true, isInstallable: false });
    } else {
      emit({ isInstalled: false, isInstallable: Boolean(deferredPrompt) });
    }
  };

  for (const query of [
    "(display-mode: standalone)",
    "(display-mode: fullscreen)",
    "(display-mode: minimal-ui)",
    "(display-mode: window-controls-overlay)",
  ]) {
    window.matchMedia(query).addEventListener("change", syncDisplayMode);
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    win.deferredPrompt = deferredPrompt;
    emit({ isInstallable: true });
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    win.deferredPrompt = null;
    win.__gavranAppInstalled = true;
    emit({ isInstalled: true, isInstallable: false });
  });
}

if (typeof window !== "undefined") {
  ensureInitialized();
}

function subscribe(cb: () => void): () => void {
  ensureInitialized();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot(): PWAState {
  ensureInitialized();
  return state;
}

function getServerSnapshot(): PWAState {
  return SERVER_SNAPSHOT;
}

export function usePWAInstall() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (detectStandalone() && !state.isInstalled) {
      deferredPrompt = null;
      (window as PWAWindow).deferredPrompt = null;
      emit({ isInstalled: true, isInstallable: false });
    }
  }, []);

  const install = useCallback(async (): Promise<"accepted" | "dismissed" | "unavailable"> => {
    const win = typeof window !== "undefined" ? (window as PWAWindow) : null;
    const promptEvent = win?.deferredPrompt ?? deferredPrompt ?? null;
    if (!promptEvent) return "unavailable";

    deferredPrompt = null;
    if (win) win.deferredPrompt = null;
    emit({ isInstallable: false });

    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === "accepted") {
        if (win) win.__gavranAppInstalled = true;
        emit({ isInstalled: true, isInstallable: false });
        return "accepted";
      }
      return "dismissed";
    } catch {
      return "unavailable";
    }
  }, []);

  return {
    isInstallable: snapshot.isInstallable,
    isInstalled: snapshot.isInstalled,
    isIOS: snapshot.isIOS,
    install,
  };
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(window.navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

let guideOpen = false;
const guideListeners = new Set<() => void>();

export function openInstallGuide() {
  guideOpen = true;
  guideListeners.forEach((cb) => cb());
}

export function setInstallGuideOpen(next: boolean) {
  guideOpen = next;
  guideListeners.forEach((cb) => cb());
}

export function useInstallGuideOpen(): boolean {
  return useSyncExternalStore(
    (cb) => (guideListeners.add(cb), () => void guideListeners.delete(cb)),
    () => guideOpen,
    () => false,
  );
}
