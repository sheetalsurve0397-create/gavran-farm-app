import { Download, PlusSquare, Share, Smartphone, WifiOff } from "lucide-react";
import { useState } from "react";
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
          className="flex w-full items-center gap-2 rounded-xl border border-gold/35 bg-primary-deep px-2 py-1.5 text-left text-[11.5px] font-bold leading-snug text-gold transition-colors hover:bg-primary-deep/80 sm:px-2.5 sm:text-xs"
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
        className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-gold/45 bg-primary-deep px-2 text-[11px] font-extrabold text-gold shadow-sm transition-colors hover:bg-primary-deep/80 sm:h-8 sm:px-2.5 sm:text-xs"
      >
        <Download className="size-3.5 shrink-0" />
        <span className="hidden sm:inline">{isInstallable ? "ॲप इन्स्टॉल" : "इन्स्टॉल"}</span>
      </button>
      <IOSInstallGuideDialog open={showIOSGuide} onOpenChange={setShowIOSGuide} />
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-3 z-50 flex items-center gap-2 rounded-xl border border-gold/50 bg-tint-amber px-3 py-1.5 text-xs font-bold text-tint-amber-ink shadow-float md:bottom-4 md:left-4"
    >
      <span className="size-2 shrink-0 animate-pulse rounded-full bg-gold-deep" />
      <WifiOff className="size-3.5 shrink-0" />
      <span>ऑफलाईन मोड — सेव्ह केलेला डेटा वापरला जात आहे.</span>
    </div>
  );
}
