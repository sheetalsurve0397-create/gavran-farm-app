import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Egg,
  ExternalLink,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  ShoppingBag,
  Smartphone,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import heroChicksImg from "@/assets/images/gavran_farm_chicks_hero_1796922743333.jpg";
import { AboutStorySection } from "@/components/site/about-story-section";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLang } from "@/lib/i18n";
import { PURCHASES } from "@/lib/plans";

export const Route = createFileRoute("/site")({
  head: () => ({
    meta: [
      { title: "GavRan Farm · मातीचा सुगंध · तंत्रज्ञानाची साथ | gavranfarm.in" },
      {
        name: "description",
        content:
          "गावच्या मातीत रुजलेली नाळ आणि आधुनिक तंत्रज्ञानातून शेतकऱ्यांसाठी GavRan Farm: मराठी ई-बुक, फार्म स्मार्ट ट्रॅकर PRO आणि अस्सल गावरान उत्पादने.",
      },
      { property: "og:title", content: "GavRan Farm · मातीचा सुगंध · तंत्रज्ञानाची साथ" },
      {
        property: "og:description",
        content: "गावच्या मातीत रुजलेली नाळ आणि आधुनिक तंत्रज्ञानातून शेतकऱ्यांसाठी GavRan Farm.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MarketingHomePage,
});

const WHATSAPP_URL =
  "https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%20GavRan%20Farm%2C%20%E0%A4%AE%E0%A4%B2%E0%A4%BE%20%E0%A4%91%E0%A4%B0%E0%A5%8D%E0%A4%A1%E0%A4%B0%20%E0%A4%9A%E0%A5%8C%E0%A4%95%E0%A4%B6%E0%A5%80%20%E0%A4%95%E0%A4%B0%E0%A4%BE%E0%A4%AF%E0%A4%9A%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87.";

const TICKER_ITEMS = ["वाडीकोतावडे · सातारा", "ताजी अंडी", "ई-बुक", "फार्म ट्रॅकर", "PRO प्लॅन्स"] as const;

function MarketingHomePage() {
  const lang = useLang();
  const l = (mr: string, hi: string, en: string) => (lang === "hi" ? hi : lang === "en" ? en : mr);

  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [village, setVillage] = useState("");
  const [interest, setInterest] = useState("गावरान कोंबडीपालन eBook (₹99)");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

  const handleInquiry = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.replace(/\D/g, "").length < 10) {
      toast.error(
        l(
          "कृपया नाव आणि 10 अंकी मोबाईल क्रमांक भरा",
          "कृपया नाम और 10 अंकों का मोबाइल नंबर भरें",
          "Please enter your name and 10-digit phone number",
        ),
      );
      return;
    }
    const text = `नमस्कार GavRan Farm,\nनाव: ${name.trim()}\nमोबाईल: ${phone.trim()}\nगाव: ${village.trim() || "-"}\nउत्पादन: ${interest}\nसंदेश: ${note.trim() || "-"}`;
    const waHref = `https://wa.me/919185266472?text=${encodeURIComponent(text)}`;
    setSent(true);
    toast.success(
      l(
        "ऑर्डर चौकशी तयार आहे — WhatsApp वर पाठवत आहोत",
        "ऑर्डर पूछताछ तैयार है — WhatsApp खोल रहे हैं",
        "Inquiry ready — opening WhatsApp",
      ),
    );
    window.open(waHref, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="grid">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#0C261D] via-[#103025] to-[#0C261D]">
        <div className="mx-auto grid max-w-7xl items-center gap-5 px-4 pb-7 pt-5 sm:gap-7 sm:px-6 sm:py-10 md:py-14 lg:grid-cols-12 lg:gap-10 lg:px-8">
          {/* Left Copy Column */}
          <div className="grid min-w-0 gap-3.5 sm:gap-5 lg:col-span-7">
            <div className="text-xs font-bold text-[#F2C45A] sm:text-sm">
              {l(
                "— आमची कहाणी · मातीशी नातं",
                "— हमारी कहानी · मिट्टी से नाता",
                "— Our Story · Rooted in the Soil",
              )}
            </div>

            <h1 className="max-w-2xl font-display text-[1.75rem] font-extrabold leading-[1.2] text-[#F2C45A] sm:text-4xl md:text-5xl lg:text-[3.4rem]">
              {l(
                "मातीशी नातं. मनात स्वप्न. तंत्रज्ञानाची साथ.",
                "मिट्टी से नाता। मन में सपना। तकनीक का साथ।",
                "Rooted in Soil. Driven by Dreams. Powered by Tech.",
              )}
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-[#F5F2E9]/90 sm:text-base lg:text-lg">
              {l(
                "गावच्या मातीत रुजलेली नाळ आणि आधुनिक तंत्रज्ञानातून शेतकऱ्यांसाठी काहीतरी करण्याची धडपड म्हणजे GavRan Farm.",
                "गाँव की मिट्टी से जुड़ाव और आधुनिक तकनीक से किसानों के लिए कुछ सार्थक करने का प्रयास यानी GavRan Farm।",
                "Deeply connected to rural soil and committed to building practical modern technology for farmers — that is GavRan Farm.",
              )}
            </p>

            {/* Primary Golden CTAs */}
            <div className="grid grid-cols-2 gap-2.5 pt-0.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:pt-1">
              <Button
                type="button"
                size="lg"
                onClick={() => {
                  document.getElementById("about-story")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="min-h-[44px] w-full rounded-xl bg-[#F2C45A] px-3 text-xs font-extrabold text-[#0C261D] hover:brightness-95 sm:min-h-[48px] sm:w-auto sm:px-6 sm:text-sm"
              >
                <span className="truncate">
                  {l("आमची कहाणी वाचा", "हमारी कहानी पढ़ें", "Read Our Story")}
                </span>
                <ArrowDown className="size-4 shrink-0" />
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="min-h-[44px] w-full rounded-xl border-2 border-[#F2C45A]/70 bg-[#133B2E] px-3 text-xs font-extrabold text-[#F2C45A] hover:bg-[#F2C45A] hover:text-[#0C261D] sm:min-h-[48px] sm:w-auto sm:px-6 sm:text-sm"
              >
                <Link to="/auth">
                  <LogIn className="size-4 shrink-0" />
                  <span className="truncate">{l("फार्म लॉगिन", "फार्म लॉगिन", "Farm Login")}</span>
                  <ArrowUpRight className="size-4 shrink-0" />
                </Link>
              </Button>
            </div>

            {/* Location Tag (clean unboxed text line) */}
            <div className="flex items-start gap-2 pt-0.5 text-xs font-medium text-[#F5F2E9]/85 sm:items-center sm:pt-1 sm:text-sm">
              <MapPin className="mt-0.5 size-4 shrink-0 text-[#F2C45A] sm:mt-0" />
              <span>
                {l(
                  "📍 मु. पो. वाडीकोतावडे, ता. पाटण, जिल्हा सातारा",
                  "📍 मु. पो. वाडीकोतावडे, ता. पाटण, जिला सतारा",
                  "📍 Wadikotawade, Tal. Patan, Dist. Satara, Maharashtra",
                )}
              </span>
            </div>
          </div>

          {/* Right Authentic Farm & Chicks Photo Card */}
          <div className="min-w-0 lg:col-span-5">
            <figure className="overflow-hidden rounded-2xl border border-[#F2C45A]/30 bg-[#133B2E] shadow-card sm:rounded-3xl">
              <div className="relative aspect-[16/9] overflow-hidden bg-[#133B2E] sm:aspect-[4/3]">
                <img
                  src={heroChicksImg}
                  alt={l(
                    "वाडीकोतावडे, पाटण येथील गावरान कोंबड्या आणि पिल्ले",
                    "वाडीकोतावडे, पाटण में देसी गावरान मुर्गियाँ और चूज़े",
                    "Indigenous GavRan chickens and chicks on organic pasture in Patan, Satara",
                  )}
                  referrerPolicy="no-referrer"
                  className="size-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C261D]/85 via-transparent to-transparent"
                />
                <figcaption className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5">
                  <div className="text-[11px] font-bold text-[#F2C45A] sm:text-xs">
                    gavranfarm.in · {l("सातारा फार्म", "सतारा फार्म", "Satara Farm")}
                  </div>
                  <div className="mt-0.5 font-display text-sm font-extrabold text-[#FAF8F2] sm:text-base">
                    {l(
                      "अस्सल गावरान कोंबड्या व निरोगी पिल्लांची निगा",
                      "असली देसी मुर्गियाँ और स्वस्थ चूज़ों की देखभाल",
                      "Authentic Indigenous Poultry & Farmer-First Technology",
                    )}
                  </div>
                </figcaption>
              </div>
            </figure>
          </div>
        </div>
      </section>

      {/* 2. About Story, Mission, Dream, Motto & Vision (3 Pillars) */}
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 md:py-14 lg:px-8">
        <AboutStorySection />
      </div>

      {/* 3. Products Grid: आमची उत्पादने — शिकण्यापासून नोंद व्यवस्थापनापर्यंत */}
      <section
        id="products"
        className="border-t border-white/10 bg-[#0A2018] py-8 sm:py-12 md:py-14"
      >
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:px-8">
          <div>
            <div className="text-xs font-bold text-[#F2C45A]">
              {l(
                "— डिजिटल आणि फार्म उत्पादने",
                "— डिजिटल और फार्म उत्पाद",
                "— Digital & Farm Offerings",
              )}
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold text-[#F2C45A] sm:text-3xl">
              {l(
                "आमची उत्पादने — शिकण्यापासून नोंद व्यवस्थापनापर्यंत",
                "हमारे उत्पाद — सीखने से रिकॉर्ड प्रबंधन तक",
                "Our Products — From Learning to Daily Farm Management",
              )}
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* Product A: गावरान कोंबडीपालन eBook */}
            <article className="flex flex-col justify-between rounded-3xl border border-white/12 bg-[#133B2E] p-4 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#F2C45A]/15 text-[#F2C45A]">
                    <BookOpen className="size-5" />
                  </span>
                  <span className="font-display text-xl font-extrabold text-[#F2C45A] tabular-nums">
                    ₹{PURCHASES.ebook.price}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-extrabold text-[#FAF8F2] sm:text-xl">
                  {l(
                    "गावरान कोंबडीपालन eBook",
                    "गावरान मुर्गीपालन eBook",
                    "GavRan Poultry Farming eBook",
                  )}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F5F2E9]/80">
                  {l(
                    "₹99 मध्ये 15 धड्यांची सोपी मराठी मार्गदर्शिका — शेड उभारणी, पिल्लू संगोपन, खाद्य नियोजन, लसीकरण आणि विक्री तंत्र.",
                    "₹99 में 15 अध्यायों की सरल मराठी मार्गदर्शिका — शेड निर्माण, चूज़ा पालन, दाना योजना, टीकाकरण और बिक्री तकनीक।",
                    "A practical 15-chapter Marathi guide at ₹99 covering shed setup, chick brooding, feed planning, vaccination, and sales.",
                  )}
                </p>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <Button
                  asChild
                  className="px-2.5 bg-[#F2C45A] text-xs font-extrabold text-[#0C261D] hover:brightness-95 sm:px-4 sm:text-sm"
                >
                  <a href={PURCHASES.ebook.url} target="_blank" rel="noopener noreferrer">
                    <span className="truncate">{l("आता घ्या", "अभी लें", "Buy ₹99")}</span>
                    <ExternalLink className="size-3.5 shrink-0" />
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/25 bg-transparent px-2.5 text-xs text-[#FAF8F2] hover:bg-white/10 hover:text-[#FAF8F2] sm:px-4 sm:text-sm"
                >
                  <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer">
                    {l("झलक पाहा", "झलक देखें", "Preview")}
                  </a>
                </Button>
              </div>
            </article>

            {/* Product B: फार्म स्मार्ट ट्रॅकर PRO */}
            <article className="flex flex-col justify-between rounded-3xl border-2 border-[#F2C45A]/65 bg-[#133B2E] p-4 sm:p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#F2C45A] text-[#0C261D]">
                    <Smartphone className="size-5" />
                  </span>
                  <span className="text-right font-display text-xs font-extrabold text-[#F2C45A] tabular-nums sm:text-sm">
                    ₹{PURCHASES.monthly.price}/{l("महिना", "माह", "mo")} · ₹{PURCHASES.yearly.price}
                    /{l("वर्ष", "वर्ष", "yr")}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-extrabold text-[#FAF8F2] sm:text-xl">
                  {l("फार्म स्मार्ट ट्रॅकर PRO", "फार्म स्मार्ट ट्रैकर PRO", "Farm Smart Tracker PRO")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F5F2E9]/80">
                  {l(
                    "पक्षी, बॅच, अंडी, खाद्य, विक्री, उधारी व लसीकरण नोंदींसाठी ऑफलाईन चालणारे ॲप. वार्षिक PRO सोबत ₹99 चे ई-बुक मोफत.",
                    "पक्षी, बैच, अंडे, दाना, बिक्री, उधारी और टीकाकरण रिकॉर्ड के लिए ऑफलाइन चलने वाला ऐप। वार्षिक PRO के साथ ई-बुक मुफ्त।",
                    "Offline-first tracker app for flocks, batches, eggs, feed, sales, credit ledgers, and vaccines. Free eBook with Yearly PRO.",
                  )}
                </p>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <Button
                  asChild
                  className="bg-[#F2C45A] px-2.5 text-xs font-extrabold text-[#0C261D] hover:brightness-95 sm:px-4 sm:text-sm"
                >
                  <Link to="/plans">
                    <span className="truncate">{l("प्लॅन्स पाहा", "प्लान देखें", "View Plans")}</span>
                    <ArrowRight className="size-3.5 shrink-0" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/25 bg-transparent px-2.5 text-xs text-[#FAF8F2] hover:bg-white/10 hover:text-[#FAF8F2] sm:px-4 sm:text-sm"
                >
                  <Link to="/auth">{l("लॉगिन करा", "लॉगिन करें", "Login")}</Link>
                </Button>
              </div>
            </article>

            {/* Product C: थेट फार्म उत्पादने */}
            <article className="flex flex-col justify-between rounded-3xl border border-white/12 bg-[#133B2E] p-4 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#F2C45A]/15 text-[#F2C45A]">
                    <Egg className="size-5" />
                  </span>
                  <span className="text-xs font-bold text-[#F2C45A]">
                    {l("लवकरच येत आहे", "जल्द आ रहा है", "Coming Soon")}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-extrabold text-[#FAF8F2] sm:text-xl">
                  {l("थेट फार्म उत्पादने", "सीधे फार्म उत्पाद", "Direct Farm Products")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F5F2E9]/80">
                  {l(
                    "अस्सल गावरान कोंबड्या, निरोगी पिल्ले आणि शुद्ध नैसर्गिक अंडी — थेट सातारा फार्मवरून स्थानिक ऑर्डर चौकशीद्वारे.",
                    "असली देसी मुर्गियाँ, स्वस्थ चूज़े और शुद्ध प्राकृतिक अंडे — सीधे सतारा फार्म से स्थानीय ऑर्डर पूछताछ द्वारा।",
                    "Authentic indigenous GavRan chickens, healthy chicks, and farm-fresh eggs directly from our Satara farm via order inquiry.",
                  )}
                </p>
              </div>
              <div className="mt-5">
                <Button
                  type="button"
                  onClick={() => {
                    setInterest("थेट फार्म उत्पादने (अंडी / पिल्ले / कोंबड्या)");
                    setSent(false);
                    setInquiryOpen(true);
                  }}
                  variant="outline"
                  className="w-full border-[#F2C45A]/50 bg-transparent font-bold text-[#F2C45A] hover:bg-[#F2C45A] hover:text-[#0C261D]"
                >
                  <span>{l("ऑर्डर चौकशी नोंदवा", "ऑर्डर पूछताछ भेजें", "Send Order Inquiry")}</span>
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </article>
          </div>

          {/* Current Availability Info Box */}
          <div className="rounded-3xl border border-[#F2C45A]/35 bg-[#133B2E] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#F2C45A]" />
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#F2C45A] sm:text-lg">
                    {l("सध्याची उपलब्धता", "वर्तमान उपलब्धता", "Current Availability")}
                  </h3>
                  <p className="mt-1 text-sm text-[#F5F2E9]/85">
                    {l(
                      "मराठी ई-बुक (PDF) व फार्म स्मार्ट ट्रॅकर PRO संपूर्ण महाराष्ट्रात आणि भारतात ऑनलाइन त्वरित उपलब्ध आहेत. थेट गावरान अंडी, पिल्ले व कोंबड्यांच्या चौकशीसाठी WhatsApp किंवा फॉर्मद्वारे संपर्क साधा.",
                      "मराठी ई-बुक (PDF) और फार्म स्मार्ट ट्रैकर PRO पूरे भारत में तुरंत ऑनलाइन उपलब्ध हैं। देसी अंडे, चूज़े व मुर्गियों की पूछताछ के लिए WhatsApp या फॉर्म से संपर्क करें।",
                      "Marathi eBook (PDF) and Farm Smart Tracker PRO are instantly available online everywhere. For fresh eggs, chicks, and GavRan birds, send an inquiry via WhatsApp or the order form.",
                    )}
                  </p>
                </div>
              </div>
              <Link
                to="/showcase"
                className="shrink-0 text-sm font-bold text-[#F2C45A] hover:underline"
              >
                {l("फार्म झलक पाहा →", "फार्म झलक देखें →", "View Farm Showcase →")}
              </Link>
            </div>
          </div>
        </div>

        {/* Scrolling Ticker Strip */}
        <div
          aria-label="GavRan Farm वैशिष्ट्ये"
          className="mt-7 overflow-hidden border-y border-[#F2C45A]/25 bg-[#133B2E] py-2.5 sm:mt-10 sm:py-3.5"
        >
          <div className="flex w-max animate-marquee whitespace-nowrap">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center">
                {TICKER_ITEMS.map((item) => (
                  <span
                    key={`${dup}-${item}`}
                    className="inline-flex items-center gap-4 px-5 font-display text-sm font-extrabold text-[#F2C45A] sm:text-base"
                  >
                    <span>{item}</span>
                    <span aria-hidden="true" className="text-[#FAF8F2]/60">
                      ✦
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Order Inquiry CTA & Contact Strip */}
      <section className="bg-[#0C261D] py-8 sm:py-12 md:py-14">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 sm:gap-8 sm:px-6 lg:px-8">
          {/* Order Inquiry Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#F2C45A]/45 bg-gradient-to-br from-[#133B2E] to-[#0E2C22] p-4 sm:gap-6 sm:p-8">
            <div className="max-w-xl">
              <div className="text-xs font-bold text-[#F2C45A]">
                {l("— थेट संपर्क व ऑर्डर", "— सीधा संपर्क व ऑर्डर", "— Direct Orders & Support")}
              </div>
              <h2 className="mt-1.5 font-display text-xl font-extrabold text-[#FAF8F2] sm:text-3xl">
                {l(
                  "गावरान चव, आधुनिक शेती — एका क्लिकवर.",
                  "देसी स्वाद, आधुनिक खेती — एक क्लिक में।",
                  "Authentic Desi Taste, Modern Farming — One Click Away.",
                )}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                size="lg"
                onClick={() => {
                  setSent(false);
                  setInquiryOpen(true);
                }}
                className="min-h-[48px] rounded-xl bg-[#F2C45A] px-6 text-sm font-extrabold text-[#0C261D] hover:brightness-95"
              >
                <span>{l("ऑर्डर चौकशी करा →", "ऑर्डर पूछताछ करें →", "Order Inquiry →")}</span>
              </Button>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#22A85A] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition-transform hover:brightness-95 active:scale-[0.98]"
              >
                <MessageCircle className="size-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Contact Strip */}
          <div className="rounded-3xl border border-white/12 bg-[#133B2E] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#F2C45A] sm:text-xl">
                  {l(
                    "तुमचे प्रश्न, सूचना आणि अनुभव आम्हाला महत्त्वाचे.",
                    "आपके प्रश्न, सुझाव और अनुभव हमारे लिए महत्वपूर्ण हैं।",
                    "Your questions, suggestions, and feedback matter to us.",
                  )}
                </h3>
                <p className="mt-1 text-sm text-[#F5F2E9]/75">
                  {l(
                    "ईमेल, WhatsApp, डिजिटल स्टोअर किंवा थेट फार्म लॉगिनमधून आमच्याशी जोडा.",
                    "ईमेल, WhatsApp, डिजिटल स्टोर या सीधे फार्म लॉगिन से हमसे जुड़ें।",
                    "Connect via email, WhatsApp, the digital store, or farm login anytime.",
                  )}
                </p>
              </div>

              <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-2.5">
                <Button
                  asChild
                  variant="outline"
                  className="border-white/20 bg-[#0C261D] px-3 text-xs text-[#FAF8F2] hover:border-[#F2C45A] hover:bg-[#0C261D] hover:text-[#F2C45A] sm:px-4 sm:text-sm"
                >
                  <a href="mailto:support@gavranfarm.in">
                    <Mail className="size-4 text-[#F2C45A]" />
                    <span>{l("ईमेल करा", "ईमेल करें", "Email Us")}</span>
                  </a>
                </Button>

                <Button asChild className="bg-[#22A85A] font-bold text-white hover:brightness-95">
                  <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="size-4" />
                    <span>
                      {l("WhatsApp वर संदेश पाठवा", "WhatsApp पर संदेश भेजें", "Message on WhatsApp")}
                    </span>
                  </a>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  className="border-white/20 bg-[#0C261D] text-[#FAF8F2] hover:border-[#F2C45A] hover:bg-[#0C261D] hover:text-[#F2C45A]"
                >
                  <Link to="/plans">
                    <ShoppingBag className="size-4 text-[#F2C45A]" />
                    <span>{l("डिजिटल स्टोअर", "डिजिटल स्टोर", "Digital Store")}</span>
                  </Link>
                </Button>

                <Button
                  asChild
                  className="bg-[#F2C45A] font-extrabold text-[#0C261D] hover:brightness-95"
                >
                  <Link to="/auth">
                    <LogIn className="size-4" />
                    <span>{l("फार्म लॉगिन", "फार्म लॉगिन", "Farm Login")}</span>
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Order Inquiry Modal */}
      <Dialog open={inquiryOpen} onOpenChange={setInquiryOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl border border-white/15 bg-[#133B2E] p-4 text-[#FAF8F2] sm:max-w-md sm:p-6">
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-xl font-extrabold text-[#F2C45A]">
              {l("ऑर्डर व माहिती चौकशी", "ऑर्डर व जानकारी पूछताछ", "Order & Product Inquiry")}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#F5F2E9]/80">
              {l(
                "तुमची माहिती भरा — थेट GavRan Farm WhatsApp वर संदेश तयार होईल.",
                "अपनी जानकारी भरें — सीधे GavRan Farm WhatsApp पर संदेश खुलेगा।",
                "Fill in your details to send an inquiry directly to GavRan Farm on WhatsApp.",
              )}
            </DialogDescription>
          </DialogHeader>

          {sent ? (
            <div className="grid gap-4 py-3 text-center">
              <CheckCircle2 className="mx-auto size-10 text-[#F2C45A]" />
              <p className="text-sm font-semibold text-[#FAF8F2]">
                {l(
                  "तुमची ऑर्डर चौकशी तयार आहे! WhatsApp उघडले नसेल तर खालील बटनावर क्लिक करा.",
                  "आपकी पूछताछ तैयार है! यदि WhatsApp नहीं खुला हो तो नीचे क्लिक करें।",
                  "Your inquiry is ready! If WhatsApp didn't open automatically, tap below.",
                )}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setInquiryOpen(false)}
                  className="border-white/20 bg-transparent text-[#FAF8F2]"
                >
                  {l("बंद करा", "बंद करें", "Close")}
                </Button>
                <Button asChild className="bg-[#22A85A] font-bold text-white">
                  <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleInquiry} className="grid gap-3">
              <label className="grid gap-1">
                <span className="text-xs font-bold text-[#F5F2E9]/90">
                  {l("तुमचे नाव", "आपका नाम", "Your Name")}
                </span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={l("उदा. रमेश पाटील", "उदा. रमेश पाटील", "e.g. Ramesh Patil")}
                  className="h-11 rounded-xl border border-white/20 bg-[#0C261D] px-3 text-sm text-[#FAF8F2] outline-none focus:border-[#F2C45A]"
                />
              </label>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-[#F5F2E9]/90">
                    {l("मोबाईल क्रमांक", "मोबाइल नंबर", "Mobile Number")}
                  </span>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="h-11 rounded-xl border border-white/20 bg-[#0C261D] px-3 text-sm text-[#FAF8F2] outline-none focus:border-[#F2C45A]"
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-bold text-[#F5F2E9]/90">
                    {l("गाव / तालुका", "गाँव / शहर", "Village / City")}
                  </span>
                  <input
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder={l("उदा. पाटण, सातारा", "उदा. पाटण, सतारा", "e.g. Patan, Satara")}
                    className="h-11 rounded-xl border border-white/20 bg-[#0C261D] px-3 text-sm text-[#FAF8F2] outline-none focus:border-[#F2C45A]"
                  />
                </label>
              </div>

              <label className="grid gap-1">
                <span className="text-xs font-bold text-[#F5F2E9]/90">
                  {l("कशाबद्दल चौकशी?", "किस बारे में पूछताछ?", "Product / Service")}
                </span>
                <select
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  className="h-11 rounded-xl border border-white/20 bg-[#0C261D] px-3 text-sm text-[#FAF8F2] outline-none focus:border-[#F2C45A]"
                >
                  <option value="गावरान कोंबडीपालन eBook (₹99)">गावरान कोंबडीपालन eBook (₹99)</option>
                  <option value="फार्म स्मार्ट ट्रॅकर PRO (₹99 / ₹799)">
                    फार्म स्मार्ट ट्रॅकर PRO (₹99 / ₹799)
                  </option>
                  <option value="थेट फार्म उत्पादने (अंडी / पिल्ले / कोंबड्या)">
                    थेट फार्म उत्पादने (अंडी / पिल्ले / कोंबड्या)
                  </option>
                </select>
              </label>

              <label className="grid gap-1">
                <span className="text-xs font-bold text-[#F5F2E9]/90">
                  {l("संदेश (ऐच्छिक)", "संदेश (वैकल्पिक)", "Note (Optional)")}
                </span>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={l(
                    "संख्या किंवा प्रश्न लिहा...",
                    "मात्रा या प्रश्न लिखें...",
                    "Quantity or questions...",
                  )}
                  className="rounded-xl border border-white/20 bg-[#0C261D] p-3 text-sm text-[#FAF8F2] outline-none focus:border-[#F2C45A]"
                />
              </label>

              <Button
                type="submit"
                size="lg"
                className="mt-1 bg-[#F2C45A] font-extrabold text-[#0C261D] hover:brightness-95"
              >
                <MessageCircle className="size-4" />
                <span>{l("WhatsApp वर चौकशी पाठवा", "WhatsApp पर भेजें", "Send on WhatsApp")}</span>
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
