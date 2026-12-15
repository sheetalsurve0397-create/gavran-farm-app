import { ChevronRight, FileDown, MessageCircle, Pencil, Phone, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForms } from "@/components/farm/forms-context";
import { RowActions } from "@/components/farm/row-actions";
import { EmptyNote, Panel, SectionHeader } from "@/components/farm/ui-bits";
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
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  customerBalance,
  customerCreditSummary,
  customerTransactions,
  customerWhatsappReminderUrl,
} from "@/lib/farm/calc";
import { formatDate } from "@/lib/farm/dates";
import { fmtNum, fmtRupee } from "@/lib/farm/format";
import { customerBillPdf } from "@/lib/farm/pdf";
import { farm, useFarm } from "@/lib/farm/store";
import { cn } from "@/lib/utils";

export function CustomerLedgerSection() {
  const d = useFarm();
  const { open, kind, proOpen } = useForms();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [confirmDeleteCustomerOpen, setConfirmDeleteCustomerOpen] = useState(false);

  const customers = [...d.customers].sort(
    (a, b) => customerBalance(d, b.id) - customerBalance(d, a.id),
  );

  const selectedCustomer = selectedCustomerId
    ? d.customers.find((c) => c.id === selectedCustomerId)
    : undefined;
  const selectedBalance = selectedCustomer ? customerBalance(d, selectedCustomer.id) : 0;
  const selectedSummary = selectedCustomer ? customerCreditSummary(d, selectedCustomer.id) : null;
  const selectedTransactions = selectedCustomer ? customerTransactions(d, selectedCustomer.id) : [];

  return (
    <>
      <Panel>
        <SectionHeader title="ग्राहक खाती" sub="व्यवहारांचा इतिहास पाहण्यासाठी ग्राहकावर क्लिक करा" />
        {customers.length === 0 ? (
          <EmptyNote>अजून ग्राहक नाहीत. "ग्राहक" बटणाने पहिला ग्राहक जोडा.</EmptyNote>
        ) : (
          <ul className="divide-y">
            {customers.map((c) => {
              const bal = customerBalance(d, c.id);
              const summary = customerCreditSummary(d, c.id);
              const waUrl =
                bal > 0
                  ? customerWhatsappReminderUrl({
                      customerName: c.name,
                      phone: c.phone,
                      pendingAmount: bal,
                      ...(d.settings.farmName ? { farmName: d.settings.farmName } : {}),
                      ...(d.settings.upiId ? { upiId: d.settings.upiId } : {}),
                    })
                  : "";

              return (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 sm:gap-3"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCustomerId(c.id)}
                    className="grid min-w-0 flex-1 basis-[220px] grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 rounded-2xl px-1.5 py-1.5 text-left transition-colors hover:bg-muted/60 @xs:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:gap-3"
                  >
                    <span className="hidden size-10 place-items-center rounded-full bg-tint-lilac font-display font-bold text-tint-lilac-ink @xs:grid">
                      {c.name.slice(0, 1)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-foreground">{c.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {[c.village, c.phone].filter(Boolean).join(" · ") || "ग्राहक"} · एकूण विक्री:{" "}
                        {fmtRupee(summary.totalSales)} · जमा: {fmtRupee(summary.paidTotal)}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-[10px] font-semibold text-muted-foreground">
                        एकूण उधारी
                      </span>
                      <span
                        className={cn(
                          "font-display font-bold tabular-nums",
                          bal > 0 ? "text-destructive" : "text-success",
                        )}
                      >
                        {fmtRupee(bal)}
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                  </button>

                  {bal > 0 ? (
                    <Button
                      size="sm"
                      asChild
                      className="shrink-0 bg-whatsapp font-bold text-white hover:brightness-95"
                    >
                      <a href={waUrl} target="_blank" rel="noopener noreferrer">
                        <MessageCircle className="size-4" />
                        WhatsApp आठवण
                      </a>
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Dialog
        open={Boolean(selectedCustomer) && kind === null && !proOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) setSelectedCustomerId(null);
        }}
      >
        <DialogContent className="max-w-[95vw] sm:max-w-xl">
          {selectedCustomer && selectedSummary ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-lg font-bold tracking-normal text-primary">
                  {selectedCustomer.name}
                </DialogTitle>
                <DialogDescription>
                  {[selectedCustomer.village, selectedCustomer.phone].filter(Boolean).join(" · ") ||
                    "ग्राहक व्यवहार इतिहास व उधारी खातेवही"}
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-1 gap-2 rounded-2xl bg-muted p-3 text-center text-xs @2xs:grid-cols-3">
                <div className="min-w-0">
                  <div className="text-muted-foreground">एकूण विक्री</div>
                  <div className="mt-0.5 font-display text-sm font-bold tabular-nums text-foreground">
                    {fmtRupee(selectedSummary.totalSales)}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-muted-foreground">जमा / वसुली</div>
                  <div className="mt-0.5 font-display text-sm font-bold tabular-nums text-success">
                    {fmtRupee(selectedSummary.paidTotal)}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-muted-foreground">एकूण उधारी बाकी</div>
                  <div
                    className={cn(
                      "mt-0.5 font-display text-sm font-bold tabular-nums",
                      selectedBalance > 0 ? "text-destructive" : "text-success",
                    )}
                  >
                    {fmtRupee(selectedBalance)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => open("payment", { customerId: selectedCustomer.id })}
                >
                  उधारी वसुली
                </Button>
                {selectedBalance > 0 ? (
                  <Button
                    size="sm"
                    asChild
                    className="bg-whatsapp font-bold text-white hover:brightness-95"
                  >
                    <a
                      href={customerWhatsappReminderUrl({
                        customerName: selectedCustomer.name,
                        phone: selectedCustomer.phone,
                        pendingAmount: selectedBalance,
                        ...(d.settings.farmName ? { farmName: d.settings.farmName } : {}),
                        ...(d.settings.upiId ? { upiId: d.settings.upiId } : {}),
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="size-4" />
                      WhatsApp आठवण
                    </a>
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() => void customerBillPdf(d, selectedCustomer.id)}
                >
                  <FileDown />
                  PDF डाउनलोड करा
                </Button>
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() => open("sale", { customerId: selectedCustomer.id })}
                >
                  विक्री नोंद
                </Button>
                {selectedCustomer.phone ? (
                  <Button size="sm" variant="soft" asChild>
                    <a href={`tel:${selectedCustomer.phone}`}>
                      <Phone />
                      फोन
                    </a>
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() => open("customer", { editId: selectedCustomer.id })}
                >
                  <Pencil />
                  संपादित करा
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => setConfirmDeleteCustomerOpen(true)}
                >
                  <Trash2 />
                  हटवा
                </Button>
              </div>

              <div className="grid gap-2">
                <div className="flex items-center justify-between border-b pb-1.5">
                  <h3 className="font-display text-sm font-bold text-foreground">व्यवहार इतिहास</h3>
                  <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                    {fmtNum(selectedTransactions.length)} नोंदी
                  </span>
                </div>

                {selectedTransactions.length === 0 ? (
                  <EmptyNote>या ग्राहकाचा अजून कोणताही व्यवहार नाही.</EmptyNote>
                ) : (
                  <ul className="max-h-[42dvh] divide-y overflow-y-auto pr-1">
                    {selectedTransactions.map((tx) => (
                      <li
                        key={tx.key}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                "inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold",
                                tx.kind === "payment"
                                  ? "bg-tint-green text-tint-green-ink"
                                  : "bg-tint-amber text-tint-amber-ink",
                              )}
                            >
                              {tx.kind === "payment" ? "जमा" : "विक्री"}
                            </span>
                            <span className="truncate text-sm font-semibold text-foreground">
                              {tx.title}
                            </span>
                          </div>
                          <div className="mt-0.5 truncate text-xs text-muted-foreground">
                            {formatDate(tx.date)} · {tx.payModeLabel}
                            {tx.kind === "sale"
                              ? ` · एकूण ${fmtRupee(tx.total)} · दिले ${fmtRupee(tx.paid)}`
                              : ""}
                            {tx.note ? ` · ${tx.note}` : ""}
                          </div>
                        </div>

                        <div className="text-right">
                          {tx.balanceDelta > 0 ? (
                            <span className="font-display text-sm font-bold tabular-nums text-destructive">
                              +{fmtRupee(tx.balanceDelta)}
                            </span>
                          ) : tx.balanceDelta < 0 ? (
                            <span className="font-display text-sm font-bold tabular-nums text-success">
                              −{fmtRupee(Math.abs(tx.balanceDelta))}
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-success">पूर्ण जमा</span>
                          )}
                        </div>

                        <div className="col-span-2 flex justify-end">
                          <RowActions
                            onEdit={() =>
                              open(tx.kind === "sale" ? "sale" : "payment", { editId: tx.id })
                            }
                            onDelete={() =>
                              tx.kind === "sale"
                                ? farm.deleteSale(tx.id)
                                : farm.deletePayment(tx.id)
                            }
                            confirmText="हा व्यवहार काढायचा?"
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDeleteCustomerOpen} onOpenChange={setConfirmDeleteCustomerOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-lg font-extrabold tracking-normal text-destructive">
              ग्राहक खाते हटवायचे?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm font-medium text-foreground">
              {selectedCustomer
                ? `${selectedCustomer.name} आणि त्यांचे सर्व व्यवहार काढायचे?`
                : "हा ग्राहक आणि त्यांचे सर्व व्यवहार काढायचे?"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>रद्द करा</AlertDialogCancel>
            <AlertDialogAction
              className={cn(buttonVariants({ variant: "destructive" }))}
              onClick={() => {
                if (selectedCustomer) {
                  farm.deleteCustomer(selectedCustomer.id);
                  setSelectedCustomerId(null);
                }
                setConfirmDeleteCustomerOpen(false);
              }}
            >
              हो, हटवा
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
