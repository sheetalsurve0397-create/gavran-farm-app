import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  CheckCircle2,
  Crown,
  Mail,
  MessageCircle,
  PackageX,
  ShieldCheck,
} from "lucide-react";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/digital-delivery")({
  head: () => ({
    meta: [
      { title: "डिजिटल वितरण धोरण | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content:
          "मराठी ई-बुक PDF व GavRan Farm Smart Tracker PRO डिजिटल वितरण प्रक्रिया आणि संपर्क माहिती.",
      },
      { property: "og:title", content: "डिजिटल वितरण धोरण | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content:
          "मराठी ई-बुक PDF व GavRan Farm Smart Tracker PRO डिजिटल वितरण प्रक्रिया आणि संपर्क माहिती.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DigitalDeliveryPage,
});

const WHATSAPP_URL =
  "https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20%E0%A4%AE%E0%A4%B2%E0%A4%BE%20%E0%A4%A1%E0%A4%BF%E0%A4%9C%E0%A4%BF%E0%A4%9F%E0%A4%B2%20%E0%A4%B5%E0%A4%BF%E0%A4%A4%E0%A4%B0%E0%A4%A3%20%2F%20PRO%20%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%B5%E0%A5%87%E0%A4%B6%E0%A4%BE%E0%A4%AC%E0%A4%BE%E0%A4%AC%E0%A4%A4%20%E0%A4%AE%E0%A4%A6%E0%A4%A4%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87.";

function DigitalDeliveryPage() {
  return (
    <div className="grid gap-5">
      <PageTitle
        title="डिजिटल वितरण धोरण"
        sub="मराठी ई-बुक PDF व Smart Tracker PRO ची डिजिटल वितरण प्रक्रिया"
      />

      <Panel>
        <SectionHeader
          title="फक्त डिजिटल उत्पादन (भौतिक कुरिअर नाही)"
          sub="पेमेंटनंतर ऑनलाइन व थेट मोबाईलवर प्रवेश"
        />
        <div className="grid gap-3 text-sm leading-relaxed text-foreground">
          <div className="flex items-start gap-3 rounded-2xl border border-gold/60 bg-tint-amber p-3.5 text-tint-amber-ink">
            <PackageX className="mt-0.5 size-5 shrink-0" />
            <p className="font-semibold">
              GavRan Farm चे मराठी ई-बुक (PDF) व Smart Tracker PRO सबस्क्रिप्शन ही संपूर्णपणे डिजिटल उत्पादने
              आहेत. कोणतेही छापील पुस्तक, CD किंवा पार्सल भौतिक कुरिअरद्वारे पाठवले जात नाही.
            </p>
          </div>

          <div className="grid gap-3 pt-1 sm:grid-cols-2">
            <div className="rounded-2xl border border-card-line bg-background p-4">
              <div className="flex items-center gap-2 font-display text-base font-extrabold text-primary">
                <BookOpen className="size-4 text-gold-deep" />
                <span>मराठी ई-बुक PDF वितरण</span>
              </div>
              <ul className="mt-2.5 grid gap-2 text-xs text-muted-foreground sm:text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                  <span>पेमेंट पूर्ण झाल्यावर PDF डाउनलोड लिंक लगेच स्क्रीनवर व ईमेलवर मिळते.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                  <span>लिंक न उघडल्यास WhatsApp वर त्वरित PDF फाईल पाठवली जाते.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-card-line bg-background p-4">
              <div className="flex items-center gap-2 font-display text-base font-extrabold text-primary">
                <Crown className="size-4 text-gold-deep" />
                <span>Smart Tracker PRO प्रवेश</span>
              </div>
              <ul className="mt-2.5 grid gap-2 text-xs text-muted-foreground sm:text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                  <span>
                    मासिक किंवा वार्षिक PRO घेतल्यानंतर तुमच्या खात्यावर किंवा पेमेंट पुष्टीकरणानुसार तत्काळ (कमाल
                    24 तासांत) PRO प्रवेश सुरू केला जातो.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                  <span>वार्षिक PRO सोबत मोफत ई-बुक PDF लिंकही दिली जाते.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Panel>

      <Panel>
        <SectionHeader
          title="वितरण व प्रवेश मदतीसाठी संपर्क"
          sub="पेमेंटचा स्क्रीनशॉट किंवा नोंदणीकृत ईमेल/मोबाईल क्रमांक पाठवा"
        />
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Button asChild size="lg" className="bg-whatsapp text-pine-foreground hover:opacity-95">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" />
              <span data-no-translate>WhatsApp: +91 9185266472</span>
            </a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="mailto:support@gavranfarm.in">
              <Mail className="size-4" />
              <span data-no-translate>support@gavranfarm.in</span>
            </a>
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t pt-3">
          <Button asChild variant="soft" size="sm">
            <Link to="/refund-policy">
              <ShieldCheck className="size-4" />
              परतावा व रद्द धोरण पहा
            </Link>
          </Button>
          <Button asChild variant="soft" size="sm">
            <Link to="/plans">प्लॅन्स पाहा</Link>
          </Button>
        </div>
      </Panel>
    </div>
  );
}
