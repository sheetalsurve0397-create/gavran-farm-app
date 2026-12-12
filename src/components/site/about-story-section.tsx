import { Eye, HeartHandshake, ShieldCheck, Sparkles, Sprout, Target } from "lucide-react";
import { useLang } from "@/lib/i18n";

export function AboutStorySection({ expanded = false }: { expanded?: boolean }) {
  const lang = useLang();
  const l = (mr: string, hi: string, en: string) => (lang === "hi" ? hi : lang === "en" ? en : mr);

  const pillars = [
    {
      title: l("सोपेपणा", "सरलता", "Simplicity"),
      desc: l(
        "अंगठ्याच्या एका स्पर्शात रोजची अंडी, खाद्य, खर्च आणि पक्ष्यांची नोंद — कोणत्याही गुंतागुंतीशिवाय आणि स्वतःच्या भाषेत.",
        "अंगूठे के एक स्पर्श में रोज़ के अंडे, दाना, खर्च और पक्षियों की नोंद — बिना किसी जटिलता के अपनी भाषा में।",
        "Log daily eggs, feed, expenses, and flock records with a single tap — clear, fast, and in your own language.",
      ),
      icon: Sparkles,
    },
    {
      title: l("पारदर्शकता", "पारदर्शिता", "Transparency"),
      desc: l(
        "विक्री, प्रत्यक्ष वसुली, ग्राहकांची उधारी बाकी आणि पुरवठादारांचे देणे स्पष्टपणे वेगळे दिसते; कोणताही छुपा खर्च नाही.",
        "बिक्री, वास्तविक वसूली, ग्राहक उधारी और सप्लायर देय स्पष्ट रूप से अलग दिखते हैं; कोई छिपा शुल्क नहीं।",
        "Sales, actual cash recovery, pending credit, and supplier dues stay clearly separated with zero hidden surprises.",
      ),
      icon: Eye,
    },
    {
      title: l("विश्वास आणि सुरक्षितता", "विश्वास और सुरक्षा", "Trust & Safety"),
      desc: l(
        "शेतकऱ्याचा डेटा सुरक्षित राहतो, इंटरनेट नसतानाही ऑफलाईन काम चालते आणि गरज पडल्यास डेटा बॅकअप घेता येतो.",
        "किसान का डेटा सुरक्षित रहता है, बिना इंटरनेट के भी ऑफलाइन काम चलता है और कभी भी डेटा बैकअप लिया जा सकता है।",
        "Your farm records stay safe on your device, work offline anywhere in the village, and export anytime for backup.",
      ),
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="grid gap-8 sm:gap-12">
      {/* Story + Mission + Dream */}
      <section id="about-story" className="scroll-mt-20 grid gap-5 sm:gap-6">
        <div className="max-w-3xl">
          <div className="text-xs font-bold text-[#F2C45A]">
            {l(
              "— आमचा प्रवास · वाडीकोतावडे ते डिजिटल फार्म",
              "— हमारी यात्रा · वाडीकोतावडे से डिजिटल फार्म",
              "— Our Journey · Wadikotawade to Digital Farming",
            )}
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold leading-tight text-[#F2C45A] sm:mt-2 sm:text-4xl">
            {l(
              "शेतकऱ्यांची मेहनत आणि पारंपरिक गावरान कुक्कुटपालनाला आधुनिक तंत्रज्ञानाची जोड",
              "किसानों की मेहनत और पारंपरिक देसी मुर्गीपालन को आधुनिक तकनीक का साथ",
              "Pairing farmers' dedication and traditional backyard poultry with modern digital tools",
            )}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#F5F2E9]/85 sm:text-base">
            {l(
              "गावरान कोंबडीपालन हे ग्रामीण कुटुंबांच्या स्वावलंबनाचे महत्त्वाचे साधन आहे. पण अंडी उत्पादन, खाद्य खर्च, लसीकरण तारखा आणि उधारी हिशोब वहीत हरवल्यामुळे अनेक शेतकऱ्यांचा नफा समजत नव्हता. हीच अडचण ओळखून सातारा जिल्ह्यातील पाटण तालुक्यातून GavRan Farm ची सुरुवात झाली.",
              "देसी मुर्गीपालन ग्रामीण परिवारों की आत्मनिर्भरता का मजबूत आधार है। लेकिन अंडा उत्पादन, दाना खर्च, टीकाकरण तारीख और उधारी हिसाब कॉपी में खो जाने से किसानों को सही मुनाफा समझ नहीं आता था। इसी समस्या को हल करने के लिए सतारा के पाटण से GavRan Farm की शुरुआत हुई।",
              "Desi poultry farming supports thousands of rural households, yet paper notebooks often lose daily egg counts, feed spend, vaccine dates, and credit dues. Born in Patan, Satara, GavRan Farm bridges that gap with practical guidance and simple farm software.",
            )}
          </p>
          {expanded ? (
            <p className="mt-3 text-base leading-relaxed text-[#F5F2E9]/80">
              {l(
                "प्रत्यक्ष शेडमधील अनुभव, लहान-मोठ्या शेतकऱ्यांशी संवाद आणि तंत्रज्ञानाची सोपी मांडणी एकत्र आणून आम्ही 15 धड्यांची मराठी मार्गदर्शिका व ऑफलाईन-चालणारा Smart Tracker तयार केला आहे — जेणेकरून गावातील प्रत्येक शेतकरी आत्मविश्वासाने नफ्याचा व्यवसाय उभारू शकेल.",
                "शेड के वास्तविक अनुभव, किसानों से संवाद और सरल तकनीक को जोड़कर हमने 15 अध्यायों की मराठी मार्गदर्शिका और ऑफलाइन चलने वाला Smart Tracker बनाया है — ताकि हर ग्रामीण किसान आत्मविश्वास के साथ लाभदायक व्यवसाय खड़ा कर सके।",
                "Combining hands-on shed experience with farmer feedback, we created both a practical 15-chapter Marathi e-book and an offline-capable Smart Tracker so every rural poultry entrepreneur can run a profitable, organized farm.",
              )}
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-3xl border border-white/12 bg-[#133B2E] p-4 sm:p-6">
            <div className="inline-flex size-10 items-center justify-center rounded-2xl bg-[#F2C45A]/15 text-[#F2C45A] sm:size-11">
              <Target className="size-5" />
            </div>
            <h3 className="mt-3.5 font-display text-lg font-extrabold text-[#F2C45A] sm:mt-4 sm:text-xl">
              {l("आमचे ध्येय", "हमारा ध्येय", "Our Mission")}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#F5F2E9]/85 sm:text-base">
              {l(
                "शेतकऱ्यांना त्यांच्या स्वतःच्या मराठी भाषेत अशी सोपी डिजिटल साधने आणि अचूक मार्गदर्शन देणे, ज्यामुळे रोजचा हिशोब, लसीकरण व नफा-तोटा क्षणात समजेल.",
                "किसानों को उनकी अपनी भाषा में ऐसे सरल डिजिटल साधन और सटीक मार्गदर्शन देना, जिससे रोज़ का हिसाब, टीकाकरण और मुनाफा तुरंत समझ आए।",
                "To equip farmers with accessible digital tools and practical knowledge in their own language, making daily accounting, vaccination, and profitability effortless.",
              )}
            </p>
          </article>

          <article className="rounded-3xl border border-white/12 bg-[#133B2E] p-4 sm:p-6">
            <div className="inline-flex size-10 items-center justify-center rounded-2xl bg-[#F2C45A]/15 text-[#F2C45A] sm:size-11">
              <Sprout className="size-5" />
            </div>
            <h3 className="mt-3.5 font-display text-lg font-extrabold text-[#F2C45A] sm:mt-4 sm:text-xl">
              {l("आमचे स्वप्न", "हमारा सपना", "Our Vision")}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#F5F2E9]/85 sm:text-base">
              {l(
                "गावातील तरुणांसाठी व महिला बचत गटांसाठी गावरान कुक्कुटपालनातून आधुनिक, सन्मानाची आणि शाश्वत उद्योजकतेची संधी निर्माण करणे.",
                "गाँव के युवाओं और महिला समूहों के लिए देसी मुर्गीपालन से आधुनिक, सम्मानजनक और टिकाऊ उद्यमिता के अवसर पैदा करना।",
                "To create dignified, modern, and sustainable rural entrepreneurship opportunities in indigenous poultry farming for village youth and families.",
              )}
            </p>
          </article>
        </div>

        {/* Brand Declaration Banner */}
        <div className="rounded-3xl border border-[#F2C45A]/40 bg-gradient-to-r from-[#133B2E] via-[#174637] to-[#133B2E] p-4 text-center sm:p-6">
          <div className="mx-auto inline-flex items-center gap-2 text-xs font-bold text-[#F2C45A]">
            <HeartHandshake className="size-4" />
            <span>{l("ब्रँड घोषणा", "ब्रांड संकल्प", "Brand Promise")}</span>
          </div>
          <p className="mt-2 font-display text-lg font-extrabold text-[#FAF8F2] sm:text-2xl">
            {l(
              "पाटणच्या मातीचा अस्सल गावरान ठेवा.",
              "पाटण की मिट्टी की असली देसी विरासत।",
              "Authentic Desi Heritage of Patan's Soil.",
            )}
          </p>
          <p className="mt-1.5 font-brand text-sm font-extrabold text-[#F2C45A] sm:text-base">
            — GavRan Farm: Learn. Grow. Succeed.
          </p>
        </div>
      </section>

      {/* Vision: GavRan Farm चा दृष्टिकोन */}
      <section className="grid gap-5 sm:gap-6">
        <div>
          <div className="text-xs font-bold text-[#F2C45A]">
            {l("— आमचे वचन", "— हमारा वादा", "— Our Promise")}
          </div>
          <h2 className="mt-1.5 font-display text-xl font-extrabold text-[#F2C45A] sm:text-3xl">
            {l("GavRan Farm चा दृष्टिकोन", "GavRan Farm का दृष्टिकोण", "The GavRan Farm Perspective")}
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {pillars.map((item) => (
            <article
              key={item.title}
              className="rounded-3xl border border-white/12 bg-[#133B2E] p-4 transition-colors hover:border-[#F2C45A]/45 sm:p-6"
            >
              <div className="inline-flex size-10 items-center justify-center rounded-2xl bg-[#F2C45A]/15 text-[#F2C45A] sm:size-11">
                <item.icon className="size-5" />
              </div>
              <h3 className="mt-3.5 font-display text-lg font-extrabold text-[#FAF8F2] sm:mt-4 sm:text-xl">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#F5F2E9]/80">{item.desc}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
