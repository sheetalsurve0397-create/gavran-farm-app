import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, MapPin, MessageCircle, Smartphone } from "lucide-react";
import heroChicksImg from "@/assets/images/gavran_farm_chicks_hero_1796922743333.jpg";
import { AboutStorySection } from "@/components/site/about-story-section";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { PURCHASES } from "@/lib/plans";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "आमच्याबद्दल | GavRan Farm · मातीचा सुगंध · तंत्रज्ञानाची साथ" },
      {
        name: "description",
        content:
          "GavRan Farm ची कहाणी, ध्येय, स्वप्न आणि दृष्टिकोन — वाडीकोतावडे, पाटण, सातारा येथून शेतकऱ्यांसाठी आधुनिक डिजिटल साधने.",
      },
      { property: "og:title", content: "आमच्याबद्दल | GavRan Farm" },
      {
        property: "og:description",
        content: "GavRan Farm ची कहाणी, ध्येय, स्वप्न आणि दृष्टिकोन.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const WHATSAPP_URL =
  "https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%20GavRan%20Farm%2C%20%E0%A4%AE%E0%A4%B2%E0%A4%BE%20%E0%A4%85%E0%A4%A7%E0%A4%BF%E0%A4%95%20%E0%A4%AE%E0%A4%BE%E0%A4%B9%E0%A4%BF%E0%A4%A4%E0%A5%80%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87.";

function AboutPage() {
  const lang = useLang();
  const l = (mr: string, hi: string, en: string) => (lang === "hi" ? hi : lang === "en" ? en : mr);

  return (
    <div className="mx-auto grid max-w-7xl gap-7 px-4 py-6 sm:gap-12 sm:px-6 sm:py-10 md:py-14 lg:px-8">
      {/* Editorial Top Split */}
      <section className="grid items-center gap-5 rounded-3xl border border-white/12 bg-[#133B2E] p-4 sm:gap-8 sm:p-8 lg:grid-cols-12">
        <div className="grid min-w-0 gap-3.5 sm:gap-4 lg:col-span-7">
          <div className="text-xs font-bold text-[#F2C45A]">
            {l(
              "— आमच्याबद्दल · GavRan Farm",
              "— हमारे बारे में · GavRan Farm",
              "— About Us · GavRan Farm",
            )}
          </div>
          <h1 className="font-display text-2xl font-extrabold leading-tight text-[#F2C45A] sm:text-4xl">
            {l(
              "मातीचा सुगंध आणि तंत्रज्ञानाची साथ — प्रत्येक शेतकऱ्यासाठी",
              "मिट्टी की खुशबू और तकनीक का साथ — हर किसान के लिए",
              "The Fragrance of Soil & Support of Technology — For Every Farmer",
            )}
          </h1>
          <p className="text-sm leading-relaxed text-[#F5F2E9]/90 sm:text-base">
            {l(
              "GavRan Farm ही ग्रामीण महाराष्ट्रातील शेतकऱ्यांच्या अनुभवातून उभी राहिलेली चळवळ आहे. अस्सल गावरान कोंबडीपालन योग्य माहिती, शिस्तबद्ध व्यवस्थापन आणि अचूक हिशोबासह केल्यास ते कुटुंबासाठी मजबूत उत्पन्नाचे साधन बनू शकते — हाच आमचा ठाम विश्वास आहे.",
              "GavRan Farm ग्रामीण किसानों के वास्तविक अनुभव से शुरू हुआ एक प्रयास है। सही जानकारी, व्यवस्थित देखभाल और सटीक हिसाब के साथ देसी मुर्गीपालन हर परिवार की मजबूत आय का जरिया बन सकता है।",
              "GavRan Farm grew from hands-on rural poultry experience in Maharashtra. With reliable guidance, disciplined care, and clear recordkeeping, backyard poultry can deliver dependable income for every family.",
            )}
          </p>
          <div className="flex items-start gap-2 text-xs font-medium text-[#F5F2E9]/85 sm:items-center sm:text-sm">
            <MapPin className="mt-0.5 size-4 shrink-0 text-[#F2C45A] sm:mt-0" />
            <span>
              {l(
                "📍 मु. पो. वाडीकोतावडे, ता. पाटण, जिल्हा सातारा",
                "📍 मु. पो. वाडीकोतावडे, ता. पाटण, जिला सतारा",
                "📍 Wadikotawade, Tal. Patan, Dist. Satara, Maharashtra",
              )}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:gap-3">
            <Button
              asChild
              size="lg"
              className="bg-[#F2C45A] px-3 text-xs font-extrabold text-[#0C261D] hover:brightness-95 sm:px-5 sm:text-sm"
            >
              <Link to="/">
                <Smartphone className="size-4 shrink-0" />
                <span className="truncate">
                  {l("स्मार्ट ट्रॅकर ॲप", "स्मार्ट ट्रैकर ऐप", "Open Tracker App")}
                </span>
                <ArrowUpRight className="size-4 shrink-0" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/25 bg-[#0C261D] px-3 text-xs text-[#FAF8F2] hover:border-[#F2C45A] hover:bg-[#0C261D] hover:text-[#F2C45A] sm:px-5 sm:text-sm"
            >
              <Link to="/plans">
                <BookOpen className="size-4 shrink-0 text-[#F2C45A]" />
                <span className="truncate">
                  {l("eBook व PRO प्लॅन्स", "eBook व PRO प्लान", "eBook & PRO Plans")}
                </span>
              </Link>
            </Button>
          </div>
        </div>

        <div className="min-w-0 overflow-hidden rounded-2xl border border-[#F2C45A]/30 lg:col-span-5">
          <img
            src={heroChicksImg}
            alt="GavRan Farm वाडीकोतावडे पिल्ले व कोंबड्या"
            referrerPolicy="no-referrer"
            className="aspect-[16/9] size-full object-cover sm:aspect-[4/3]"
          />
        </div>
      </section>

      {/* Full Story, Mission, Dream, Motto, Vision Pillars */}
      <AboutStorySection expanded />

      {/* Bottom Action Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#F2C45A]/40 bg-[#133B2E] p-4 sm:p-6">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#F2C45A] sm:text-xl">
            {l(
              "आजच सुरुवात करायची आहे?",
              "क्या आज ही शुरुआत करना चाहते हैं?",
              "Ready to Get Started Today?",
            )}
          </h2>
          <p className="mt-1 text-sm text-[#F5F2E9]/85">
            {l(
              `₹${PURCHASES.ebook.price} मराठी ई-बुक वाचा किंवा GavRan Farm PRO प्लॅन्ससह तुमचा फार्म सुरू करा.`,
              `₹${PURCHASES.ebook.price} मराठी ई-बुक पढ़ें या GavRan Farm PRO प्लान के साथ अपना फार्म शुरू करें।`,
              `Read the ₹${PURCHASES.ebook.price} Marathi eBook or start managing your farm with GavRan Farm PRO plans.`,
            )}
          </p>
        </div>
        <div className="grid w-full grid-cols-1 gap-2.5 sm:flex sm:w-auto sm:flex-wrap">
          <Button asChild className="bg-[#22A85A] font-bold text-white hover:brightness-95">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" />
              <span>WhatsApp (+91 9185266472)</span>
            </a>
          </Button>
          <Button
            asChild
            className="bg-[#F2C45A] font-extrabold text-[#0C261D] hover:brightness-95"
          >
            <Link to="/site">{l("मुख्य पानावर जा", "मुख्य पृष्ठ पर जाएं", "Back to Home")}</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
