import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, Clock, FileText, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { title: "परतावा व रद्द धोरण | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content:
          "डिजिटल ई-बुक PDF व Smart Tracker PRO साठी परतावा व रद्द धोरण आणि 24–48 तासांतील मदत प्रक्रिया.",
      },
      { property: "og:title", content: "परतावा व रद्द धोरण | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content:
          "डिजिटल ई-बुक PDF व Smart Tracker PRO साठी परतावा व रद्द धोरण आणि 24–48 तासांतील मदत प्रक्रिया.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RefundPolicyPage,
});

const WHATSAPP_REFUND_URL =
  "https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20%E0%A4%AA%E0%A5%87%E0%A4%AE%E0%A5%87%E0%A4%82%E0%A4%9F%20%E0%A4%AA%E0%A4%B0%E0%A4%A4%E0%A4%BE%E0%A4%B5%E0%A4%BE%20%2F%20%E0%A4%A4%E0%A4%BE%E0%A4%82%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A4%BF%E0%A4%95%20%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%B5%E0%A5%87%E0%A4%B6%E0%A4%BE%E0%A4%AC%E0%A4%BE%E0%A4%AC%E0%A4%A4%20%E0%A4%AE%E0%A4%A6%E0%A4%A4%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87.";

function RefundPolicyPage() {
  return (
    <div className="grid gap-5">
      <PageTitle
        title="परतावा व रद्द धोरण"
        sub="डिजिटल PDF ई-बुक आणि Smart Tracker PRO सबस्क्रिप्शनसाठी अटी"
      />

      <Panel>
        <SectionHeader
          title="डिजिटल उत्पादनांसाठी सर्वसाधारण नियम"
          sub="त्वरित प्रवेश मिळणाऱ्या डिजिटल सेवा"
        />
        <div className="grid gap-3 text-sm leading-relaxed text-foreground">
          <div className="flex items-start gap-3 rounded-2xl border border-card-line bg-tint-rose/60 p-3.5 text-tint-rose-ink">
            <AlertCircle className="mt-0.5 size-5 shrink-0" />
            <p className="font-semibold">
              मराठी ई-बुक (PDF) व Smart Tracker PRO ही त्वरित डिजिटल प्रवेश मिळणारी उत्पादने असल्याने एकदा
              डिजिटल वितरण / प्रवेश सुरू झाल्यावर सर्वसाधारण परतावा (No General Refund) किंवा ऑर्डर रद्द
              (Cancellation) लागू होत नाही.
            </p>
          </div>

          <div className="rounded-2xl border border-card-line bg-background p-4">
            <div className="flex items-center gap-2 font-display text-base font-extrabold text-primary">
              <Clock className="size-4 text-gold-deep" />
              <span>अपवादात्मक परिस्थितीत 24–48 तासांत तपासणी व मदत</span>
            </div>
            <ul className="mt-2.5 grid gap-2 text-xs text-muted-foreground sm:text-sm">
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
                <span>
                  <strong className="text-foreground">दुहेरी पेमेंट (Double Payment):</strong> एकाच प्लॅन
                  किंवा ई-बुकसाठी चूकून दोन वेळा पैसे कापले गेल्यास अतिरिक्त रकमेची तपासणी करून 24–48 तासांत
                  परतावा प्रक्रिया सुरू केली जाते.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
                <span>
                  <strong className="text-foreground">तांत्रिक प्रवेश न मिळाल्यास:</strong> पेमेंट यशस्वी
                  होऊनही ई-बुक PDF किंवा PRO प्रवेश सुरू न झाल्यास 24–48 तासांत तांत्रिक तपासणी करून त्वरित प्रवेश
                  दिला जातो किंवा समस्येचे निराकरण न झाल्यास रक्कम परत केली जाते.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </Panel>

      <Panel>
        <SectionHeader
          title="मदत व तपासणी विनंती कशी करावी?"
          sub="कृपया पेमेंट पावती / ट्रान्झॅक्शन ID आणि मोबाईल क्रमांक पाठवा"
        />
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Button asChild size="lg" className="bg-whatsapp text-pine-foreground hover:opacity-95">
            <a href={WHATSAPP_REFUND_URL} target="_blank" rel="noopener noreferrer">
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
            <Link to="/digital-delivery">
              <FileText className="size-4" />
              डिजिटल वितरण धोरण पहा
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
