import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Crown,
  Egg,
  FileSpreadsheet,
  HandCoins,
  HelpCircle,
  Layers,
  LogIn,
  Plus,
  Sparkles,
  Syringe,
  Wallet,
  Wheat,
} from "lucide-react";
import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useSyncState } from "@/lib/farm/cloud-sync";
import { type Lang, useLang, useTranslationReady } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "GavRan Farm वापरकर्ता मार्गदर्शिका: अंडी उत्पादन, खाद्य साठा, उधारी, लसीकरण, Demo Mode आणि PRO अहवाल कसे वापरावेत ते शिका.";

export const Route = createFileRoute("/guide")({
  head: () => ({
    meta: [
      { title: "वापरकर्ता मार्गदर्शिका | GavRan Farm" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "वापरकर्ता मार्गदर्शिका | GavRan Farm" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GuidePage,
});

type LText = { mr: string; hi: string; en: string };

function pick(lang: Lang, text: LText): string {
  return lang === "hi" ? text.hi : lang === "en" ? text.en : text.mr;
}

const START_STEPS: Array<{
  num: string;
  icon: typeof LogIn;
  title: LText;
  desc: LText;
  to: string;
  cta: LText;
}> = [
  {
    num: "01",
    icon: LogIn,
    title: {
      mr: "खाते उघडा (लॉगिन)",
      hi: "खाता खोलें (लॉगिन)",
      en: "Open Account (Login)",
    },
    desc: {
      mr: "तुमच्या मोबाईलमधील Gmail आयडीने एका क्लिकवर सुरक्षित लॉगिन करा. वेगळा पासवर्ड लक्षात ठेवण्याची गरज नाही.",
      hi: "अपने मोबाइल के Gmail आईडी से एक क्लिक में सुरक्षित लॉगिन करें। अलग पासवर्ड याद रखने की जरूरत नहीं है।",
      en: "Sign in securely in one tap with your mobile Gmail ID. No need to remember an extra password.",
    },
    to: "/plans",
    cta: {
      mr: "माझे खाते व प्लॅन",
      hi: "मेरा खाता व प्लान",
      en: "My Account & Plans",
    },
  },
  {
    num: "02",
    icon: Sparkles,
    title: {
      mr: "सराव मोड वापरा (Demo Mode)",
      hi: "प्रैक्टिस मोड का उपयोग करें (Demo Mode)",
      en: "Use Practice Mode (Demo Mode)",
    },
    desc: {
      mr: "खऱ्या नोंदी करण्याआधी 'नमुना माहिती' (Demo Mode) चालू करून अंडी, विक्री आणि खर्च कसा भरायचा याचा सराव करा.",
      hi: "असली एंट्री करने से पहले 'नमूना डेटा' (Demo Mode) चालू करके अंडे, बिक्री और खर्च भरने का अभ्यास करें।",
      en: "Before entering real records, turn on Demo Mode sample data to practice logging eggs, sales, and expenses.",
    },
    to: "/demo",
    cta: {
      mr: "Demo Mode सुरू करा",
      hi: "Demo Mode शुरू करें",
      en: "Try Demo Mode",
    },
  },
  {
    num: "03",
    icon: Layers,
    title: {
      mr: "तुमचा फार्म सुरू करा",
      hi: "अपना फार्म शुरू करें",
      en: "Start Your Farm",
    },
    desc: {
      mr: "सराव झाल्यावर 'माझ्या बॅचेस' मध्ये जाऊन तुमच्याकडील कोंबड्यांची संख्या व तारीख भरा आणि रोजच्या नोंदी सुरू करा.",
      hi: "अभ्यास के बाद 'मेरे बैच' में जाकर अपनी मुर्गियों की संख्या और तारीख भरें और रोज की एंट्री शुरू करें।",
      en: "Once ready, go to 'My Batches', enter your bird count and start date, and begin daily tracking.",
    },
    to: "/batches",
    cta: {
      mr: "बॅचेस उघडा",
      hi: "बैच खोलें",
      en: "Open Batches",
    },
  },
];

type GuideTab = {
  id: string;
  shortLabel: LText;
  title: LText;
  icon: typeof Layers;
  whereToGo: LText;
  whatToFill: LText;
  thirdHeading: LText;
  thirdBody: LText;
  primaryTo: string;
  primaryLabel: LText;
  secondaryTo?: string;
  secondaryLabel?: LText;
};

const GUIDE_TABS: GuideTab[] = [
  {
    id: "batches",
    shortLabel: {
      mr: "अ. बॅच व पक्षी",
      hi: "अ. बैच और पक्षी",
      en: "A. Batches & Birds",
    },
    title: {
      mr: "अ. बॅच आणि पक्षी व्यवस्थापन (फार्म)",
      hi: "अ. बैच और पक्षी प्रबंधन (फार्म)",
      en: "A. Batch & Bird Management (Farm)",
    },
    icon: Layers,
    whereToGo: {
      mr: "मुख्य पान ➔ माझ्या बॅचेस ➔ + नवीन बॅच जोडा",
      hi: "मुख्य पेज ➔ मेरे बैच ➔ + नया बैच जोड़ें",
      en: "Home ➔ My Batches ➔ + Add New Batch",
    },
    whatToFill: {
      mr: "बॅचचे नाव (उदा. बॅच क्र. १ - गावरान), पक्ष्यांची संख्या, जात आणि बॅच सुरू केल्याची तारीख.",
      hi: "बैच का नाम (उदा. बैच क्र. 1 - गावरान), पक्षियों की संख्या, नस्ल और बैच शुरू करने की तारीख।",
      en: "Batch name (e.g., Batch No. 1 - Gavran), bird count, breed, and batch start date.",
    },
    thirdHeading: {
      mr: "फायदा",
      hi: "फायदा",
      en: "Benefit",
    },
    thirdBody: {
      mr: "पिल्लांच्या वयानुसार पुढील लसीकरणाची (Vaccination) तारीख ॲपमध्ये आपोआप तयार होते आणि वेळेवर आठवण (Reminder) मिळते.",
      hi: "चूजों की उम्र के अनुसार अगले टीकाकरण (Vaccination) की तारीख ऐप में अपने आप बनती है और समय पर याद दिलाया जाता है।",
      en: "Next vaccination dates are generated automatically based on chick age with timely reminders inside the app.",
    },
    primaryTo: "/batches",
    primaryLabel: {
      mr: "माझ्या बॅचेस उघडा",
      hi: "मेरे बैच खोलें",
      en: "Open My Batches",
    },
  },
  {
    id: "daily",
    shortLabel: {
      mr: "ब. रोजची नोंद",
      hi: "ब. रोज की एंट्री",
      en: "B. Daily & Feed Log",
    },
    title: {
      mr: "ब. रोजचे काम आणि अंडी-खाद्य नोंद",
      hi: "ब. रोज का काम और अंडा-दाना एंट्री",
      en: "B. Daily Tasks & Egg-Feed Entry",
    },
    icon: Egg,
    whereToGo: {
      mr: "मुख्य पान ➔ एका क्लिकमध्ये नोंद",
      hi: "मुख्य पेज ➔ एक क्लिक में एंट्री",
      en: "Home ➔ One-Click Entry",
    },
    whatToFill: {
      mr: "अंडी व मरतूक (आज गोळा झालेली एकूण अंडी आणि दगावलेले पक्षी) आणि खाद्य वापर (आज दिलेले खाद्य किलोमध्ये; गोदाम साठ्यातून आपोआप वजा होते).",
      hi: "अंडे और मृत्यु (आज इकट्ठा हुए कुल अंडे और मृत पक्षी) और दाना उपयोग (आज दिया गया दाना किलो में; गोदाम स्टॉक से अपने आप घटता है)।",
      en: "Eggs & Mortality (total eggs collected and birds lost today) and Feed Used (feed given in kg; automatically deducted from store stock).",
    },
    thirdHeading: {
      mr: "खास टीप",
      hi: "खास टिप",
      en: "Helpful Tip",
    },
    thirdBody: {
      mr: "दिवसातून कधीही नवीन अंडी गोळा केल्यास ती पुन्हा नोंदवता येतात, एकूण बेरीज आपोआप अपडेट होते.",
      hi: "दिन में कभी भी नए अंडे इकट्ठा होने पर आप फिर से एंट्री कर सकते हैं, कुल जोड़ अपने आप अपडेट होता है।",
      en: "Whenever you collect more eggs later in the day, log them anytime — the daily total updates automatically.",
    },
    primaryTo: "/entry",
    primaryLabel: {
      mr: "रोजची नोंद उघडा",
      hi: "रोज की एंट्री खोलें",
      en: "Open Daily Entry",
    },
    secondaryTo: "/feed-health",
    secondaryLabel: {
      mr: "खाद्य व लसीकरण पहा",
      hi: "दाना व टीकाकरण देखें",
      en: "View Feed & Health",
    },
  },
  {
    id: "money",
    shortLabel: {
      mr: "क. विक्री व उधारी",
      hi: "क. बिक्री और उधार",
      en: "C. Sales & Credit",
    },
    title: {
      mr: "क. विक्री, खर्च आणि उधारीचा हिशोब (पैसे)",
      hi: "क. बिक्री, खर्च और उधार का हिसाब (पैसे)",
      en: "C. Sales, Expenses & Credit Ledger (Money)",
    },
    icon: Wallet,
    whereToGo: {
      mr: "मुख्य पान ➔ विक्री किंवा खर्च",
      hi: "मुख्य पेज ➔ बिक्री या खर्च",
      en: "Home ➔ Sales or Expense",
    },
    whatToFill: {
      mr: "विक्री (ग्राहकाला दिलेली अंडी/पक्षी, दर आणि रोख/UPI रक्कम; अर्धे पैसे दिल्यास उरलेली रक्कम आपोआप 'ग्राहकांकडून येणे' या उधारी खात्यात जमा होते) आणि खर्च (खाद्य खरेदी, औषधे, वीजबिल, मजुरी).",
      hi: "बिक्री (ग्राहक को दिए गए अंडे/पक्षी, दर और नकद/UPI राशि; आधे पैसे मिलने पर बाकी रकम अपने आप 'ग्राहक उधारी' खाते में जुड़ जाती है) और खर्च (दाना खरीद, दवाइयां, बिजली बिल, मजदूरी)।",
      en: "Sales (eggs/birds sold, rate, and cash/UPI paid; any unpaid balance automatically posts to Customer Receivables) and Expenses (feed purchase, medicine, electricity, labor).",
    },
    thirdHeading: {
      mr: "फायदा",
      hi: "फायदा",
      en: "Benefit",
    },
    thirdBody: {
      mr: "दिवसाअखेर निव्वळ नफा किंवा तोटा मुख्य स्क्रीनवर लगेच दिसतो.",
      hi: "दिन के अंत में शुद्ध लाभ या हानि मुख्य स्क्रीन पर तुरंत दिखती है।",
      en: "At the end of the day, your net profit or loss is visible immediately on the main screen.",
    },
    primaryTo: "/accounts",
    primaryLabel: {
      mr: "हिशोब पहा",
      hi: "हिसाब देखें",
      en: "View Accounts",
    },
    secondaryTo: "/credits",
    secondaryLabel: {
      mr: "ग्राहक / उधारी पहा",
      hi: "ग्राहक / उधार देखें",
      en: "View Customer Credit",
    },
  },
  {
    id: "pro",
    shortLabel: {
      mr: "ड. PRO व अहवाल",
      hi: "ड. PRO और रिपोर्ट",
      en: "D. PRO & Reports",
    },
    title: {
      mr: "ड. व्यवसाय PRO आणि अहवाल (Reports)",
      hi: "ड. व्यवसाय PRO और रिपोर्ट (Reports)",
      en: "D. Business PRO & Reports",
    },
    icon: Crown,
    whereToGo: {
      mr: "मेनू ➔ व्यवसाय PRO किंवा मासिक अहवाल",
      hi: "मेनू ➔ व्यवसाय PRO या मासिक रिपोर्ट",
      en: "Menu ➔ Business PRO or Monthly Reports",
    },
    whatToFill: {
      mr: "ग्राहकांना देण्यासाठी डिजिटल बिल (POS पावती), महिनाभराचा हिशोब PDF किंवा Excel स्वरूपात डाउनलोड सुविधा.",
      hi: "ग्राहकों को देने के लिए डिजिटल बिल (POS रसीद), पूरे महीने का हिसाब PDF या Excel फॉर्मेट में डाउनलोड करने की सुविधा।",
      en: "Digital POS bills/receipts for customers and one-tap PDF or Excel downloads of your monthly farm accounts.",
    },
    thirdHeading: {
      mr: "प्लॅन माहिती",
      hi: "प्लान जानकारी",
      en: "Plan Details",
    },
    thirdBody: {
      mr: "नवीन वापरकर्त्यांसाठी मोफत (Free) आणि सराव सुविधा उपलब्ध आहे. पूर्ण व्यवसाय फिचर्ससाठी मासिक (₹९९) किंवा वार्षिक (₹७९९ + मोफत ई-बुक) PRO प्लॅन निवडता येतो.",
      hi: "नए उपयोगकर्ताओं के लिए मुफ्त (Free) और अभ्यास सुविधा उपलब्ध है। पूरे बिजनेस फीचर्स के लिए मासिक (₹99) या वार्षिक (₹799 + मुफ्त ई-बुक) PRO प्लान चुना जा सकता है।",
      en: "Free starter & practice mode are available for new farmers. For full business features, choose Monthly (₹99) or Yearly (₹799 + Free E-Book) PRO.",
    },
    primaryTo: "/plans",
    primaryLabel: {
      mr: "PRO प्लॅन्स पहा",
      hi: "PRO प्लान देखें",
      en: "View Plans",
    },
    secondaryTo: "/monthly",
    secondaryLabel: {
      mr: "मासिक अहवाल पहा",
      hi: "मासिक रिपोर्ट देखें",
      en: "Monthly Reports",
    },
  },
];

const DAILY_WORKFLOW_STEPS: Array<{
  stepNum: string;
  icon: typeof Egg;
  label: LText;
  headline: LText;
  effect: LText;
  tone: string;
  iconBg: string;
}> = [
  {
    stepNum: "1",
    icon: Egg,
    label: {
      mr: "सकाळची नोंद",
      hi: "सुबह की एंट्री",
      en: "Morning Collection",
    },
    headline: {
      mr: "२५० अंडी गोळा झाली",
      hi: "250 अंडे इकट्ठा हुए",
      en: "250 Eggs collected",
    },
    effect: {
      mr: "अंडी साठा +२५० ने वाढला",
      hi: "अंडा स्टॉक +250 से बढ़ा",
      en: "Egg stock increased by +250",
    },
    tone: "border-amber-200/90 bg-amber-50/60",
    iconBg: "bg-amber-100 text-amber-800",
  },
  {
    stepNum: "2",
    icon: Wheat,
    label: {
      mr: "खाद्य वापर",
      hi: "दाना उपयोग",
      en: "Feed Used",
    },
    headline: {
      mr: "१५ किलो खाद्य वापरले",
      hi: "15 किलो दाना उपयोग हुआ",
      en: "15 kg feed used",
    },
    effect: {
      mr: "गोदामातील खाद्य साठा १५ किलोने कमी झाला",
      hi: "गोदाम का दाना स्टॉक 15 किलो कम हुआ",
      en: "Store feed stock reduced by 15 kg",
    },
    tone: "border-emerald-200/90 bg-emerald-50/60",
    iconBg: "bg-emerald-100 text-emerald-800",
  },
  {
    stepNum: "3",
    icon: HandCoins,
    label: {
      mr: "विक्री व उधारी",
      hi: "बिक्री और उधार",
      en: "Sales & Credit",
    },
    headline: {
      mr: "२०० अंडी ₹७ दराने विकली (एकूण ₹१,४००)",
      hi: "200 अंडे ₹7 की दर से बेचे (कुल ₹1,400)",
      en: "200 eggs sold at ₹7 each (Total ₹1,400)",
    },
    effect: {
      mr: "ग्राहकाने ₹१,००० रोख दिले व ₹४०० बाकी ठेवले.",
      hi: "ग्राहक ने ₹1,000 नकद दिए और ₹400 बाकी रखे।",
      en: "Customer paid ₹1,000 cash and kept ₹400 pending.",
    },
    tone: "border-sky-200/90 bg-sky-50/60",
    iconBg: "bg-sky-100 text-sky-800",
  },
];

const FAQS: Array<{ q: LText; a: LText }> = [
  {
    q: {
      mr: "फार्मवर रेंज किंवा इंटरनेट नसेल तर ॲप चालते का?",
      hi: "अगर फार्म पर नेटवर्क या इंटरनेट न हो तो क्या ऐप चलता है?",
      en: "Does the app work if there is weak signal or no internet at the farm?",
    },
    a: {
      mr: "ॲप उघडण्यासाठी आणि डेटा सुरक्षित सेव्ह (Sync) करण्यासाठी इंटरनेट आवश्यक आहे. नेटवर्क आल्यावर तुमच्या सर्व नोंदी तुमच्या Google खात्यात सुरक्षित राहतात.",
      hi: "ऐप खोलने और डेटा को सुरक्षित सेव (Sync) करने के लिए इंटरनेट आवश्यक है। नेटवर्क आने पर आपकी सभी एंट्री आपके Google खाते में सुरक्षित रहती हैं।",
      en: "Internet is needed to open and sync your data safely. Once back online, all your records remain securely backed up in your Google account.",
    },
  },
  {
    q: {
      mr: "माझा फोन हरवला किंवा बदलला तर माझा जुना हिशोब मिळेल का?",
      hi: "अगर मेरा फोन खो जाए या बदलूं तो क्या पुराना हिसाब वापस मिलेगा?",
      en: "If I lose or change my phone, will I get my old records back?",
    },
    a: {
      mr: "होय, नक्कीच! नवीन फोनमध्ये त्याच मुख्य Gmail आयडीने लॉगिन केल्यास तुमचा सर्व जुना डेटा, बॅचेस आणि उधारी हिशोब जसाच्या तसा परत दिसेल.",
      hi: "हाँ, बिल्कुल! नए फोन में उसी मुख्य Gmail आईडी से लॉगिन करने पर आपका पूरा पुराना डेटा, बैच और उधार हिसाब वैसा ही वापस दिख जाएगा।",
      en: "Yes, definitely! Signing in with the same primary Gmail ID on your new phone restores all your batches, records, and credit balances.",
    },
  },
  {
    q: {
      mr: "चुकून चुकीचा आकडा भरला गेला तर दुरुस्त करता येतो का?",
      hi: "अगर गलती से गलत संख्या भर दी जाए तो क्या उसे सुधारा जा सकता है?",
      en: "Can I fix a wrong number if I enter it by mistake?",
    },
    a: {
      mr: "होय, 'सर्व नोंदी' किंवा 'हिशोब' विभागात जाऊन तुम्ही कोणतीही जुनी नोंद कधीही बदलू (Edit) किंवा काढून (Delete) टाकू शकता.",
      hi: "हाँ, 'सभी एंट्री' या 'हिसाब' सेक्शन में जाकर आप किसी भी पुरानी एंट्री को कभी भी बदल (Edit) या हटा (Delete) सकते हैं।",
      en: "Yes, go to 'All Entries' or 'Accounts' anytime to edit or delete any previous record.",
    },
  },
];

function GuidePage() {
  useTranslationReady();
  const lang = useLang();
  const sync = useSyncState();
  const isSignedIn = sync.status !== "signed-out";
  const [activeTabId, setActiveTabId] = useState<string>(GUIDE_TABS[0]!.id);
  const activeTab = GUIDE_TABS.find((t) => t.id === activeTabId) ?? GUIDE_TABS[0]!;
  const ActiveIcon = activeTab.icon;

  return (
    <div data-no-translate className="mx-auto grid w-full max-w-6xl gap-6 pb-8 sm:gap-8">
      {/* 1. HERO SECTION */}
      <section className="overflow-hidden rounded-3xl border border-[#1E382B] bg-gradient-to-br from-[#0C261D] via-[#133B2E] to-[#174636] p-5 text-white shadow-card sm:p-8 lg:p-10">
        <div className="grid items-stretch gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-8">
          <div className="flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="text-xs font-bold text-[#F2C45A]">
                GavRan Farm ·{" "}
                {pick(lang, {
                  mr: "वापरकर्ता मार्गदर्शिका",
                  hi: "उपयोगकर्ता मार्गदर्शिका",
                  en: "User Guide",
                })}
              </div>
              <h1 className="max-w-2xl font-display text-2xl font-extrabold leading-tight text-white [text-wrap:balance] sm:text-3xl lg:text-4xl">
                {pick(lang, {
                  mr: "तुमचा पोल्ट्री फार्म आता तुमच्या खिशात — GavRan Farm मार्गदर्शक",
                  hi: "आपका पोल्ट्री फार्म अब आपकी जेब में — GavRan Farm गाइड",
                  en: "Your Poultry Farm in Your Pocket — GavRan Farm Guide",
                })}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-[#E3ECE7] sm:text-base">
                {pick(lang, {
                  mr: "वही-पेनचा हिशोब आता विसरा! अंडी उत्पादन, खाद्य साठा, उधारी आणि लसीकरण या सर्व नोंदी अगदी सोप्या मराठीत कशा ठेवायच्या ते येथे शिका.",
                  hi: "कॉपी-पेन का हिसाब अब भूल जाइए! अंडा उत्पादन, दाना स्टॉक, उधार और टीकाकरण की सभी एंट्री आसान भाषा में कैसे रखें, यहाँ सीखें।",
                  en: "Forget paper notebooks! Learn how to track egg production, feed stock, customer credit, and vaccinations effortlessly in GavRan Farm.",
                })}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                asChild
                size="lg"
                className="min-h-[46px] rounded-xl bg-[#F2C45A] px-5 font-extrabold text-[#0C261D] shadow-sm hover:bg-[#f6cf73]"
              >
                <Link to="/demo">
                  <Sparkles className="size-4 shrink-0" aria-hidden="true" />
                  <span>
                    {pick(lang, {
                      mr: "प्रत्यक्ष सराव करा (Demo Mode)",
                      hi: "प्रत्यक्ष अभ्यास करें (Demo Mode)",
                      en: "Practice Live (Demo Mode)",
                    })}
                  </span>
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="min-h-[46px] rounded-xl border-white/25 bg-white/10 px-5 font-extrabold text-white hover:bg-white/20 hover:text-white"
              >
                <Link to="/batches">
                  <Plus className="size-4 shrink-0 text-[#F2C45A]" aria-hidden="true" />
                  <span>
                    {pick(lang, {
                      mr: "पहिली बॅच जोडा",
                      hi: "पहला बैच जोड़ें",
                      en: "Add First Batch",
                    })}
                  </span>
                </Link>
              </Button>
            </div>
          </div>

          {/* Visual Preview Card showing GavRan Farm App Summary Stats */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-[#0A2018]/90 p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <div className="text-xs font-bold text-[#F2C45A]">
                  {pick(lang, {
                    mr: "ॲप डॅशबोर्ड झलक",
                    hi: "ऐप डैशबोर्ड झलक",
                    en: "App Dashboard Preview",
                  })}
                </div>
                <div className="mt-0.5 font-display text-sm font-extrabold text-white">
                  {pick(lang, {
                    mr: "आजचा फार्म आढावा",
                    hi: "आज का फार्म सारांश",
                    en: "Today's Farm Summary",
                  })}
                </div>
              </div>
              <BarChart3 className="size-5 shrink-0 text-[#F2C45A]" aria-hidden="true" />
            </div>

            <div className="my-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#133B2E]/75 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-amber-400/20 text-[#F2C45A]">
                    <Egg className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold text-white/90">
                    {pick(lang, {
                      mr: "आजची अंडी",
                      hi: "आज के अंडे",
                      en: "Eggs Today",
                    })}
                  </span>
                </div>
                <span className="font-display text-lg font-extrabold text-[#F2C45A] tabular-nums">
                  {pick(lang, { mr: "२५० अंडी", hi: "250 अंडे", en: "250 Eggs" })}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#133B2E]/75 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-400/20 text-emerald-300">
                    <Wallet className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold text-white/90">
                    {pick(lang, {
                      mr: "एकूण विक्री",
                      hi: "कुल बिक्री",
                      en: "Total Sales",
                    })}
                  </span>
                </div>
                <span className="font-display text-lg font-extrabold text-white tabular-nums">
                  {pick(lang, { mr: "₹१,४००", hi: "₹1,400", en: "₹1,400" })}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#133B2E]/75 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-sky-400/20 text-sky-300">
                    <HandCoins className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold text-white/90">
                    {pick(lang, {
                      mr: "येणे बाकी (उधारी)",
                      hi: "बाकी बकाया (उधार)",
                      en: "Pending Credit",
                    })}
                  </span>
                </div>
                <span className="font-display text-lg font-extrabold text-amber-200 tabular-nums">
                  {pick(lang, { mr: "₹४००", hi: "₹400", en: "₹400" })}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-white/80">
              <span>
                {pick(lang, {
                  mr: "लसीकरण आठवण व साठा आपोआप तयार",
                  hi: "टीकाकरण रिमाइंडर व स्टॉक अपने आप तैयार",
                  en: "Auto vaccine alerts & live stock",
                })}
              </span>
              <Syringe className="size-4 shrink-0 text-[#F2C45A]" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW TO START (3-STEP HORIZONTAL TIMELINE / STEPPER) */}
      <section className="rounded-3xl border border-card-line bg-card p-5 shadow-card sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#133B2E] sm:text-2xl">
              {pick(lang, {
                mr: "सुरुवात कशी करावी? (३ सोप्या पायऱ्या)",
                hi: "शुरुआत कैसे करें? (3 आसान कदम)",
                en: "How to Start (3 Simple Steps)",
              })}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {pick(lang, {
                mr: "लॉगिनपासून रोजच्या नोंदींपर्यंत ५ मिनिटांत फार्म सेट करा",
                hi: "लॉगिन से लेकर रोज की एंट्री तक 5 मिनट में फार्म सेट करें",
                en: "Go from sign-in to daily farm tracking in 5 minutes",
              })}
            </p>
          </div>
        </div>

        <ol className="relative mt-6 grid gap-4 md:grid-cols-3 md:gap-5">
          {START_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <li
                key={step.num}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-card-line bg-background p-4 sm:p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#133B2E] font-display text-sm font-extrabold text-[#F2C45A] tabular-nums">
                      {step.num}
                    </span>
                    <Icon className="size-5 shrink-0 text-[#133B2E]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-display text-base font-extrabold text-[#133B2E] sm:text-lg">
                    {pick(lang, step.title)}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {pick(lang, step.desc)}
                  </p>
                </div>

                {step.num === "01" && isSignedIn ? (
                  <Link
                    to="/plans"
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-extrabold text-success hover:underline"
                  >
                    <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {pick(lang, {
                        mr: "खाते सक्रिय आहे · माझे खाते व प्लॅन",
                        hi: "खाता सक्रिय है · मेरा खाता व प्लान",
                        en: "Account active · My Account & Plans",
                      })}
                    </span>
                  </Link>
                ) : (
                  <Link
                    to={step.to}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-extrabold text-[#133B2E] hover:text-[#946307] hover:underline"
                  >
                    <span>{pick(lang, step.cta)}</span>
                    <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {/* 3. COMPLETE GUIDE (4 INTERACTIVE TABS MATCHING MAIN APP MENU) */}
      <section className="rounded-3xl border border-card-line bg-card p-5 shadow-card sm:p-7">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#133B2E] sm:text-2xl">
            {pick(lang, {
              mr: "संपूर्ण मार्गदर्शक (ॲप मेनू प्रमाणे ४ विभाग)",
              hi: "संपूर्ण गाइड (ऐप मेनू के अनुसार 4 भाग)",
              en: "Complete Guide (4 Sections Matching App Menu)",
            })}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {pick(lang, {
              mr: "प्रत्येक टॅबवर क्लिक करून कुठे जायचे, काय भरायचे आणि त्याचा फायदा पहा",
              hi: "हर टैब पर क्लिक करके देखें कि कहाँ जाना है, क्या भरना है और इसका क्या फायदा है",
              en: "Click each tab to see where to go, what to enter, and the key benefit",
            })}
          </p>
        </div>

        {/* 4 Interactive Tabs */}
        <div
          role="tablist"
          aria-label={pick(lang, {
            mr: "मार्गदर्शक विभाग",
            hi: "गाइड विभाग",
            en: "Guide Sections",
          })}
          className="mt-5 grid grid-cols-1 gap-2 rounded-2xl border border-card-line bg-background p-1.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {GUIDE_TABS.map((tab) => {
            const TabIcon = tab.icon;
            const selected = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTabId(tab.id)}
                className={cn(
                  "flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-center text-xs font-extrabold transition-colors sm:text-sm",
                  selected
                    ? "bg-[#133B2E] text-[#F2C45A] shadow-sm"
                    : "text-[#133B2E]/85 hover:bg-card hover:text-[#133B2E]",
                )}
              >
                <TabIcon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{pick(lang, tab.shortLabel)}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Content Panel */}
        <article
          role="tabpanel"
          className="mt-4 rounded-2xl border border-card-line bg-background p-4 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-card-line pb-4">
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#133B2E] text-[#F2C45A]">
                <ActiveIcon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-lg font-extrabold text-[#133B2E] sm:text-xl">
                {pick(lang, activeTab.title)}
              </h3>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-card-line bg-card p-4">
              <div className="text-xs font-extrabold text-[#946307]">
                {pick(lang, {
                  mr: "कुठे जायचे",
                  hi: "कहाँ जाएं",
                  en: "Where to Go",
                })}
              </div>
              <p className="mt-2 text-sm font-bold leading-relaxed text-[#133B2E]">
                {pick(lang, activeTab.whereToGo)}
              </p>
            </div>

            <div className="rounded-xl border border-card-line bg-card p-4">
              <div className="text-xs font-extrabold text-[#13543B]">
                {pick(lang, {
                  mr: activeTab.id === "pro" ? "काय मिळते" : "काय भरायचे",
                  hi: activeTab.id === "pro" ? "क्या मिलता है" : "क्या भरें",
                  en: activeTab.id === "pro" ? "What You Get" : "What to Fill",
                })}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-foreground">
                {pick(lang, activeTab.whatToFill)}
              </p>
            </div>

            <div className="rounded-xl border border-[#E6C574]/70 bg-[#FDF7E6] p-4">
              <div className="text-xs font-extrabold text-[#7A530B]">
                {pick(lang, activeTab.thirdHeading)}
              </div>
              <p className="mt-2 text-sm font-medium leading-relaxed text-[#573A06]">
                {pick(lang, activeTab.thirdBody)}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              asChild
              size="lg"
              className="min-h-[44px] rounded-xl bg-[#133B2E] font-extrabold text-white hover:bg-[#0D2920]"
            >
              <Link to={activeTab.primaryTo}>
                <span>{pick(lang, activeTab.primaryLabel)}</span>
                <ArrowRight className="size-4 shrink-0 text-[#F2C45A]" aria-hidden="true" />
              </Link>
            </Button>

            {activeTab.secondaryTo && activeTab.secondaryLabel ? (
              <Button
                asChild
                variant="outline"
                size="lg"
                className="min-h-[44px] rounded-xl border-card-line bg-card font-bold text-[#133B2E] hover:bg-tint-green"
              >
                <Link to={activeTab.secondaryTo}>
                  <span>{pick(lang, activeTab.secondaryLabel)}</span>
                </Link>
              </Button>
            ) : null}
          </div>
        </article>
      </section>

      {/* 4. REAL-WORLD DAILY EXAMPLE CARD ("एका दिवसाचे जिवंत उदाहरण") */}
      <section className="rounded-3xl border border-card-line bg-card p-5 shadow-card sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#133B2E] sm:text-2xl">
              {pick(lang, {
                mr: "एका दिवसाचे जिवंत उदाहरण",
                hi: "एक दिन का जीवंत उदाहरण",
                en: "Real-World Daily Example",
              })}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {pick(lang, {
                mr: "रोजच्या ३ नोंदींमधून डॅशबोर्डवर हिशोब आपोआप कसा जुळतो ते पहा",
                hi: "रोज की 3 एंट्री से डैशबोर्ड पर हिसाब अपने आप कैसे जुड़ता है, देखें",
                en: "See how 3 quick daily entries automatically balance your dashboard",
              })}
            </p>
          </div>
          <ClipboardCheck className="size-6 shrink-0 text-[#946307]" aria-hidden="true" />
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {DAILY_WORKFLOW_STEPS.map((item) => {
            const StepIcon = item.icon;
            return (
              <div
                key={item.stepNum}
                className={cn(
                  "flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:p-5",
                  item.tone,
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#133B2E] tabular-nums">
                    {item.stepNum}. {pick(lang, item.label)}
                  </span>
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-xl",
                      item.iconBg,
                    )}
                  >
                    <StepIcon className="size-4.5" aria-hidden="true" />
                  </span>
                </div>
                <div>
                  <div className="font-display text-base font-extrabold leading-snug text-[#133B2E] tabular-nums sm:text-lg">
                    {pick(lang, item.headline)}
                  </div>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-[#3C4B43] sm:text-sm">
                    {pick(lang, item.effect)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Highlighted Result Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1E382B] bg-[#133B2E] px-4 py-3.5 text-white sm:px-5">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="size-5 shrink-0 text-[#F2C45A]" aria-hidden="true" />
            <span className="text-sm font-extrabold leading-snug tabular-nums sm:text-base">
              {pick(lang, {
                mr: "दिवसाअखेर डॅशबोर्डवर दिसणारा निकाल: ५० अंडी शिल्लक • ₹१,००० रोख जमा • ₹४०० येणे बाकी",
                hi: "दिन के अंत में डैशबोर्ड पर दिखने वाला नतीजा: 50 अंडे शेष • ₹1,000 नकद जमा • ₹400 बकाया बाकी",
                en: "End-of-Day Dashboard Result: 50 Eggs Left • ₹1,000 Cash Collected • ₹400 Pending Credit",
              })}
            </span>
          </div>
          <Link
            to="/demo"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-[#F2C45A] hover:underline sm:text-sm"
          >
            <span>
              {pick(lang, {
                mr: "डेमोमध्ये करून पहा",
                hi: "डेमो में करके देखें",
                en: "Try in Demo",
              })}
            </span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 5. FAQ SECTION ("शेतकऱ्यांचे नेहमीचे प्रश्न") */}
      <section className="rounded-3xl border border-card-line bg-card p-5 shadow-card sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#133B2E] sm:text-2xl">
              {pick(lang, {
                mr: "शेतकऱ्यांचे नेहमीचे प्रश्न",
                hi: "किसानों के सामान्य सवाल",
                en: "Frequently Asked Questions",
              })}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {pick(lang, {
                mr: "GavRan Farm वापरताना पडणाऱ्या सामान्य प्रश्नांची उत्तरे",
                hi: "GavRan Farm उपयोग करते समय पूछे जाने वाले सामान्य सवालों के जवाब",
                en: "Quick answers to common questions from poultry farmers",
              })}
            </p>
          </div>
          <HelpCircle className="size-6 shrink-0 text-[#133B2E]" aria-hidden="true" />
        </div>

        <Accordion type="single" collapsible className="mt-4 w-full divide-y divide-card-line">
          {FAQS.map((item, idx) => (
            <AccordionItem key={item.q.mr} value={`faq-${idx}`} className="border-b-0">
              <AccordionTrigger className="min-h-[48px] py-3.5 text-left text-sm font-extrabold text-[#133B2E] hover:text-[#946307] hover:no-underline sm:text-base">
                {pick(lang, item.q)}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {pick(lang, item.a)}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Bottom Action Bar */}
      <section className="rounded-3xl border border-[#1E382B] bg-[#133B2E] p-5 text-white shadow-card sm:p-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-xl font-extrabold text-white sm:text-2xl">
              {pick(lang, {
                mr: "आजच तुमचा फार्म स्मार्ट करा",
                hi: "आज ही अपना फार्म स्मार्ट बनाएं",
                en: "Make Your Farm Smart Today",
              })}
            </h2>
            <p className="mt-1 text-sm text-[#D6E2DC]">
              {pick(lang, {
                mr: "सराव करा, पहिली बॅच जोडा किंवा संपूर्ण व्यवसाय फिचर्ससाठी PRO प्लॅन्स पहा.",
                hi: "अभ्यास करें, पहला बैच जोड़ें या पूरे बिजनेस फीचर्स के लिए PRO प्लान देखें।",
                en: "Practice in Demo Mode, add your first batch, or explore PRO plans for full business tools.",
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              asChild
              size="lg"
              className="min-h-[44px] rounded-xl bg-[#F2C45A] font-extrabold text-[#0C261D] hover:bg-[#f6cf73]"
            >
              <Link to="/demo">
                <Sparkles className="size-4" aria-hidden="true" />
                <span>
                  {pick(lang, {
                    mr: "Demo Mode",
                    hi: "Demo Mode",
                    en: "Demo Mode",
                  })}
                </span>
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="min-h-[44px] rounded-xl border-white/25 bg-white/10 font-extrabold text-white hover:bg-white/20 hover:text-white"
            >
              <Link to="/batches">
                <Plus className="size-4 text-[#F2C45A]" aria-hidden="true" />
                <span>
                  {pick(lang, {
                    mr: "पहिली बॅच जोडा",
                    hi: "पहला बैच जोड़ें",
                    en: "Add First Batch",
                  })}
                </span>
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="min-h-[44px] rounded-xl border-[#F2C45A]/50 bg-transparent font-extrabold text-[#F2C45A] hover:bg-white/10 hover:text-[#F2C45A]"
            >
              <Link to="/plans">
                <FileSpreadsheet className="size-4" aria-hidden="true" />
                <span>
                  {pick(lang, {
                    mr: "PRO प्लॅन्स पहा",
                    hi: "PRO प्लान देखें",
                    en: "View Plans",
                  })}
                </span>
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
