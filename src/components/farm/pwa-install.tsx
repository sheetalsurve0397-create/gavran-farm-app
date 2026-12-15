import { Link } from "@tanstack/react-router";
import {
  CloudUpload,
  Download,
  MoreVertical,
  PlusSquare,
  RefreshCw,
  Share,
  Smartphone,
  WifiOff,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  openInstallGuide,
  setInstallGuideOpen,
  useInstallGuideOpen,
  useOnlineStatus,
  usePWAInstall,
} from "@/hooks/use-pwa";
import { useSyncState } from "@/lib/farm/cloud-sync";
import { fmtNum } from "@/lib/farm/format";
import { useOfflineQueue } from "@/lib/farm/offline-queue";

const INSTALL_DISMISS_KEY = "gavranfarm:install-banner-dismissed";

export function PWAInstallGuideModal() {
  const open = useInstallGuideOpen();
  const { isIOS } = usePWAInstall();

  return (
    <Dialog open={open} onOpenChange={setInstallGuideOpen}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="tracking-normal">
            {isIOS ? "📲 iPhone / iPad वर इन्स्टॉल करा" : "📲 अ‍ॅप इन्स्टॉल करा"}
          </DialogTitle>
          <DialogDescription>
            {isIOS
              ? "Safari मधून GavRan Farm थेट होम स्क्रीनवर जोडण्यासाठी खालील २ पायऱ्या वापरा."
              : "Chrome मध्ये वरच्या उजव्या कोपऱ्यातील ⋮ वर क्लिक करा → 'Add to Home screen' किंवा 'Install app' निवडा."}
          </DialogDescription>
        </DialogHeader>
        {isIOS ? (
          <ol className="grid gap-3 text-sm text-foreground">
            <li className="flex items-start gap-2.5 rounded-xl border bg-background p-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-pine text-xs font-bold text-pine-foreground">
                1
              </span>
              <span className="leading-snug">
                Safari च्या टूलबारमधील <Share className="mx-0.5 inline size-4 text-primary" />{" "}
                <strong>Share</strong> बटणावर टॅप करा.
              </span>
            </li>
            <li className="flex items-start gap-2.5 rounded-xl border bg-background p-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-pine text-xs font-bold text-pine-foreground">
                2
              </span>
              <span className="leading-snug">
                खाली स्क्रोल करून <PlusSquare className="mx-0.5 inline size-4 text-primary" />{" "}
                <strong>Add to Home Screen</strong> निवडा आणि <strong>Add</strong> वर टॅप करा.
              </span>
            </li>
          </ol>
        ) : (
          <ol className="grid gap-3 text-sm text-foreground">
            <li className="flex items-start gap-2.5 rounded-xl border bg-background p-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-pine text-xs font-bold text-pine-foreground">
                1
              </span>
              <span className="leading-snug">
                Chrome मध्ये वरच्या उजव्या कोपऱ्यातील{" "}
                <MoreVertical className="mx-0.5 inline size-4 text-primary" aria-hidden="true" />{" "}
                <strong>⋮</strong> वर क्लिक करा.
              </span>
            </li>
            <li className="flex items-start gap-2.5 rounded-xl border bg-background p-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-pine text-xs font-bold text-pine-foreground">
                2
              </span>
              <span className="leading-snug">
                <strong>&apos;Add to Home screen&apos;</strong> किंवा{" "}
                <strong>&apos;Install app&apos;</strong> निवडा.
              </span>
            </li>
          </ol>
        )}
        <Button type="button" variant="soft" onClick={() => setInstallGuideOpen(false)}>
          समजले / बंद करा
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export function PWAInstallBanner() {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setMounted(true);
    try {
      setDismissed(window.localStorage.getItem(INSTALL_DISMISS_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  if (!mounted || isInstalled || dismissed || !isInstallable) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(INSTALL_DISMISS_KEY, "1");
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div
      role="region"
      aria-label="GavRan Farm अ‍ॅप फोनवर इन्स्टॉल करा"
      className="border-b border-gold/45 bg-gradient-to-r from-[#0D2920] via-[#133B2E] to-[#174636] px-3 py-2 text-white lg:hidden"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30">
            <Smartphone className="size-4" aria-hidden="true" />
          </span>
          <p className="min-w-0 break-words text-xs font-extrabold leading-snug text-white">
            GavRan Farm अ‍ॅप फोनवर इन्स्टॉल करा
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => void install()}
            className="inline-flex min-h-[32px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-gold px-3 text-xs font-extrabold text-gold-foreground shadow-xs transition-transform hover:brightness-95 active:scale-[0.97]"
          >
            इन्स्टॉल
          </button>
          <button
            type="button"
            aria-label="बंद करा"
            onClick={handleDismiss}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function PWAInstallMenuItem({ onNavigate }: { onNavigate?: () => void }) {
  const { isInstallable, isInstalled, install } = usePWAInstall();

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    onNavigate?.();
    if (isInstallable) {
      await install();
      return;
    }
    openInstallGuide();
  };

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      className="flex min-h-[42px] w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-[11.5px] font-bold leading-snug text-gold transition-colors hover:bg-primary-deep hover:text-gold sm:gap-2.5 sm:px-2.5 sm:text-[12.5px] lg:min-h-0"
    >
      <Smartphone className="size-4 shrink-0 text-gold" strokeWidth={2} />
      <span className="min-w-0 flex-1 break-words">📲 अ‍ॅप इन्स्टॉल करा</span>
    </button>
  );
}

export function PWAInstallButton({
  variant = "header",
}: {
  variant?: "header" | "sidebar" | "card";
}) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    openInstallGuide();
  };

  if (variant === "card") {
    return (
      <Panel>
        <SectionHeader title="मोबाईल ॲप इन्स्टॉल करा" sub="होम स्क्रीनवरून एक-टॅप प्रवेश आणि ऑफलाईन वापर" />
        <Button type="button" size="lg" onClick={() => void handleClick()} className="w-full">
          {isInstallable ? <Download /> : <Smartphone />}
          {isInstallable
            ? "GavRan Farm ॲप इन्स्टॉल करा"
            : isIOS
              ? "iPhone / iPad वर इन्स्टॉल करा"
              : "📲 अ‍ॅप इन्स्टॉल करा"}
        </Button>
      </Panel>
    );
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  if (variant === "sidebar") {
    return (
      <button
        type="button"
        onClick={() => void handleClick()}
        className="flex w-full items-center gap-2 rounded-xl border border-gold/45 bg-primary-deep px-2 py-1.5 text-left text-[11.5px] font-bold leading-snug text-gold transition-colors hover:bg-primary-deep/80 sm:px-2.5 sm:text-xs"
      >
        <Download className="size-4 shrink-0" />
        <span className="min-w-0 flex-1 break-words">📲 अ‍ॅप इन्स्टॉल करा</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      aria-label={isInstallable ? "ॲप इन्स्टॉल करा" : "होम स्क्रीनवर जोडा"}
      className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-gold/55 bg-primary-deep px-2 text-[11px] font-extrabold text-gold shadow-sm transition-colors hover:bg-primary-deep/80 sm:h-8 sm:px-2.5 sm:text-xs"
    >
      <Download className="size-3.5 shrink-0" />
      <span className="hidden sm:inline">{isInstallable ? "ॲप इन्स्टॉल" : "इन्स्टॉल"}</span>
    </button>
  );
}

export function OfflineQueuedBadge({ recordId }: { recordId: string }) {
  const queue = useOfflineQueue();
  const queued = queue.some((item) => item.recordId === recordId);
  if (!queued) return null;

  return (
    <span className="mt-1 inline-flex max-w-full items-center gap-1 rounded-md border border-gold-deep/50 bg-tint-amber px-2 py-0.5 text-[11px] font-bold leading-tight text-tint-amber-ink">
      <WifiOff className="size-3 shrink-0" aria-hidden="true" />
      <span className="break-words">ऑफलाईन सेव्ह केले (इंटरनेट आल्यावर सिंक होईल)</span>
    </span>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const queue = useOfflineQueue();
  const sync = useSyncState();

  if (isOnline && queue.length === 0) {
    return null;
  }

  if (!isOnline) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-20 left-3 right-3 z-50 flex max-w-md items-center gap-2 rounded-xl border-2 border-gold-deep bg-tint-amber px-3 py-2 text-xs font-extrabold text-tint-amber-ink shadow-float sm:right-auto lg:bottom-4 lg:left-4"
      >
        <span className="size-2 shrink-0 animate-pulse rounded-full bg-gold-deep" />
        <WifiOff className="size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 break-words leading-snug">
          {queue.length > 0
            ? `ऑफलाईन सेव्ह केले (इंटरनेट आल्यावर सिंक होईल) · ${fmtNum(queue.length)} नोंदी`
            : "ऑफलाईन मोड — नोंदी फोनमध्ये सुरक्षित सेव्ह होतात."}
        </span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-3 right-3 z-50 flex max-w-md flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-primary/35 bg-tint-green px-3 py-2 text-xs font-extrabold text-tint-green-ink shadow-float sm:right-auto lg:bottom-4 lg:left-4"
    >
      <div className="flex min-w-0 items-center gap-2">
        {sync.status === "syncing" ? (
          <RefreshCw className="size-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : (
          <CloudUpload className="size-4 shrink-0" aria-hidden="true" />
        )}
        <span className="min-w-0 break-words leading-snug">
          {sync.status === "syncing"
            ? `${fmtNum(queue.length)} ऑफलाईन नोंदी सिंक होत आहेत...`
            : sync.status === "signed-out"
              ? `ऑफलाईन सेव्ह केले (${fmtNum(queue.length)} नोंदी) · सिंकसाठी लॉगिन करा`
              : `${fmtNum(queue.length)} नोंदी सिंकसाठी प्रतीक्षेत`}
        </span>
      </div>
      {sync.status === "signed-out" ? (
        <Link
          to="/auth"
          className="shrink-0 rounded-lg bg-primary px-2.5 py-1 text-[11px] font-extrabold text-primary-foreground hover:bg-primary-deep"
        >
          सिंक / लॉगिन
        </Link>
      ) : null}
    </div>
  );
}
