import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useTranslationReady } from "@/lib/i18n";

export type Tint = "green" | "amber" | "sky" | "lilac" | "rose";

const TINT_BG: Record<Tint, string> = {
  green: "bg-tint-green",
  amber: "bg-tint-amber",
  sky: "bg-tint-sky",
  lilac: "bg-tint-lilac",
  rose: "bg-tint-rose",
};
const TINT_INK: Record<Tint, string> = {
  green: "text-tint-green-ink",
  amber: "text-tint-amber-ink",
  sky: "text-tint-sky-ink",
  lilac: "text-tint-lilac-ink",
  rose: "text-tint-rose-ink",
};

export function tintClasses(t: Tint) {
  return { bg: TINT_BG[t], ink: TINT_INK[t] };
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tint,
  sub,
  featured,
}: {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  tint: Tint;
  sub?: string;
  featured?: boolean;
}) {
  const colors = tintClasses(tint);
  return (
    <div
      className={cn(
        "relative min-w-0 max-w-full overflow-hidden rounded-2xl border p-3 shadow-card sm:p-4",
        featured ? "border-primary-deep bg-pine text-pine-foreground" : "border-card-line bg-card",
      )}
    >
      <div className="relative flex items-start justify-between gap-2">
        <span
          className={cn(
            "min-w-0 break-words text-xs font-bold sm:text-sm",
            featured ? "text-pine-foreground/95" : "text-muted-foreground",
          )}
        >
          {label}
        </span>
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-xl sm:size-9",
            featured ? "bg-gold text-gold-foreground" : `${colors.bg} ${colors.ink}`,
          )}
        >
          <Icon className="size-4 sm:size-[18px]" />
        </span>
      </div>
      <div
        className={cn(
          "relative mt-3 break-words font-display font-extrabold leading-tight tabular-nums sm:mt-4",
          featured ? "text-pine-foreground" : "text-foreground",
          typeof value === "string" && value.length > 9
            ? "text-lg @sm:text-xl"
            : "text-2xl @sm:text-[1.85rem]",
        )}
      >
        {value}
      </div>
      {sub ? (
        <div
          className={cn(
            "relative mt-1.5 break-words text-xs font-semibold",
            featured ? "text-pine-foreground/90" : "text-muted-foreground",
          )}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
}

export function SectionHeader({
  title,
  sub,
  right,
}: {
  title: string;
  sub?: string;
  right?: ReactNode;
}) {
  useTranslationReady();
  return (
    <div className="mb-3 flex w-full min-w-0 flex-wrap items-end justify-between gap-2">
      <div className="min-w-0 flex-1 basis-[140px]">
        <h2 className="break-words font-display text-base font-extrabold leading-snug text-foreground sm:text-lg">
          {title}
        </h2>
        {sub ? (
          <p className="break-words text-xs font-medium text-muted-foreground">{sub}</p>
        ) : null}
      </div>
      {right ? (
        <div className="flex max-w-full flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          {right}
        </div>
      ) : null}
    </div>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        "w-full min-w-0 max-w-full rounded-3xl border border-card-line bg-card p-3 shadow-card sm:p-4",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed bg-muted/60 p-4 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

export function PageTitle({ title, sub }: { title: string; sub: string }) {
  useTranslationReady();
  return (
    <div className="mb-4 min-w-0">
      <h1 className="break-words font-display text-2xl font-bold text-primary">{title}</h1>
      <p className="text-sm text-muted-foreground">{sub}</p>
    </div>
  );
}

export function VetDisclaimer({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "mt-2.5 rounded-xl border border-alert-line bg-alert px-3 py-2 text-xs font-semibold leading-relaxed text-alert-ink",
        className,
      )}
    >
      टीप: लसीकरण व औषधोपचाराचे वेळापत्रक स्वतः न ठरवता पशुवैद्यकीय डॉक्टरांच्या सल्ल्यानेच ठरवावे.
    </p>
  );
}
