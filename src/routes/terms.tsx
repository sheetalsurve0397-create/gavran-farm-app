import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Mail, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "अटी व शर्ती | GavRan Farm" },
      {
        name: "description",
        content: "GavRan Farm वेबसाइट, मराठी ई-बुक आणि Smart Tracker वापरण्याच्या अटी व शर्ती.",
      },
      { property: "og:title", content: "अटी व शर्ती | GavRan Farm" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <div className="mx-auto grid max-w-4xl gap-5 px-3.5 py-6 sm:gap-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="rounded-3xl border border-white/12 bg-[#133B2E] p-4 sm:p-8">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-[#F2C45A]">
          <FileText className="size-4 shrink-0" />
          <span>GavRan Farm · अटी व शर्ती</span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F2C45A] sm:text-3xl">
          अटी व शर्ती (Terms of Service)
        </h1>

        <div className="mt-6 grid gap-4 text-sm leading-relaxed text-[#F5F2E9]/90">
          <section className="rounded-2xl border border-white/10 bg-[#0C261D] p-4">
            <h2 className="font-display text-base font-extrabold text-[#F2C45A]">
              1. डिजिटल उत्पादने व परवाना
            </h2>
            <p className="mt-1.5 text-[#F5F2E9]/85">
              मराठी ई-बुक (PDF) व Smart Tracker PRO वैयक्तिक आणि फार्म व्यवस्थापनासाठी आहेत. ई-बुकची
              पुनर्विक्री किंवा विनापरवाना व्यावसायिक वितरण करता येणार नाही.
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#0C261D] p-4">
            <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-[#F2C45A]">
              <ShieldAlert className="size-4" />
              2. पशुवैद्यकीय व शेती सल्ला सूचना
            </h2>
            <p className="mt-1.5 text-[#F5F2E9]/85">
              लसीकरण आठवणी व आरोग्य माहिती ही केवळ नोंद व नियोजनासाठी आहे. औषधोपचार व लसीकरणाचा निर्णय
              नेहमी अधिकृत पशुवैद्यकीय डॉक्टरांच्या सल्ल्यानेच घ्यावा.
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#0C261D] p-4">
            <h2 className="font-display text-base font-extrabold text-[#F2C45A]">
              3. देयके, वितरण आणि परतावा
            </h2>
            <p className="mt-1.5 text-[#F5F2E9]/85">
              सर्व डिजिटल खरेदीवर आमचे{" "}
              <Link to="/digital-delivery" className="font-bold text-[#F2C45A] underline">
                डिजिटल वितरण धोरण
              </Link>{" "}
              आणि{" "}
              <Link to="/refund-policy" className="font-bold text-[#F2C45A] underline">
                परतावा व रद्द धोरण
              </Link>{" "}
              लागू राहतात.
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
        </div>
      </div>
    </div>
  );
}
