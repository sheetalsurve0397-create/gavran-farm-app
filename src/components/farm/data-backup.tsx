import { Download, FileSpreadsheet, Lock, RotateCcw, Upload } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { useIsProLocked } from "@/components/farm/pro-activation";
import { Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { todayStr } from "@/lib/farm/dates";
import { downloadTextFile, exportFarmCsv } from "@/lib/farm/export";
import { farm, useFarm } from "@/lib/farm/store";

export function DataBackupCard({
  showRestore = false,
  showReset = false,
}: {
  showRestore?: boolean;
  showReset?: boolean;
}) {
  const d = useFarm();
  const locked = useIsProLocked();
  const { openProLock } = useForms();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleJsonDownload = () => {
    if (locked) {
      openProLock("डेटा बॅकअप");
      return;
    }
    downloadTextFile(`gavranfarm-backup-${todayStr()}.json`, farm.exportJson(), "application/json");
    toast.success("JSON डेटा बॅकअप डाउनलोड झाला");
  };

  const handleCsvDownload = () => {
    if (locked) {
      openProLock("डेटा बॅकअप");
      return;
    }
    downloadTextFile(
      `gavranfarm-records-${todayStr()}.csv`,
      exportFarmCsv(d),
      "text/csv;charset=utf-8",
    );
    toast.success("CSV डेटा बॅकअप डाउनलोड झाला");
  };

  return (
    <Panel>
      <SectionHeader
        title="डेटा बॅकअप डाउनलोड करा (JSON / CSV)"
        sub="तुमच्या सर्व फार्म नोंदींची प्रत कधीही स्वतःकडे डाउनलोड करून ठेवा."
      />
      <div className="grid grid-cols-2 gap-3">
        <Button variant="soft" size="xl" onClick={handleJsonDownload}>
          <Download />
          <span>JSON डाउनलोड करा</span>
          {locked ? <Lock className="size-3.5 shrink-0 text-gold-deep" /> : null}
        </Button>
        <Button variant="soft" size="xl" onClick={handleCsvDownload}>
          <FileSpreadsheet />
          <span>CSV डाउनलोड करा</span>
          {locked ? <Lock className="size-3.5 shrink-0 text-gold-deep" /> : null}
        </Button>
      </div>

      {showRestore ? (
        <>
          <Button
            variant="outline"
            size="lg"
            className="mt-3 w-full"
            onClick={() => {
              if (locked) {
                openProLock("डेटा बॅकअप");
                return;
              }
              fileRef.current?.click();
            }}
          >
            <Upload />
            <span>बॅकअप भरा (JSON)</span>
            {locked ? <Lock className="size-3.5 shrink-0 text-gold-deep" /> : null}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              if (!window.confirm("सध्याच्या सर्व नोंदी बॅकअपने बदलायच्या?")) return;
              try {
                farm.importJson(await f.text());
                toast.success("बॅकअप भरला");
              } catch {
                toast.error("ही बॅकअप फाईल वाचता आली नाही");
              }
            }}
          />
        </>
      ) : null}

      {showReset ? (
        <Button
          variant="ghost"
          className="mt-2 w-full text-destructive"
          onClick={() => {
            if (locked) {
              openProLock("डेटा बॅकअप");
              return;
            }
            if (window.confirm("सर्व नोंदी कायमच्या पुसायच्या? हे परत आणता येणार नाही.")) {
              farm.reset();
            }
          }}
        >
          <RotateCcw />
          <span>सर्व नोंदी पुसा</span>
          {locked ? <Lock className="size-3.5 shrink-0 text-gold-deep" /> : null}
        </Button>
      ) : null}
    </Panel>
  );
}
