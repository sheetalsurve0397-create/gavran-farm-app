import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  Check,
  ChevronRight,
  Cloud,
  Egg,
  FlaskConical,
  HandCoins,
  HelpCircle,
  Layers,
  Lock,
  LogIn,
  Pencil,
  Receipt,
  Search,
  ShoppingCart,
  Sparkles,
  Syringe,
  Wheat,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { useIsProLocked } from "@/components/farm/pro-activation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { setDemoMode } from "@/lib/farm/store";
import { useT, useTranslationReady } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "GavRan Farm संपूर्ण मार्गदर्शिका: Google लॉगिन, फार्म सेटअप, बॅचेस, रोजची नोंद, खाद्य, खर्च, विक्री व उधारी, लसीकरण, हॅचरी, रिपोर्ट व बॅकअपपर्यंत सविस्तर शिकवणी.";

export const Route = createFileRoute("/guide")({
  head: () => ({
    meta: [
      { title: "संपूर्ण मार्गदर्शिका | GavRan Farm · Academy" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "संपूर्ण मार्गदर्शिका | GavRan Farm · Academy" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GuidePage,
});

type GuideChapter = {
  code: string;
  icon: typeof LogIn;
  title: string;
  summary: string;
  whereToGo: string;
  readyList: string[];
  steps: string[];
  example: string;
  mistakes: string[];
  route: string;
  routeLabel: string;
  proLock?: boolean;
};

const CHAPTERS: GuideChapter[] = [
  {
    code: "01",
    icon: LogIn,
    title: "पहिला लॉगिन व प्लॅन",
    summary:
      "Google खात्याने सुरक्षित लॉगिन करा किंवा आधी Demo Mode मध्ये सराव करा. मासिक (₹99) किंवा वार्षिक PRO (₹799 + मोफत ई-बुक) प्लॅन निवडा.",
    whereToGo: "मुख्य पान → माझे खाते व प्लॅन (app.gavranfarm.in)",
    readyList: [
      "तुमचा सक्रिय Google (Gmail) आयडी आणि पासवर्ड",
      "तुम्ही Demo Mode मध्ये मोफत सराव करणार की PRO (₹99/महिना किंवा ₹799/वर्ष) घेणार याचा निर्णय",
    ],
    steps: [
      "app.gavranfarm.in वर जाऊन किंवा ‘माझे खाते व प्लॅन’ उघडून ‘Google ने सुरक्षित लॉगिन करा’ बटण दाबा.",
      "तुमचा एकच मुख्य Gmail निवडा जेणेकरून सर्व नोंदी क्लाउड खात्यात सुरक्षित राहतील.",
      "सराव करण्यासाठी Free Demo किंवा पूर्ण वैशिष्ट्यांसाठी ₹99/महिना किंवा ₹799/वर्ष (+ मोफत ई-बुक) PRO प्लॅन पहा.",
      "PRO सक्रिय झाल्यावर बॅचेस, रोजची नोंद, विक्री, उधारी, POS बिल आणि PDF/Excel अहवाल सुरू करा.",
    ],
    example:
      "उदा. सुरवे यांनी app.gavranfarm.in वर Google ने लॉगिन करून ₹799 वार्षिक PRO प्लॅन घेतला — त्यांचा जुना डेटा नव्या फोनवरही लगेच दिसला आणि मोफत ई-बुक मिळाले.",
    mistakes: [
      "दर वेळी वेगवेगळ्या Google ईमेलने लॉगिन केल्यास नोंदी वेगवेगळ्या खात्यांत दिसू शकतात; नेहमी एकच मुख्य ईमेल वापरा.",
      "तुमच्या खऱ्या डेटावर प्रयोग न करता शिकण्यासाठी आधी Demo Mode वापरा.",
    ],
    route: "/plans",
    routeLabel: "माझे खाते व प्लॅन पहा",
  },
  {
    code: "02",
    icon: Building2,
    title: "फार्म सेटअप",
    summary:
      "फार्मचे नाव, गाव, मालकाचे नाव आणि फार्मचा प्रकार (अंडी / मांस / हॅचरी / मिश्रित) निवडा जेणेकरून डॅशबोर्ड अचूक दिसेल.",
    whereToGo: "मुख्य पान → फार्म नाव (पेन्सिल चिन्ह) · अधिक → फार्म सेटिंग्ज",
    readyList: [
      "तुमच्या फार्मचे किंवा शेडचे अधिकृत नाव आणि गावाचे नाव",
      "फार्मचा मुख्य व्यवसाय प्रकार (अंडी, मांस, हॅचरी किंवा मिश्रित) आणि संपर्क क्रमांक",
    ],
    steps: [
      "मुख्य डॅशबोर्डवर ‘नमस्कार, माझा पोल्ट्री फार्म’ शेजारील पेन्सिल चिन्हावर क्लिक करून फार्मचे नाव टाका.",
      "फार्मच्या प्रकारावर (‘बदला’) क्लिक करून अंडी, मांस, हॅचरी किंवा मिश्रित पर्याय निवडा.",
      "‘अधिक → फार्म सेटिंग्ज’ पानावर जाऊन गाव, मालकाचे नाव व मोबाईल नंबर भरा — ते ग्राहकाच्या बिलावर दिसतात.",
      "तुमच्याकडे एकापेक्षा जास्त शेड असल्यास ‘नवीन फार्म जोडा’ वापरून प्रत्येक शेडचा स्वतंत्र हिशोब तयार करा.",
    ],
    example:
      "उदा. ‘सह्याद्री गावरान फार्म, सातारा’ हे नाव व ‘अंडी + मांस (मिश्रित)’ प्रकार निवडताच डॅशबोर्डवर दोन्ही विभागांचे आकडे सहज दिसू लागले.",
    mistakes: [
      "फार्मचे नाव रिकामे ठेवल्यास ग्राहकांना दिलेल्या पावतीवर तुमच्या फार्मची ओळख दिसत नाही.",
      "दोन वेगळ्या शेडचा हिशोब एकात मिसळू नका; ‘नवीन फार्म’ जोडून प्रत्येक शेड स्वतंत्र ठेवा.",
    ],
    route: "/more",
    routeLabel: "फार्म सेटिंग्ज उघडा",
  },
  {
    code: "03",
    icon: Layers,
    title: "नवीन बॅच",
    summary:
      "शेडमध्ये नवीन पिल्ले किंवा पक्षी आले की बॅच नोंदवा. जात, पक्ष्यांची संख्या आणि वयानुसार लसीकरणाचे वेळापत्रक आपोआप तयार होते.",
    whereToGo: "मुख्य पान → नवीन बॅच (+) · मुख्य मेनू → बॅचेस",
    readyList: [
      "पिल्लांची जात (गावरान, सोनाली, सातपुडा, कावेरी, कडकनाथ इ.)",
      "एकूण पक्ष्यांची संख्या, आणण्याची तारीख, आजचे वय (दिवस) आणि खरेदी खर्च",
    ],
    steps: [
      "मुख्य पानावर ‘+ नवीन बॅच’ दाबून किंवा ‘बॅचेस’ पानावर जाऊन नवीन बॅच फॉर्म उघडा.",
      "बॅचचे नाव (उदा. मे २०२६ बॅच) आणि पक्ष्यांची जात निवडा.",
      "एकूण पक्ष्यांची संख्या, आणल्याची तारीख, पक्ष्यांचे वय आणि पिल्ले खरेदी किंमत भरा.",
      "Save करा — अंडी व लसीकरणाचे वेळापत्रक आपोआप तयार होऊन डॅशबोर्डवर दिसेल.",
    ],
    example:
      "उदा. १०० गावरान पिल्ले (वय १ दिवस) नोंदवताच मॅरेक्स, लासोटा आणि गंबोरो लसीकरणाच्या तारखा आपोआप कॅलेंडरमध्ये तयार झाल्या.",
    mistakes: [
      "जुने पक्षी विकले किंवा बॅच संपली तर बॅच डिलीट करू नका; तिला ‘पूर्ण’ चिन्हांकित करा म्हणजे जुना नफा-तोटा सुरक्षित राहतो.",
      "वयाचे दिवस अंदाजे लिहिण्याऐवजी पिल्लांचे खरे वय टाका म्हणजे लसीची तारीख अचूक येईल.",
    ],
    route: "/batches",
    routeLabel: "बॅचेस पान उघडा",
    proLock: true,
  },
  {
    code: "04",
    icon: Egg,
    title: "रोजची नोंद",
    summary:
      "दररोज गोळा केलेली अंडी, फुटलेली अंडी, घरगुती वापर आणि मरतूक एका क्लिकमध्ये भरा. उत्पादन दर (%) आणि अंडी साठा लगेच मोजला जातो.",
    whereToGo: "मुख्य पान → रोजची नोंद (🥚) · तळाचा बार → नोंद भरा",
    readyList: [
      "आज गोळा केलेल्या चांगल्या अंड्यांची व फुटलेल्या अंड्यांची संख्या",
      "घरगुती वापर, आजची मरतूक (असल्यास) आणि दिलेले खाद्य",
    ],
    steps: [
      "डॅशबोर्डवरील ‘रोजची नोंद’ कार्ड किंवा तळाशी ‘नोंद भरा’ बटनावर क्लिक करा.",
      "ज्या बॅचची नोंद भरायची आहे ती निवडा आणि तारीख तपासा.",
      "आजची चांगली अंडी, फुटलेली अंडी, घरगुती वापर आणि मरतूक (असल्यास) भरा.",
      "वापरलेले खाद्य (kg/g) टाकून Save करा — उत्पादन दर (%) आणि अंडी शिल्लक लगेच अपडेट होते.",
    ],
    example:
      "उदा. १५० पक्ष्यांमधून आज १२० अंडी निघाली, २ फुटली व ५ kg खाद्य वापरले — डॅशबोर्डवर उत्पादन दर ८०% आणि अंडी शिल्लक +११८ लगेच दिसली.",
    mistakes: [
      "फुटलेली अंडी आणि घरगुती वापर वेगळे न भरल्यास विक्रीयोग्य अंडी साठा प्रत्यक्ष गोदामापेक्षा जास्त दिसतो.",
      "मरतूक न नोंदवल्यास बॅचमधील जिवंत पक्ष्यांची संख्या चुकते आणि उत्पादन दर कमी दिसतो.",
    ],
    route: "/entry",
    routeLabel: "रोजची नोंद उघडा",
    proLock: true,
  },
  {
    code: "05",
    icon: Wheat,
    title: "खाद्य खरेदी व वापर",
    summary:
      "स्टार्टर, ग्रोअर, लेयर किंवा मका खरेदीची नोंद ठेवा. रोज वापरलेले खाद्य किलो किंवा ग्रॅममध्ये भरताच शिल्लक साठा आपोआप कमी होतो.",
    whereToGo: "मुख्य पान → अंडी / खाद्य (🌿) · मुख्य मेनू → खाद्य व आरोग्य",
    readyList: [
      "खाद्याचा प्रकार (स्टार्टर, ग्रोअर, लेयर मॅश, मका-कोंडा)",
      "खरेदी केलेल्या गोण्यांचे एकूण वजन (kg) आणि दर किंवा आजचा वापर",
    ],
    steps: [
      "नवीन खाद्य गोणी आल्यावर ‘खाद्य खरेदी’ फॉर्म उघडून खाद्याचा प्रकार व वजन (किलोमध्ये) भरा.",
      "एकूण रक्कम व पेमेंट प्रकार (रोख / बँक / उधारी) निवडून Save करा.",
      "रोजच्या नोंदीत पक्ष्यांना दिलेले खाद्य kg किंवा g (ग्रॅम) या योग्य एककात टाका.",
      "गोदामातील खाद्य ५० किलोपेक्षा कमी झाल्यास मुख्य पानावर दिसणाऱ्या लाल सूचनेवर लक्ष ठेवा.",
    ],
    example:
      "उदा. २०० kg लेयर मॅश खरेदी केल्यानंतर दररोज ५ kg वापर नोंदवला — १० दिवसांनंतर शिल्लक १५० kg साठा अचूक दिसत राहिला.",
    mistakes: [
      "५०० ग्रॅम खाद्य देताना एकक ‘kg’ ठेवून ५०० लिहिल्यास ५०० किलो साठा एकदम वजा होतो; ग्रॅमसाठी ‘g’ निवडा किंवा ०.५ kg भरा.",
      "खाद्य खरेदीची नोंद न करता फक्त वापर भरल्यास शिल्लक खाद्य शून्याखाली जाऊ शकते.",
    ],
    route: "/feed-health",
    routeLabel: "खाद्य व साठा पान उघडा",
    proLock: true,
  },
  {
    code: "06",
    icon: Receipt,
    title: "खर्च नोंद",
    summary:
      "औषध, लस, वीज बिल, मजुरी, पिल्ले खरेदी व इतर सर्व खर्च एकाच ठिकाणी नोंदवा. पुरवठादाराची उधारी असल्यास तीही वेगळी दिसते.",
    whereToGo: "मुख्य पान → खर्च (📋) · मुख्य मेनू → खरेदी / पुरवठादार देणी",
    readyList: [
      "खर्चाची श्रेणी (औषध/लस, मजुरी, वीज, वाहतूक, शेड दुरुस्ती इ.)",
      "एकूण बिलाची रक्कम, आत्ता दिलेले पैसे आणि पुरवठादाराचे नाव (उधारी असल्यास)",
    ],
    steps: [
      "डॅशबोर्डवरील ‘खर्च’ कार्डवर क्लिक करून खर्चाची योग्य श्रेणी निवडा.",
      "तारीख, वर्णन आणि एकूण बिलाची रक्कम भरा.",
      "पूर्ण पैसे रोख/UPI ने दिले की अर्धे बाकी ठेवले ते ‘दिलेली रक्कम’ मध्ये लिहा; बाकी असल्यास पुरवठादाराचे नाव जोडा.",
      "Save करा — उरलेले देणे ‘पुरवठादार / देणी’ पानावर आपोआप दिसेल.",
    ],
    example:
      "उदा. ₹१,२०० औषधाचे बिल आले, त्यातील ₹७०० रोख दिले आणि ₹५०० बाकी ठेवले — ₹५०० आपोआप ‘पुरवठादार देणे’ मध्ये दिसू लागले.",
    mistakes: [
      "खाद्य खरेदी फॉर्ममध्ये भरलेला खर्च पुन्हा ‘खर्च’ फॉर्ममध्ये भरू नका, अन्यथा खर्च दुप्पट मोजला जाईल.",
      "दुकानदाराला उधारीवर घेतलेली वस्तू ‘रोख’ म्हणून सेव्ह केल्यास देणे बाकी शिल्लक दिसत नाही.",
    ],
    route: "/purchases",
    routeLabel: "खरेदी व खर्च पान उघडा",
    proLock: true,
  },
  {
    code: "07",
    icon: HandCoins,
    title: "विक्री व उधारी",
    summary:
      "अंडी, पक्षी किंवा कोंबडी खत विक्री रोख, UPI किंवा उधारीवर नोंदवा. ग्राहकांची येणे बाकी रक्कम आपोआप खातेवहीत जमा होते.",
    whereToGo: "मुख्य पान → विक्री (💰) · मुख्य मेनू → ग्राहक / उधारी",
    readyList: [
      "विकलेली वस्तू (अंडी / पक्षी / कोंबडी खत), प्रमाण आणि प्रति नग किंवा किलो दर",
      "ग्राहकाचे नाव, फोन नंबर आणि आत्ता मिळालेली रक्कम (रोख / UPI / उधारी)",
    ],
    steps: [
      "डॅशबोर्डवरील ‘विक्री’ कार्डवर क्लिक करून वस्तू (अंडी / पक्षी / खत), नग किंवा किलो व दर भरा.",
      "ग्राहकाचे नाव निवडा किंवा नवीन ग्राहक जोडा म्हणजे उधारीचा हिशोब नीट राहील.",
      "‘मिळालेली रक्कम’ मध्ये आत्ता आलेले पैसे भरा — उरलेली रक्कम आपोआप उधारीत मोजली जाते.",
      "ग्राहकाने नंतर पैसे दिल्यावर ‘ग्राहक / उधारी’ मध्ये जमा करा किंवा थेट WhatsApp वर आठवण पाठवा.",
    ],
    example:
      "उदा. ६० अंडी × ₹६ = ₹३६० विक्री झाली; ग्राहकाने ₹२०० UPI केले -> ₹२०० रोख/बँक जमा आणि ₹१६० उधारी आपोआप नोंदली गेली.",
    mistakes: [
      "उधारीवर विक्री करताना ग्राहकाचे नाव न भरल्यास नंतर कोणाकडून पैसे घ्यायचे हे शोधणे कठीण होते.",
      "जुन्या उधारीचे पैसे नंतर मिळाल्यावर ‘नवीन विक्री’ मध्ये न भरता ‘ग्राहक उधारी -> पैसे जमा’ मध्ये भरा.",
    ],
    route: "/credits",
    routeLabel: "ग्राहक व उधारी उघडा",
    proLock: true,
  },
  {
    code: "08",
    icon: Syringe,
    title: "आरोग्य व लसीकरण",
    summary:
      "बॅच तयार करताच मॅरेक्स, लासोटा व गंबोरो लसींची तारीख तयार होते. वेळेत लस दिल्यावर ‘पूर्ण’ करा किंवा गरजेनुसार तारीख बदला.",
    whereToGo: "मुख्य पान → आजची कामे व स्मरणपत्रे · मुख्य मेनू → स्मरणपत्रे",
    readyList: [
      "संबंधित बॅचचे नाव आणि पशुवैद्यांनी सांगितलेली लस किंवा टॉनिकची तारीख",
      "लसीकरणासाठी लागलेल्या औषधाचा किंवा डॉक्टर फीचा खर्च (असल्यास)",
    ],
    steps: [
      "मुख्य पानावर जवळ आलेल्या लसींची सूचना पहा किंवा ‘स्मरणपत्रे’ पान उघडा.",
      "लस दिल्यानंतर संबंधित लसीपुढील ‘पूर्ण’ बटण दाबा जेणेकरून तिची नोंद पूर्ण दिसेल.",
      "डॉक्टरांच्या सल्ल्याने लस पुढे घ्यायची असल्यास ‘पुढे ढकला’ दाबून नवीन तारीख निवडा.",
      "पाणी स्वच्छता, शेड फवारणी किंवा टॉनिक देण्याची आठवण ठेवण्यासाठी ‘काम जोडा’ वापरा.",
    ],
    example:
      "उदा. बॅच वय ७ दिवस होताच ‘लासोटा (F1) लसीकरण’ अलर्ट आला; लस देऊन ‘पूर्ण’ दाबताच पुढील गंबोरो डोसची तयारी दिसली.",
    mistakes: [
      "लस दिल्यावर ‘पूर्ण’ न केल्यास रोज तीच तारीख ‘उशीर’ म्हणून लाल रंगात दिसत राहते.",
      "खाद्य व लस वेळापत्रक पिल्लांच्या आरोग्यावर अवलंबून असते — संशय असल्यास पशुवैद्यांचा सल्ला घ्या.",
    ],
    route: "/tasks",
    routeLabel: "लसीकरण व कामे पहा",
  },
  {
    code: "09",
    icon: FlaskConical,
    title: "हॅचरी",
    summary:
      "इनक्युबेटरमध्ये अंडी सेट केल्यापासून २१ दिवसांनी किती जिवंत पिल्ले बाहेर आली याची संपूर्ण नोंद व उबवणूक टक्केवारी पहा.",
    whereToGo: "मुख्य पान → हॅचरी टॅब · मुख्य मेनू → फार्म लॅब / हॅचरी",
    readyList: [
      "इनक्युबेटरमध्ये ठेवलेल्या अंड्यांची संख्या व सेट केल्याची तारीख",
      "२१ दिवसांनी बाहेर आलेल्या जिवंत पिल्लांची संख्या (Hatch Complete साठी)",
    ],
    steps: [
      "डॅशबोर्डवर ‘हॅचरी’ टॅब निवडा किंवा ‘फार्म लॅब’ उघडून ‘अंडी सेट करा’ दाबा.",
      "सेट केलेल्या अंड्यांची संख्या व तारीख टाकून Save करा — ती अंडी साठ्यातून आपोआप वजा होतात.",
      "१८–२१ दिवसांदरम्यान पिल्ले निघाल्यावर ‘Hatch Complete’ बटणावर क्लिक करा.",
      "जिवंत पिल्लांची संख्या टाकून त्यांना थेट नवीन बॅचमध्ये जोडा व उबवणूक दर (%) पहा.",
    ],
    example:
      "उदा. १०० अंडी इनक्युबेटरमध्ये सेट केली आणि २१ दिवसांनी ८२ पिल्ले निघाली — उबवणूक दर ८२% मोजला जातो आणि ती ८२ पिल्ले नवीन बॅचमध्ये जोडता येतात.",
    mistakes: [
      "सेट केलेली अंडी विक्रीत दाखवू नका; ‘अंडी सेट करा’ फॉर्ममधून भरल्यास साठा आपोआप अचूक वजा होतो.",
      "पिल्ले निघाल्यानंतर त्यांची नवीन बॅच तयार करायला विसरल्यास जिवंत पक्ष्यांची संख्या अपडेट होत नाही.",
    ],
    route: "/lab",
    routeLabel: "हॅचरी व लॅब उघडा",
  },
  {
    code: "10",
    icon: BarChart3,
    title: "अहवाल व नफा-तोटा",
    summary:
      "मागील ७ दिवसांचा अंडी चार्ट, FCR खाद्य कार्यक्षमता, रोख विरुद्ध बँक शिल्लक आणि मासिक नफा-तोटा ताळेबंद एकाच नजरेत पहा.",
    whereToGo: "मुख्य मेनू → आढावा (/reports) · मासिक अहवाल (/monthly)",
    readyList: [
      "ज्या कालावधीचा (७ दिवस, ३० दिवस किंवा संपूर्ण महिना) हिशोब पहायचा आहे ती तारीख",
      "अहवाल शेअर करण्यासाठी Excel (CSV) किंवा PDF फाईल फॉरमॅटची निवड",
    ],
    steps: [
      "‘आढावा’ पानावर जाऊन ७ किंवा ३० दिवसांची अंडी उत्पादन क्षमता व पक्ष्यांचा FCR पहा.",
      "‘मासिक अहवाल’ मधून महिन्यानुसार एकूण विक्री, एकूण खर्च आणि निव्वळ नफा तपासा.",
      "रोख शिल्लक विरुद्ध बँक/UPI शिल्लक आणि उधारीची थकबाकी वेगळी पहा.",
      "कर्ज, भागीदार किंवा वार्षिक हिशोबासाठी वरच्या Export पट्टीवरून Excel किंवा PDF डाउनलोड करा.",
    ],
    example:
      "उदा. महिन्याच्या अखेरीस ₹२८,५०० एकूण विक्री व ₹१६,२०० एकूण खर्च पाहून ₹१२,३०० निव्वळ नफा आणि ८८% संकलन दर एका मिनिटात समजला.",
    mistakes: [
      "महिन्याचा नफा पाहताना उधारीवर दिलेली रक्कम आणि प्रत्यक्षात हातात आलेली रोख/बँक रक्कम यात गल्लत करू नका.",
      "नियमित दर आठवड्याला किंवा महिन्याला PDF अहवाल डाउनलोड करून जतन करा.",
    ],
    route: "/reports",
    routeLabel: "अहवाल व आढावा उघडा",
  },
  {
    code: "11",
    icon: Pencil,
    title: "नोंद दुरुस्ती",
    summary:
      "कधी आकडा चुकल्यास काळजी नाही — बॅच, विक्री, खर्च किंवा रोजच्या नोंदी कधीही दुरुस्त करा किंवा रद्द करा; इतिहास जपला जातो.",
    whereToGo: "मुख्य मेनू → हिशोब (/accounts) किंवा बॅचेस → पेन्सिल चिन्ह",
    readyList: [
      "ज्या तारखेची किंवा नोंदीची चूक झाली ती तारीख आणि अचूक सुधारित आकडा",
      "नोंद सुधारायची (Edit) की कायमची काढायची (Delete) याची खात्री",
    ],
    steps: [
      "‘हिशोब’ किंवा संबंधित यादीत जाऊन चुकीच्या नोंदीपुढील ‘दुरुस्त करा’ (पेन्सिल) दाबा.",
      "फॉर्म उघडल्यावर योग्य आकडा, तारीख किंवा दर सुधारून पुन्हा Save करा.",
      "चुकून झालेली दुहेरी नोंद काढण्यासाठी ‘हटवा’ बटण दाबून पुष्टी करा.",
      "मुख्य डॅशबोर्डवर जाऊन अद्ययावत साठा व नफा लगेच तपासा.",
    ],
    example:
      "उदा. १२० ऐवजी १२०० अंडी टाइप झाली — ‘दुरुस्त करा’ वर क्लिक करून १२० सेव्ह करताच अंडी साठा व उत्पादन दर लगेच ठीक झाला.",
    mistakes: [
      "चुकीचा आकडा दुरुस्त न करता त्याच्या विरोधात नवी उलट नोंद टाकण्यापेक्षा सरळ ‘दुरुस्त करा’ वापरा.",
      "हटवलेली नोंद कायमची जाते, म्हणून Delete दाबण्यापूर्वी एकदा खात्री करा.",
    ],
    route: "/accounts",
    routeLabel: "नोंदी व हिशोब उघडा",
    proLock: true,
  },
  {
    code: "12",
    icon: Cloud,
    title: "बॅकअप व सिंक",
    summary:
      "फोन हरवला किंवा नवीन फोन घेतला तरी तुमच्या फार्मचा एकही आकडा हरवत नाही. क्लाउड सिंक आणि JSON बॅकअप दोन्ही सुविधा आहेत.",
    whereToGo: "मुख्य मेनू → फार्म सेटिंग्ज (/more) · खाते व बॅकअप विभाग",
    readyList: [
      "तुमचा Google लॉगिन आयडी (क्लाउड ऑटो-सिंकसाठी)",
      "जुन्या फोनमधून घेतलेली JSON बॅकअप फाईल (रिस्टोअर करायचे असल्यास)",
    ],
    steps: [
      "‘फार्म सेटिंग्ज / अधिक’ पानावर जाऊन तुमच्या Google खात्याची साइन-इन स्थिती व शेवटची सिंक वेळ पहा.",
      "दर महिन्याच्या अखेरीस ‘बॅकअप डाउनलोड करा’ दाबून JSON फाईल फोन किंवा Google Drive मध्ये सेव्ह ठेवा.",
      "नवीन फोन घेतल्यास app.gavranfarm.in वर त्याच Google खात्याने लॉगिन करा — डेटा आपोआप येईल.",
      "लॉगिन नसल्यास ‘रिस्टोअर’ बटणावरून जुनी JSON फाईल निवडून डेटा परत आणा.",
    ],
    example:
      "उदा. फोन बदलल्यावर त्याच Google खात्याने लॉगिन करताच सर्व जुन्या बॅचेस, ग्राहक उधारी आणि मासिक अहवाल जसेच्या तसे परत आले.",
    mistakes: [
      "Google लॉगिन न करता फोनचा ब्राउझर डेटा/कॅशे साफ केल्यास लोकल नोंदी जाऊ शकतात — नेहमी लॉगिन व बॅकअप ठेवा.",
      "‘रिस्टोअर’ करताना सध्याचा डेटा जुन्या बॅकअपने बदलला जातो, म्हणून नेहमी ताजी फाईल निवडा.",
    ],
    route: "/more",
    routeLabel: "खाते व बॅकअप उघडा",
  },
  {
    code: "13",
    icon: ShoppingCart,
    title: "POS बिलिंग, ऑफलाईन व डेमो",
    summary:
      "इंटरनेट नसतानाही शेडमधून सर्व नोंदी करा; नेटवर्क येताच त्या सिंक होतात. ग्राहकांसाठी झटपट POS बिल बनवा आणि Demo Mode वर सराव करा.",
    whereToGo: "मुख्य मेनू → बिलिंग (POS) · सराव डेमो (/demo)",
    readyList: [
      "ग्राहकाने घेतलेल्या अंड्यांचे ट्रे (३० नग) / किलो वजन आणि दर",
      "नवीन व्यक्तीला शिकवायचे असल्यास Demo Mode चालू करण्याची तयारी",
    ],
    steps: [
      "‘बिलिंग (POS)’ पानावर जाऊन अंडी ट्रे, सुटी अंडी किंवा पक्षी निवडून झटपट पावती बनवा व WhatsApp वर पाठवा.",
      "शेडमध्ये इंटरनेट नसतानाही नेहमीप्रमाणे नोंदी Save करा — ऑफलाईन रांगेत त्या सुरक्षित राहतात.",
      "फोनला रेंज मिळताच ॲप आपोआप सर्व नोंदी क्लाउडमध्ये पाठवते.",
      "नवीन शिकणाऱ्यांसाठी ‘सराव डेमो’ वापरून खऱ्या फार्मचा डेटा न बदलता सराव करा.",
    ],
    example:
      "उदा. सकाळी शेडमध्ये नेटवर्क नसताना १० नोंदी केल्या आणि घरी Wi-Fi वर येताच सर्व १० नोंदी एका सेकंदात क्लाउडमध्ये सिंक झाल्या.",
    mistakes: [
      "रेंज नाही म्हणून कागदावर लिहून नंतर भरायचे टाळा; थेट ऑफलाईन ॲपमध्ये भरा म्हणजे हिशोब चुकणार नाही.",
      "खऱ्या फार्मच्या नोंदी आणि डेमो डेटा यात गफलत होऊ नये म्हणून सराव संपल्यावर Demo Mode बंद करा.",
    ],
    route: "/pos",
    routeLabel: "POS बिलिंग उघडा",
    proLock: true,
  },
];

const ONE_DAY_EXAMPLE = [
  {
    emoji: "🥚",
    value: "120 अंडी",
    label: "सकाळची रोजची नोंद",
    effect: "अंडी साठ्यात +120 जमा",
    tint: "border-[#E5E2D9] bg-white",
    badge: "bg-amber-100 text-amber-800",
    valueInk: "text-[#14291E]",
  },
  {
    emoji: "🌿",
    value: "5 kg खाद्य",
    label: "खाद्य वापर नोंद",
    effect: "गोदाम साठ्यातून -5 kg वजा",
    tint: "border-[#E5E2D9] bg-white",
    badge: "bg-emerald-100 text-emerald-800",
    valueInk: "text-[#14291E]",
  },
  {
    emoji: "💰",
    value: "₹360 विक्री",
    label: "60 अंडी × ₹6 दराने विक्री",
    effect: "₹200 रोख / UPI जमा",
    tint: "border-[#E5E2D9] bg-white",
    badge: "bg-blue-100 text-blue-800",
    valueInk: "text-[#14291E]",
  },
  {
    emoji: "📋",
    value: "₹160 बाकी",
    label: "ग्राहक उधारी नोंद",
    effect: "येणे बाकी खातेवहीत +₹160",
    tint: "border-[#E5E2D9] bg-white",
    badge: "bg-violet-100 text-violet-800",
    valueInk: "text-[#14291E]",
  },
] as const;

const FAQS = [
  {
    q: "शेडमध्ये इंटरनेट नसेल तर ॲप चालते का?",
    a: "होय! GavRan Farm हे ऑफलाईन-फर्स्ट ॲप आहे. शेडमध्ये रेंज नसली तरी तुम्ही रोजची अंडी, खाद्य, विक्री आणि खर्च नोंदवू शकता. इंटरनेट मिळताच लॉगिन केलेल्या खात्यात डेटा आपोआप सिंक होतो.",
  },
  {
    q: "माझा फोन बदलला किंवा हरवला तर माझ्या नोंदी सुरक्षित राहतील का?",
    a: "होय. तुम्ही Google ने लॉगिन केले असेल तर तुमच्या सर्व नोंदी क्लाउड खात्यात जतन होतात. शिवाय ‘अधिक’ पानावरून तुम्ही कधीही बॅकअप फाईल डाउनलोड करून ठेवू शकता.",
  },
  {
    q: "ग्राहकाने अर्धे पैसे रोख दिले आणि अर्धे उधारीवर ठेवले तर नोंद कशी करावी?",
    a: "विक्री फॉर्ममध्ये एकूण रक्कम (उदा. ₹360) आणि ‘मिळालेली रक्कम’ मध्ये आत्ता मिळालेले पैसे (उदा. ₹200) भरा. उरलेले ₹160 आपोआप त्या ग्राहकाच्या येणे बाकी खात्यात दिसतील.",
  },
  {
    q: "चुकून चुकीचा आकडा भरला गेला तर दुरुस्त करता येतो का?",
    a: "होय, बॅच, रोजची नोंद, विक्री, खर्च आणि वजन नोंदी पुढे ‘दुरुस्त करा’ किंवा हटवण्याचा पर्याय आहे. बदल करताच डॅशबोर्ड आणि मासिक अहवाल लगेच अद्ययावत होतात.",
  },
  {
    q: "Free, Demo Mode आणि PRO प्लॅनमध्ये काय फरक आहे?",
    a: "Demo Mode मध्ये तुम्ही काल्पनिक डेटावर सर्व सुविधा मोफत वापरून पाहू शकता. तुमच्या खऱ्या फार्मसाठी अमर्यादित बॅचेस, POS बिलिंग, उधारी वसुली, WhatsApp आठवण आणि Excel/PDF अहवालांसाठी मासिक (₹99) किंवा वार्षिक (₹799 + मोफत ई-बुक) PRO प्लॅन उपलब्ध आहे.",
  },
  {
    q: "माझ्याकडे २ ते ३ वेगवेगळी शेड्स आहेत, एकाच फोनवरून सांभाळता येतील का?",
    a: "नक्कीच! ‘अधिक’ पानावर ‘नवीन फार्म’ दाबून तुम्ही प्रत्येक शेड किंवा फार्मसाठी स्वतंत्र खाते तयार करू शकता आणि एका क्लिकमध्ये फार्म बदलू शकता.",
  },
] as const;

function GuidePage() {
  useTranslationReady();
  const t = useT();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [selectedChapter, setSelectedChapter] = useState("01");
  const locked = useIsProLocked();
  const { openProLock } = useForms();

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CHAPTERS;
    return CHAPTERS.filter(
      (c) =>
        c.code.includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.whereToGo.toLowerCase().includes(q) ||
        c.readyList.some((r) => r.toLowerCase().includes(q)) ||
        c.steps.some((s) => s.toLowerCase().includes(q)) ||
        c.example.toLowerCase().includes(q) ||
        c.mistakes.some((m) => m.toLowerCase().includes(q)),
    );
  }, [query]);

  const activeChapter = useMemo(() => {
    return (
      filteredChapters.find((c) => c.code === selectedChapter) ??
      filteredChapters[0] ??
      CHAPTERS[0]
    );
  }, [filteredChapters, selectedChapter]);

  const activeIndex = CHAPTERS.findIndex((c) => c.code === activeChapter.code);
  const prevChapter = activeIndex > 0 ? CHAPTERS[activeIndex - 1] : null;
  const nextChapter = activeIndex < CHAPTERS.length - 1 ? CHAPTERS[activeIndex + 1] : null;

  const scrollToSection = (id: string) => {
    if (typeof document === "undefined") return;
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const selectChapter = (code: string, scrollToCard = true) => {
    setSelectedChapter(code);
    if (scrollToCard && typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        scrollToSection("active-chapter-card");
      });
    }
  };

  const jumpFromStarterCard = (code: string) => {
    setQuery("");
    setSelectedChapter(code);
    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        scrollToSection("active-chapter-card");
      });
    }
  };

  const startLiveDemo = () => {
    setDemoMode(true);
    toast.success(
      t(
        "नमुना माहिती (Demo Mode) सुरू झाली! आता डॅशबोर्डवर सराव करा.",
        "Sample data (Demo Mode) enabled! Try practicing on the dashboard.",
        "नमूना डेटा (Demo Mode) शुरू हो गया! अब डैशबोर्ड पर अभ्यास करें।",
      ),
    );
    navigate({ to: "/" });
  };

  const ActiveIcon = activeChapter.icon;
  const activeIsLocked = locked && Boolean(activeChapter.proLock);

  return (
    <div className="grid w-full min-w-0 gap-6 pb-6">
      {/* 1. Dark Forest Green Hero Section (#14291E) */}
      <section className="overflow-hidden rounded-3xl border border-[#1E382B] bg-[#14291E] p-5 text-white shadow-card sm:p-8 lg:p-10">
        <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
          {/* Left Column */}
          <div className="min-w-0 space-y-5 lg:col-span-7">
            <div className="inline-flex w-fit items-center rounded-md border border-[#D99B26]/35 bg-[#1E382B]/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#D99B26]">
              GAVRAN FARM · COMPLETE FARMER GUIDE
            </div>

            <h1 className="max-w-xl text-balance font-display text-3xl font-extrabold leading-[1.15] text-white sm:text-4xl lg:text-[2.65rem]">
              फार्म ट्रॅकर सुरुवातीपासून शिका.
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-[#C9D6CE] sm:text-base">
              आता केवळ थोडक्यात माहिती नाही—Google लॉगिन, पक्षी/बॅच, खाद्य, खर्च, विक्री, उधारी,
              लसीकरण, हॅचरी, रिपोर्ट व बॅकअपपर्यंत सविस्तर शिकवणी.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection("curriculum")}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#D99B26] px-5 py-2.5 text-sm font-extrabold text-[#14291E] transition-colors hover:bg-[#e5aa38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14291E]"
              >
                <span>संपूर्ण मार्गदर्शिका ↓</span>
              </button>

              <button
                type="button"
                onClick={startLiveDemo}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#2C503E] bg-[#1E382B]/75 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1E382B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14291E]"
              >
                <span>मोफत सराव सुरू करा ↗</span>
              </button>
            </div>

            {/* Bottom Checkmarks Row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#1E382B] pt-4 text-xs font-semibold text-[#D6E4DC] sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4 shrink-0 text-[#5CD48D]" aria-hidden="true" />
                <span>मराठी प्रथम</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4 shrink-0 text-[#5CD48D]" aria-hidden="true" />
                <span>उदाहरणांसह फील्ड</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4 shrink-0 text-[#5CD48D]" aria-hidden="true" />
                <span>13 सविस्तर विभाग</span>
              </span>
            </div>
          </div>

          {/* Right Column: Mini Tracker Preview Card */}
          <div className="min-w-0 lg:col-span-5">
            <div className="rounded-2xl border border-[#1E382B] bg-[#0F2017] p-4 shadow-sm sm:p-5">
              {/* Preview Top Bar */}
              <div className="flex items-center justify-between gap-2 border-b border-[#1E382B] pb-3">
                <div className="min-w-0">
                  <div data-no-translate className="font-brand text-sm font-extrabold text-[#D99B26]">
                    GavRan Farm
                  </div>
                  <div className="text-xs font-semibold text-[#A7BDB0]">आजचा फार्म आढावा</div>
                </div>
                <span className="rounded-lg border border-[#1E382B] bg-[#14291E] px-2.5 py-1 text-[11px] font-bold text-[#6EE7B7] tabular-nums">
                  ८०% उत्पादन
                </span>
              </div>

              {/* "अंडी उत्पादन" Hero Metric Snippet */}
              <div className="mt-3 rounded-xl border border-[#1E382B] bg-[#14291E] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#C9D6CE]">अंडी उत्पादन</span>
                  <span aria-hidden="true" className="text-base">
                    🥚
                  </span>
                </div>
                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <span className="font-display text-2xl font-extrabold text-[#F5C563] tabular-nums">
                    120
                  </span>
                  <span className="text-[11px] font-semibold text-[#9EB7A8] tabular-nums">
                    १५० पक्षी · +१२%
                  </span>
                </div>
              </div>

              {/* Summary Metric Pills */}
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-[#1E382B] bg-[#14291E] p-2.5">
                  <div className="truncate text-[11px] font-medium text-[#A7BDB0]">खाद्य शिल्लक</div>
                  <div className="mt-0.5 font-display text-sm font-extrabold text-white tabular-nums">
                    85 kg
                  </div>
                </div>
                <div className="rounded-xl border border-[#1E382B] bg-[#14291E] p-2.5">
                  <div className="truncate text-[11px] font-medium text-[#A7BDB0]">उधारी बाकी</div>
                  <div className="mt-0.5 font-display text-sm font-extrabold text-[#F5C563] tabular-nums">
                    ₹1,240
                  </div>
                </div>
                <div className="rounded-xl border border-[#1E382B] bg-[#14291E] p-2.5">
                  <div className="truncate text-[11px] font-medium text-[#A7BDB0]">आजचा नफा</div>
                  <div className="mt-0.5 font-display text-sm font-extrabold text-[#6EE7B7] tabular-nums">
                    ₹3,480
                  </div>
                </div>
              </div>

              {/* "सूचना व आठवणी · 3" Snippet */}
              <div className="mt-3 rounded-xl border border-[#1E382B] bg-[#14291E] p-3">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-white">
                  <span className="inline-flex items-center gap-1.5">
                    <Bell className="size-3.5 text-[#D99B26]" aria-hidden="true" />
                    <span>सूचना व आठवणी · 3</span>
                  </span>
                  <span className="text-[11px] font-semibold text-[#D99B26]">आज</span>
                </div>
                <ul className="mt-2 grid gap-1.5 text-[11px] text-[#C9D6CE]">
                  <li className="flex items-center justify-between gap-2 rounded-lg bg-[#0F2017] px-2.5 py-1.5">
                    <span className="truncate">लासोटा लस स्मरणपत्र · बॅच १</span>
                    <span className="shrink-0 font-bold text-[#F5C563]">आज</span>
                  </li>
                  <li className="flex items-center justify-between gap-2 rounded-lg bg-[#0F2017] px-2.5 py-1.5">
                    <span className="truncate">लेयर खाद्य गोदाम तपासणी</span>
                    <span className="shrink-0 font-bold text-[#6EE7B7]">८५ kg</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Caption below preview */}
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-1 px-1">
              <span className="text-sm font-bold text-white">Tracker कसा दिसतो?</span>
              <span className="text-xs text-[#9EB7A8]">नमुना स्क्रीन · UI बदलू शकतो</span>
            </div>
          </div>
        </div>
      </section>

      {/* Warm Cream Container (#F6F5F0) for Starter Cards + Interactive Academy Viewer + Lower Sections */}
      <div className="grid gap-7 rounded-3xl border border-[#E5E2D9] bg-[#F6F5F0] p-4 sm:p-6 lg:p-8">
        {/* 2. 3-Column Starter Cards Row */}
        <section aria-label="सुरुवात मार्ग" className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Card 1: Beginner */}
          <article className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#E5E2D9] bg-white p-5">
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#946307]">
                01 · BEGINNER
              </div>
              <h2 className="font-display text-lg font-extrabold text-[#14291E] sm:text-xl">
                पहिल्यांदाच वापरताय?
              </h2>
              <p className="text-sm leading-relaxed text-[#46574E]">
                Google लॉगिन → फार्म सेटअप → पहिली बॅच. क्रमाने सुरू करा.
              </p>
            </div>
            <button
              type="button"
              onClick={() => jumpFromStarterCard("01")}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#D99B26] px-4 py-2.5 text-sm font-extrabold text-[#14291E] transition-colors hover:bg-[#e5aa38]"
            >
              <span>पहिल्या पायरीवर जा →</span>
            </button>
          </article>

          {/* Card 2: Practice */}
          <article className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#E5E2D9] bg-white p-5">
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#946307]">
                02 · PRACTICE
              </div>
              <h2 className="font-display text-lg font-extrabold text-[#14291E] sm:text-xl">
                आधी सराव करा
              </h2>
              <p className="text-sm leading-relaxed text-[#46574E]">
                नमुना फार्ममध्ये तारीख व संख्या भरा, Save करा आणि परिणाम पहा.
              </p>
            </div>
            <Link
              to="/demo"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#E5E2D9] bg-[#F6F5F0] px-4 py-2.5 text-sm font-bold text-[#14291E] transition-colors hover:bg-[#ECE9DF]"
            >
              <span>Interactive Demo उघडा ↗</span>
            </Link>
          </article>

          {/* Card 3: Existing */}
          <article className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#E5E2D9] bg-white p-5">
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#946307]">
                03 · EXISTING
              </div>
              <h2 className="font-display text-lg font-extrabold text-[#14291E] sm:text-xl">
                आधीपासून ग्राहक आहात?
              </h2>
              <p className="text-sm leading-relaxed text-[#46574E]">
                माझे खाते, सदस्यत्व व जुन्या डेटाबद्दलच्या सूचना वाचा.
              </p>
            </div>
            <button
              type="button"
              onClick={() => jumpFromStarterCard("12")}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#E5E2D9] bg-[#F6F5F0] px-4 py-2.5 text-sm font-bold text-[#14291E] transition-colors hover:bg-[#ECE9DF]"
            >
              <span>खाते / बॅकअप मदत →</span>
            </button>
          </article>
        </section>

        {/* 3. Interactive Single-Chapter Tabbed Academy Viewer */}
        <section
          id="curriculum"
          className="scroll-mt-20 grid gap-5 lg:grid-cols-[295px_minmax(0,1fr)] lg:items-start lg:gap-7"
        >
          {/* Left Sticky Sidebar (Desktop) + Compact Search & Horizontal Pill Strip (Mobile) */}
          <aside className="min-w-0 rounded-[16px] border border-[#E5E2D9] bg-white p-4 sm:p-5 lg:sticky lg:top-20">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#946307]">
              GAVRAN FARM ACADEMY
            </div>
            <h2 className="mt-1 font-display text-xl font-extrabold text-[#14291E]">
              पूर्ण अभ्यासक्रम
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#46574E] sm:text-sm">
              विभाग निवडा. प्रत्येक विभागात कुठे जायचे, काय भरायचे, उदाहरण आणि चुका दिल्या आहेत.
            </p>

            {/* Search Input */}
            <div className="relative mt-3.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#5B6B62]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="विषय शोधा"
                aria-label="विषय शोधा"
                className="h-10 w-full rounded-xl border border-[#D8D3C5] bg-[#F6F5F0] pl-9 pr-9 text-sm font-medium text-[#14291E] placeholder:text-[#66766D] focus:border-[#14291E] focus:bg-white focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="शोध साफ करा"
                  className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-[#5B6B62] hover:bg-[#E5E2D9] hover:text-[#14291E]"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </div>

            <div className="mt-2.5 flex items-center justify-between text-xs font-bold text-[#5B6B62] tabular-nums">
              <span>
                {filteredChapters.length} / {CHAPTERS.length} <span>धडे</span>
              </span>
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-[#946307] underline"
                >
                  सर्व दाखवा
                </button>
              ) : null}
            </div>

            {/* Mobile Horizontal Scrollable Pill Strip */}
            <nav aria-label="अभ्यासक्रम विभाग मोबाइल" className="mt-3 lg:hidden">
              {filteredChapters.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#CFC9B8] bg-[#F6F5F0] px-3 py-2.5 text-xs font-semibold text-[#46574E]">
                  या शब्दाशी जुळणारा धडा सापडला नाही.
                </p>
              ) : (
                <div className="flex gap-2 overflow-x-auto pb-1.5">
                  {filteredChapters.map((ch) => {
                    const Icon = ch.icon;
                    const isActive = activeChapter.code === ch.code;
                    return (
                      <button
                        key={ch.code}
                        type="button"
                        onClick={() => selectChapter(ch.code, false)}
                        className={cn(
                          "inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                          isActive
                            ? "border-[#14291E] bg-[#14291E] text-white"
                            : "border-[#E5E2D9] bg-[#F6F5F0] text-[#14291E] hover:bg-[#ECE9DF]",
                        )}
                      >
                        <Icon
                          className={cn(
                            "size-3.5 shrink-0",
                            isActive ? "text-[#D99B26]" : "text-[#946307]",
                          )}
                          aria-hidden="true"
                        />
                        <span
                          data-no-translate
                          className={cn(
                            "font-mono text-[11px] font-extrabold tabular-nums",
                            isActive ? "text-[#D99B26]" : "text-[#946307]",
                          )}
                        >
                          {ch.code}
                        </span>
                        <span>{ch.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </nav>

            {/* Desktop Vertical Chapter List (01 to 13) */}
            <nav aria-label="अभ्यासक्रम विभाग" className="mt-3 hidden max-h-[60vh] overflow-y-auto pr-1 lg:block">
              {filteredChapters.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#CFC9B8] bg-[#F6F5F0] px-3 py-3 text-xs font-semibold text-[#46574E]">
                  या शब्दाशी जुळणारा धडा सापडला नाही.
                </p>
              ) : (
                <ul className="grid gap-1">
                  {filteredChapters.map((ch) => {
                    const Icon = ch.icon;
                    const isActive = activeChapter.code === ch.code;
                    return (
                      <li key={ch.code}>
                        <button
                          type="button"
                          onClick={() => selectChapter(ch.code, true)}
                          className={cn(
                            "flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-bold transition-colors sm:text-sm",
                            isActive
                              ? "bg-[#14291E] text-white"
                              : "text-[#253B30] hover:bg-[#F6F5F0]",
                          )}
                        >
                          <Icon
                            className={cn(
                              "size-4 shrink-0",
                              isActive ? "text-[#D99B26]" : "text-[#946307]",
                            )}
                            aria-hidden="true"
                          />
                          <span
                            data-no-translate
                            className={cn(
                              "shrink-0 font-mono text-xs font-extrabold tabular-nums",
                              isActive ? "text-[#D99B26]" : "text-[#946307]",
                            )}
                          >
                            {ch.code}
                          </span>
                          <span className="min-w-0 flex-1 truncate">{ch.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </nav>
          </aside>

          {/* Right Detail Panel: Single Active Chapter Card Only */}
          <div id="active-chapter-card" className="min-w-0 scroll-mt-24">
            {filteredChapters.length === 0 ? (
              <div className="flex flex-col items-center rounded-[16px] border border-dashed border-[#CFC9B8] bg-white px-5 py-12 text-center">
                <p className="text-base font-extrabold text-[#14291E]">
                  या शब्दाशी जुळणारा धडा सापडला नाही.
                </p>
                <p className="mt-1 text-sm text-[#46574E]">
                  कृपया लसीकरण, उधारी, खाद्य, हॅचरी किंवा बॅकअप असे शब्द वापरून पहा.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setQuery("")}
                  className="mt-4 border-[#E5E2D9] bg-[#F6F5F0] font-bold text-[#14291E]"
                >
                  सर्व 13 धडे दाखवा
                </Button>
              </div>
            ) : (
              <article
                key={activeChapter.code}
                className="rounded-[16px] border border-[#E5E2D9] bg-white p-5 shadow-xs sm:p-7"
              >
                {/* Header: Gold badge (01 / 13) + STEP-BY-STEP TRAINING eyebrow + Bold Title */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE3] pb-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      data-no-translate
                      className="inline-flex items-center rounded-lg bg-[#D99B26] px-2.5 py-1 font-mono text-xs font-extrabold text-[#14291E] tabular-nums"
                    >
                      {`${activeChapter.code} / 13`}
                    </span>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#946307]">
                      STEP-BY-STEP TRAINING
                    </span>
                  </div>

                  {activeChapter.proLock ? (
                    <span className="text-xs font-bold text-[#946307]">PRO · सराव मोफत</span>
                  ) : null}
                </div>

                <div className="mt-4 flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#F6F5F0] text-[#14291E]">
                    <ActiveIcon className="size-5 text-[#946307]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-extrabold leading-snug text-[#14291E] sm:text-2xl">
                      {activeChapter.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#46574E] sm:text-base">
                      {activeChapter.summary}
                    </p>
                  </div>
                </div>

                {/* Dark Green "ॲपमध्ये कुठे जायचे?" Box (#14291E) */}
                <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl bg-[#14291E] p-4 text-white sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#D99B26]">
                      ॲपमध्ये कुठे जायचे?
                    </div>
                    <div className="mt-1 break-words text-sm font-bold text-white sm:text-base">
                      {activeChapter.whereToGo}
                    </div>
                  </div>
                  {activeIsLocked ? (
                    <button
                      type="button"
                      onClick={() => openProLock(activeChapter.title)}
                      className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#D99B26] px-3.5 py-2 text-xs font-extrabold text-[#14291E] transition-colors hover:bg-[#e5aa38]"
                    >
                      <Lock className="size-3.5" aria-hidden="true" />
                      <span>{activeChapter.routeLabel}</span>
                    </button>
                  ) : (
                    <Link
                      to={activeChapter.route}
                      className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#D99B26] px-3.5 py-2 text-xs font-extrabold text-[#14291E] transition-colors hover:bg-[#e5aa38]"
                    >
                      <span>{activeChapter.routeLabel}</span>
                      <ChevronRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>

                {/* "✦ सुरुवातीला ही माहिती तयार ठेवा" Soft Cream Callout */}
                <div className="mt-4 rounded-xl border border-[#E5E2D9] bg-[#F6F5F0] p-4">
                  <div className="text-xs font-extrabold text-[#14291E] sm:text-sm">
                    ✦ सुरुवातीला ही माहिती तयार ठेवा
                  </div>
                  <ul className="mt-2 grid gap-1.5">
                    {activeChapter.readyList.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#354B40] sm:text-sm"
                      >
                        <span className="mt-0.5 font-extrabold text-[#946307]" aria-hidden="true">
                          •
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* "नेमके काय करायचे?" Numbered Steps (01, 02, 03, 04) */}
                <div className="mt-5">
                  <div className="text-sm font-extrabold text-[#14291E] sm:text-base">
                    नेमके काय करायचे?
                  </div>
                  <ol className="mt-3 grid gap-2.5">
                    {activeChapter.steps.map((step, index) => (
                      <li
                        key={step}
                        className="flex items-start gap-3 rounded-xl border border-[#EFECE3] bg-white p-3.5"
                      >
                        <span
                          data-no-translate
                          className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#14291E] font-mono text-xs font-extrabold text-[#D99B26] tabular-nums"
                        >
                          0{index + 1}
                        </span>
                        <span className="pt-0.5 text-sm leading-relaxed text-[#253B30]">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Side-by-Side Comparison Boxes: भरलेले उदाहरण vs चूक टाळा / तपासा */}
                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-[#BFE3CE] bg-[#EEF8F2] p-4">
                    <div className="text-xs font-extrabold text-[#145334] sm:text-sm">
                      ☑ भरलेले उदाहरण
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#1E4731] sm:text-sm">
                      {activeChapter.example}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#EAD6A7] bg-[#FDF8EA] p-4">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#7D4E07] sm:text-sm">
                      <AlertTriangle className="size-4 shrink-0 text-[#B45309]" aria-hidden="true" />
                      <span>⚠ चूक टाळा / तपासा</span>
                    </div>
                    <ul className="mt-1.5 grid gap-1.5">
                      {activeChapter.mistakes.map((mistake) => (
                        <li
                          key={mistake}
                          className="text-xs leading-relaxed text-[#573A06] sm:text-sm"
                        >
                          • {mistake}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Previous / Next Chapter Navigation Buttons */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE3] pt-4">
                  <button
                    type="button"
                    disabled={!prevChapter}
                    onClick={() => prevChapter && selectChapter(prevChapter.code, true)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#E5E2D9] bg-[#F6F5F0] px-4 py-2 text-sm font-bold text-[#14291E] transition-colors hover:bg-[#ECE9DF] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>← मागचा विभाग</span>
                  </button>

                  <button
                    type="button"
                    disabled={!nextChapter}
                    onClick={() => nextChapter && selectChapter(nextChapter.code, true)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#14291E] px-5 py-2 text-sm font-extrabold text-white transition-colors hover:bg-[#1E382B] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>पुढचा विभाग →</span>
                  </button>
                </div>
              </article>
            )}
          </div>
        </section>

        {/* 4. Realistic "एक दिवस: सर्व नोंदी कशा जोडतात?" 4-Card Visual Example */}
        <section className="rounded-[16px] border border-[#E5E2D9] bg-white p-5 sm:p-7">
          <div className="max-w-2xl">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#946307]">
              PRACTICAL WORKFLOW
            </div>
            <h2 className="mt-1 font-display text-xl font-extrabold text-[#14291E] sm:text-2xl">
              एक दिवस: सर्व नोंदी कशा जोडतात?
            </h2>
            <p className="mt-1 text-sm text-[#46574E]">
              एका दिवसातील फक्त ३ छोट्या नोंदींमधून संपूर्ण साठा आणि उधारी हिशोब आपोआप तयार होतो
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ONE_DAY_EXAMPLE.map((card, idx) => (
              <div
                key={card.value}
                className={cn(
                  "flex flex-col justify-between gap-2.5 rounded-2xl border bg-[#F6F5F0] p-4",
                  card.tint,
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-[#946307] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn("grid size-9 place-items-center rounded-xl text-lg", card.badge)}
                  >
                    {card.emoji}
                  </span>
                </div>
                <div className={cn("mt-1 font-display text-2xl font-extrabold tabular-nums", card.valueInk)}>
                  {card.value}
                </div>
                <div>
                  <div className="text-xs font-extrabold text-[#14291E]">{card.label}</div>
                  <div className="mt-0.5 text-xs font-semibold text-[#46574E]">{card.effect}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E2D9] bg-[#F6F5F0] px-4 py-3 text-xs font-bold text-[#14291E] sm:text-sm">
            <span>
              दिवसाअखेर डॅशबोर्डवर आपोआप दिसणारे आकडे: 60 अंडी शिल्लक · 5 kg खाद्य वजा · ₹200 रोख जमा ·
              ₹160 उधारी बाकी
            </span>
            <Link to="/demo" className="inline-flex shrink-0 items-center gap-1 text-[#946307] underline">
              <span>प्रत्यक्ष सराव करा</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </section>

        {/* 5. Expandable FAQ Accordion */}
        <section id="faq" className="rounded-[16px] border border-[#E5E2D9] bg-white p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#946307]">
                COMMON QUESTIONS
              </div>
              <h2 className="mt-1 font-display text-xl font-extrabold text-[#14291E] sm:text-2xl">
                तुमचे महत्त्वाचे प्रश्न
              </h2>
              <p className="mt-1 text-sm text-[#46574E]">
                ॲप वापरताना नेहमी विचारले जाणारे प्रश्न व त्यांची उत्तरे
              </p>
            </div>
            <HelpCircle className="size-5 shrink-0 text-[#14291E]" aria-hidden="true" />
          </div>

          <Accordion type="single" collapsible className="mt-4 w-full divide-y divide-[#EFECE3]">
            {FAQS.map((item, index) => (
              <AccordionItem key={item.q} value={`faq-${index}`} className="border-b-0">
                <AccordionTrigger className="min-h-[48px] py-3.5 text-left text-sm font-extrabold text-[#14291E] hover:text-[#946307] hover:no-underline sm:text-base">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-xs leading-relaxed text-[#46574E] sm:text-sm">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </div>

      {/* 6. Bottom Banner CTA */}
      <section className="overflow-hidden rounded-3xl border border-[#1E382B] bg-[#14291E] p-5 text-white shadow-card sm:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl space-y-1.5">
            <h2 className="font-display text-xl font-extrabold text-white sm:text-2xl">
              आधी शिका, मग तुमचा खरा फार्म सुरू करा
            </h2>
            <p className="text-xs leading-relaxed text-[#C9D6CE] sm:text-sm">
              सराव डेमोमध्ये बिनधास्त क्लिक करून पहा — तुमच्या खऱ्या फार्मच्या नोंदींवर कोणताही परिणाम होत
              नाही.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              asChild
              size="lg"
              className="min-h-[46px] rounded-xl bg-[#D99B26] font-extrabold text-[#14291E] hover:bg-[#e5aa38]"
            >
              <Link to="/demo">
                <Sparkles className="size-4" aria-hidden="true" />
                <span>मोफत डेमो →</span>
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="min-h-[46px] rounded-xl border-[#2C503E] bg-[#1E382B]/75 font-extrabold text-white hover:bg-[#1E382B] hover:text-white"
            >
              <Link to="/">
                <span>माझा फार्म उघडा ↗</span>
              </Link>
            </Button>
            <button
              type="button"
              onClick={() => scrollToSection("curriculum")}
              className="inline-flex min-h-[46px] items-center gap-1 rounded-xl px-3 text-xs font-bold text-[#D99B26] hover:underline"
            >
              <ArrowDown className="size-3.5 rotate-180" aria-hidden="true" />
              <span>वर जा</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
