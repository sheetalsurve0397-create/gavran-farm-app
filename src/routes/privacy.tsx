import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "गोपनीयता धोरण | GavRan Farm" },
      {
        name: "description",
        content: "GavRan Farm आणि Smart Tracker मधील वापरकर्त्यांच्या डेटा सुरक्षिततेचे गोपनीयता धोरण.",
      },
      { property: "og:title", content: "गोपनीयता धोरण | GavRan Farm" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="mx-auto grid max-w-4xl gap-5 px-3.5 py-6 sm:gap-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="rounded-3xl border border-white/12 bg-[#133B2E] p-4 sm:p-8">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-[#F2C45A]">
          <ShieldCheck className="size-4 shrink-0" />
          <span>GavRan Farm · गोपनीयता धोरण</span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F2C45A] sm:text-3xl">
          गोपनीयता धोरण (Privacy Policy)
        </h1>
        <p className="mt-2 text-sm text-[#F5F2E9]/80">
          शेतकऱ्यांच्या फार्मची सर्व माहिती ही त्यांची स्वतःची मालमत्ता आहे. आम्ही तुमच्या डेटाची गोपनीयता आणि
          सुरक्षितता जपतो.
        </p>

        <div className="mt-6 grid gap-4 text-sm leading-relaxed text-[#F5F2E9]/90">
          <section className="rounded-2xl border border-white/10 bg-[#0C261D] p-4">
            <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-[#F2C45A]">
              <Lock className="size-4" />
              1. फार्म डेटा आणि स्थानिक साठवणूक
            </h2>
            <p className="mt-1.5 text-[#F5F2E9]/85">
              Smart Tracker मधील रोजच्या अंडी, खाद्य, बॅच, विक्री व खर्चाच्या नोंदी तुमच्या मोबाईलवर ऑफलाईन
              जतन राहतात. तुम्ही Google किंवा ईमेलने लॉगिन केल्यास तुमच्याच खात्यासाठी सुरक्षित क्लाउड सिंक सुविधा
              वापरली जाते.
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#0C261D] p-4">
            <h2 className="font-display text-base font-extrabold text-[#F2C45A]">
              2. माहितीचा वापर व विक्री नाही
            </h2>
            <p className="mt-1.5 text-[#F5F2E9]/85">
              आम्ही तुमचे नाव, मोबाईल क्रमांक, ग्राहकांची यादी किंवा फार्मचे आर्थिक आकडे कोणत्याही तिसऱ्या पक्षास
              विकत नाही किंवा जाहिरातीसाठी वापरत नाही.
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#0C261D] p-4">
            <h2 className="font-display text-base font-extrabold text-[#F2C45A]">
              3. संपर्क व डेटा बॅकअप
            </h2>
            <p className="mt-1.5 text-[#F5F2E9]/85">
              तुम्ही कधीही ॲपमधून तुमचा सर्व डेटा JSON / CSV स्वरूपात डाउनलोड करू शकता. गोपनीयतेबाबत कोणत्याही
              प्रश्नासाठी support@gavranfarm.in वर संपर्क साधा.
            </p>
          </section>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild className="bg-[#F2C45A] font-extrabold text-[#0C261D]">
            <Link to="/site">मुख्य पानावर जा</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="border-white/20 bg-transparent text-[#FAF8F2]"
          >
            <a href="mailto:support@gavranfarm.in">
              <Mail className="size-4 text-[#F2C45A]" />
              support@gavranfarm.in
            </a>
          </Button>
          <Button asChild className="bg-[#22A85A] font-bold text-white">
            <a href="https://wa.me/919185266472" target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" />
              WhatsApp मदत
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
