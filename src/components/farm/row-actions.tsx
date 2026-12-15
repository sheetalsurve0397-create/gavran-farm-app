import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** High-contrast Edit ("बदला") + Delete ("हटवा") actions with confirmation popup */
export function RowActions({
  onEdit,
  onDelete,
  confirmTitle = "नोंद हटवायची?",
  confirmText = "ही नोंद कायमची हटवायची का? हटवलेली नोंद परत आणता येणार नाही.",
}: {
  onEdit?: () => void;
  onDelete?: () => void;
  confirmTitle?: string;
  confirmText?: string;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <div className="flex shrink-0 items-center gap-1.5">
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            aria-label="बदला"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-card-line bg-secondary px-2.5 text-xs font-bold text-secondary-foreground transition-colors hover:border-primary/40 hover:bg-accent"
          >
            <Pencil className="size-3.5 shrink-0" aria-hidden="true" />
            <span>बदला</span>
          </button>
        ) : null}
        {onDelete ? (
          <button
            type="button"
            aria-label="हटवा"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-destructive/35 bg-tint-rose px-2.5 text-xs font-bold text-tint-rose-ink transition-colors hover:bg-destructive hover:text-destructive-foreground"
          >
            <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
            <span>हटवा</span>
          </button>
        ) : null}
      </div>

      {onDelete ? (
        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="font-display text-lg font-extrabold tracking-normal text-destructive">
                {confirmTitle}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-sm font-medium leading-relaxed text-foreground">
                {confirmText}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>रद्द करा</AlertDialogCancel>
              <AlertDialogAction
                className={cn(buttonVariants({ variant: "destructive" }))}
                onClick={() => {
                  setConfirmOpen(false);
                  onDelete();
                }}
              >
                हो, हटवा
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </>
  );
}
