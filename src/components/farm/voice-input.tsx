import { Mic, MicOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { langToSpeechLocale, parseSpokenNumber } from "@/lib/farm/voice-parse";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type SpeechAlternativeLike = { transcript: string };
type SpeechResultLike = { [index: number]: SpeechAlternativeLike; length: number };
type SpeechResultEventLike = { results: { [index: number]: SpeechResultLike; length: number } };
type SpeechErrorEventLike = { error?: string };

type SpeechRecognitionInstance = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechResultEventLike) => void) | null;
  onerror: ((e: SpeechErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function VoiceMicButton({
  mode,
  onResult,
  label = "आवाजाने बोला",
  className,
}: {
  mode: "number" | "text";
  onResult: (value: string) => void;
  label?: string;
  className?: string;
}) {
  const lang = useLang();
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore abort errors on unmount
      }
      recognitionRef.current = null;
    };
  }, []);

  const toggleListen = () => {
    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      setListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      toast.error("या ब्राउझरमध्ये आवाज टायपिंग उपलब्ध नाही (Chrome / Edge वापरा)");
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = langToSpeechLocale(lang);
      rec.interimResults = false;
      rec.continuous = false;
      rec.maxAlternatives = 3;

      rec.onresult = (event) => {
        const res = event.results?.[0];
        if (!res || res.length === 0) {
          toast.error("आवाज नीट ऐकू आला नाही, पुन्हा प्रयत्न करा");
          return;
        }
        const candidates: string[] = [];
        for (let i = 0; i < res.length; i += 1) {
          const t = res[i]?.transcript?.trim();
          if (t) candidates.push(t);
        }

        if (mode === "number") {
          for (const candidate of candidates) {
            const parsed = parseSpokenNumber(candidate);
            if (parsed !== null) {
              onResultRef.current(parsed);
              toast.success(`आवाजातून भरले: ${parsed}`);
              return;
            }
          }
          toast.error(`संख्या समजली नाही: "${candidates[0] ?? ""}"`);
          return;
        }

        const spoken = candidates[0] ?? "";
        if (spoken) {
          onResultRef.current(spoken);
          toast.success(`ऐकले: ${spoken}`);
        }
      };

      rec.onerror = (ev) => {
        setListening(false);
        if (ev.error === "aborted") return;
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          toast.error("कृपया मायक्रोफोनची परवानगी द्या");
        } else if (ev.error === "no-speech") {
          toast.error("आवाज ऐकू आला नाही, पुन्हा बोला");
        } else {
          toast.error("आवाज ओळखता आला नाही, पुन्हा प्रयत्न करा");
        }
      };

      rec.onend = () => {
        setListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      toast.error("आवाज टायपिंग सुरू करता आले नाही");
    }
  };

  return (
    <button
      type="button"
      onClick={toggleListen}
      aria-label={listening ? `${label} थांबवा` : label}
      aria-pressed={listening}
      title={listening ? "ऐकत आहे... बोला" : `${label} (${langToSpeechLocale(lang)})`}
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        listening
          ? "animate-pulse border-destructive bg-destructive text-destructive-foreground shadow-sm"
          : "border-input bg-secondary/75 text-primary hover:border-pine hover:bg-secondary",
        className,
      )}
    >
      {listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
    </button>
  );
}
