import { FileDown, FileSpreadsheet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadMonthlyCsv, downloadMonthlyExcel } from "@/lib/farm/export";
import { monthlyPdf } from "@/lib/farm/pdf";
import { useFarm } from "@/lib/farm/store";

export function ReportExportBar({ ym }: { ym: string }) {
  const d = useFarm();
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const handleExcel = async () => {
    if (!ym || exportingExcel) return;
    setExportingExcel(true);
    try {
      await downloadMonthlyExcel(d, ym);
      toast.success("Excel अहवाल (.xlsx) डाउनलोड झाला");
    } catch (err) {
      console.error(err);
      downloadMonthlyCsv(d, ym);
      toast.success("CSV अहवाल डाउनलोड झाला");
    } finally {
      setExportingExcel(false);
    }
  };

  const handlePdf = async () => {
    if (!ym || exportingPdf) return;
    setExportingPdf(true);
    try {
      await monthlyPdf(d, ym);
      toast.success("PDF अहवाल डाउनलोड झाला");
    } catch (err) {
      console.error(err);
      toast.error("PDF तयार करताना त्रुटी आली");
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="mt-3 grid gap-2">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Button
          type="button"
          variant="soft"
          size="lg"
          disabled={!ym || exportingExcel}
          onClick={() => void handleExcel()}
          className="h-auto min-h-[44px] w-full whitespace-normal py-2.5 text-center font-extrabold"
        >
          <FileSpreadsheet className="size-4 shrink-0 text-primary" />
          <span>
            {exportingExcel ? "Excel तयार होत आहे..." : "Excel डाउनलोड करा (.xlsx / .csv)"}
          </span>
        </Button>

        <Button
          type="button"
          variant="default"
          size="lg"
          disabled={!ym || exportingPdf}
          onClick={() => void handlePdf()}
          className="h-auto min-h-[44px] w-full whitespace-normal py-2.5 text-center font-extrabold"
        >
          <FileDown className="size-4 shrink-0" />
          <span>{exportingPdf ? "PDF तयार होत आहे..." : "PDF अहवाल डाउनलोड करा"}</span>
        </Button>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={!ym}
          onClick={() => {
            if (!ym) return;
            downloadMonthlyCsv(d, ym);
            toast.success("CSV अहवाल डाउनलोड झाला");
          }}
          className="text-xs font-bold text-primary underline-offset-2 hover:underline disabled:opacity-50"
        >
          .CSV स्वरूपात डाउनलोड करा
        </button>
      </div>
    </div>
  );
}
