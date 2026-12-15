import { Link } from "@tanstack/react-router";
import {
  CloudUpload,
  Download,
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
import { useOnlineStatus, usePWAInstall } from "@/hooks/use-pwa";
import { useSyncState } from "@/lib/farm/cloud-sync";
import { fmtNum } from "@/lib/farm/format";
import { useOfflineQueue } from "@/lib/farm/offline-queue";

const INSTALL_DISMISS_KEY = "gavranfarm:install-banner-dismissed";

function IOSInstallGuideDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="tracking-normal">iPhone / iPad वर इन्स्टॉल करा</DialogTitle>
          <DialogDescription>
            Safari मधून GavRan Farm थेट होम स्क्रीनवर जोडण्यासाठी खालील पायऱ्या वापरा.
          </DialogDescription>
        </DialogHeader>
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
        <Button type="button" variant="soft" onClick={() => onOpenChange(false)}>
          बंद करा
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export function PWAInstallBanner() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      setDismissed(window.localStorage.getItem(INSTALL_DISMISS_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  if (!mounted || isInstalled || dismissed || (!isInstallable && !isIOS)) {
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
    <>
      <div
        role="region"
        aria-label="GavRan Farm अ‍ॅप इन्स्टॉल करा"
        className="fixed bottom-[86px] left-3 right-3 z-40 mx-auto max-w-md lg:bottom-5 lg:left-auto lg:right-24 lg:w-auto lg:min-w-[390px]"
      >
        <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-gold/45 bg-gradient-to-r from-[#0D2920]/98 via-[#133B2E]/98 to-[#174636]/98 px-3 py-2.5 text-white shadow-float backdrop-blur-md">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30">
              <Smartphone className="size-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="break-words text-xs font-extrabold leading-snug text-white sm:text-[13px]">
                GavRan Farm अ‍ॅप थेट स्क्रीनवर!
              </p>
              <p className="break-words text-[10.5px] font-semibold text-emerald-200">
                {isIOS && !isInstallable
                  ? "Safari: Share → Add to Home Screen"
                  : "ऑफलाईन वापर व एक-टॅप प्रवेश"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (isInstallable) {
                  void install();
                } else {
                  setShowIOSGuide(true);
                }
              }}
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-amber-400 via-gold to-emerald-400 px-2.5 text-[11px] font-extrabold text-[#0B241C] shadow-sm transition-transform hover:brightness-105 active:scale-[0.97] sm:px-3 sm:text-xs"
            >
              <span>📲 अ‍ॅप इन्स्टॉल करा</span>
            </button>
            <button
              type="button"
              aria-label="बंद करा"
              onClick={handleDismiss}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      </div>
      <IOSInstallGuideDialog open={showIOSGuide} onOpenChange={setShowIOSGuide} />
    </>
  );
}

export function PWAInstallButton({
  variant = "header",
}: {
  variant?: "header" | "sidebar" | "card";
}) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (variant === "card") {
    if (!isInstallable && !isIOS) {
      return null;
    }

    return (
      <>
        <Panel>
          <SectionHeader
            title="मोबाईल ॲप इन्स्टॉल करा"
            sub="होम स्क्रीनवरून एक-टॅप प्रवेश आणि ऑफलाईन वापर"
          />
          <Button
            type="button"
            size="lg"
            onClick={() => {
              if (isInstallable) {
                void install();
              } else {
                setShowIOSGuide(true);
              }
            }}
            className="w-full"
          >
            {isInstallable ? <Download /> : <Smartphone />}
            {isInstallable ? "GavRan Farm ॲप इन्स्टॉल करा" : "iPhone / iPad वर इन्स्टॉल करा"}
          </Button>
        </Panel>
        <IOSInstallGuideDialog open={showIOSGuide} onOpenChange={setShowIOSGuide} />
      </>
    );
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else {
      setShowIOSGuide(true);
    }
  };

  if (variant === "sidebar") {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          className="flex w-full items-center gap-2 rounded-xl border border-gold/45 bg-primary-deep px-2 py-1.5 text-left text-[11.5px] font-bold leading-snug text-gold transition-colors hover:bg-primary-deep/80 sm:px-2.5 sm:text-xs"
        >
          <Download className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 break-words">
            {isInstallable ? "ॲप इन्स्टॉल करा" : "होम स्क्रीनवर जोडा"}
          </span>
        </button>
        <IOSInstallGuideDialog open={showIOSGuide} onOpenChange={setShowIOSGuide} />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={isInstallable ? "ॲप इन्स्टॉल करा" : "होम स्क्रीनवर जोडा"}
        className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-gold/55 bg-primary-deep px-2 text-[11px] font-extrabold text-gold shadow-sm transition-colors hover:bg-primary-deep/80 sm:h-8 sm:px-2.5 sm:text-xs"
      >
        <Download className="size-3.5 shrink-0" />
        <span className="hidden sm:inline">{isInstallable ? "ॲप इन्स्टॉल" : "इन्स्टॉल"}</span>
      </button>
      <IOSInstallGuideDialog open={showIOSGuide} onOpenChange={setShowIOSGuide} />
    </>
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
