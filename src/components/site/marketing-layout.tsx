import { Link } from "@tanstack/react-router";
import {
  Check,
  ChevronDown,
  Globe,
  Mail,
  Menu,
  MessageCircle,
  ShoppingBag,
  User,
  UserCheck,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSyncState } from "@/lib/farm/cloud-sync";
import { LANGS, setLang, useLang, useTranslationReady } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const WHATSAPP_URL =
  "https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%20GavRan%20Farm%2C%20%E0%A4%AE%E0%A4%B2%E0%A4%BE%20%E0%A4%AE%E0%A4%BE%E0%A4%B9%E0%A4%BF%E0%A4%A4%E0%A5%80%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87.";

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    href: "https://instagram.com/gavranfarm",
    path: "M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9zm9.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  },
  {
    name: "Facebook",
    href: "https://facebook.com/gavranfarm",
    path: "M13.5 21v-8h2.6l.4-3h-3V8.2c0-.9.3-1.5 1.6-1.5H16.6V4a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.1H8v3h2.4v8h3.1z",
  },
  {
    name: "YouTube",
    href: "https://youtube.com/@gavranfarm",
    path: "M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28.6 28.6 0 0 0 2 12a28.6 28.6 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28.6 28.6 0 0 0 22 12a28.6 28.6 0 0 0-.4-4.8zM10 15.2V8.8l5.4 3.2-5.4 3.2z",
  },
  {
    name: "Telegram",
    href: "https://t.me/gavranfarm",
    path: "M20.7 4.4 3.5 11.1c-1.2.5-1.2 1.2-.2 1.5l4.4 1.4 10.2-6.4c.5-.3.9-.1.6.2l-8.3 7.5-.3 4.6c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.1-1.9z",
  },
] as const;

const MARKETING_LANG_NAMES: Record<(typeof LANGS)[number]["id"], string> = {
  mr: "मराठी",
  hi: "हिंदी",
  en: "English",
};

function MarketingLangDropdown() {
  const lang = useLang();
  const activeLabel = LANGS.find((o) => o.id === lang)?.label ?? "मरा";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="भाषा निवडा / Select Language"
          className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#F2C45A]/45 bg-[#133B2E] px-2.5 text-xs font-bold text-[#FAF8F2] transition-colors hover:border-[#F2C45A] hover:text-[#F2C45A]"
        >
          <Globe className="size-3.5 shrink-0 text-[#F2C45A]" aria-hidden="true" />
          <span>{activeLabel}</span>
          <ChevronDown className="size-3 shrink-0 opacity-80" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-[140px] rounded-xl border-card-line bg-card p-1 text-foreground shadow-card"
      >
        {LANGS.map((opt) => {
          const active = lang === opt.id;
          return (
            <DropdownMenuItem
              key={opt.id}
              onClick={() => setLang(opt.id)}
              className={cn(
                "flex min-h-[38px] cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-bold",
                active ? "bg-tint-green text-primary" : "text-foreground",
              )}
            >
              <span>{MARKETING_LANG_NAMES[opt.id]}</span>
              {active ? <Check className="size-3.5 shrink-0 text-primary" /> : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function MarketingLayout({ children }: { children: ReactNode }) {
  useTranslationReady();
  const lang = useLang();
  const sync = useSyncState();
  const [mobileMenu, setMobileMenu] = useState(false);

  const isSignedIn = sync.status !== "signed-out";
  const accountLabel = sync.displayName ?? sync.email?.split("@")[0] ?? null;

  const l = (mr: string, hi: string, en: string) => (lang === "hi" ? hi : lang === "en" ? en : mr);

  const navItems = [
    { to: "/site" as const, label: l("मुख्य", "मुख्य", "Home") },
    { to: "/about" as const, label: l("आमच्याबद्दल", "हमारे बारे में", "About") },
    { to: "/plans" as const, label: l("डिजिटल स्टोअर", "डिजिटल स्टोर", "Digital Store") },
  ];

  return (
    <div
      data-no-translate
      className="min-h-dvh bg-[#0C261D] text-[#F5F2E9] selection:bg-[#F2C45A] selection:text-[#0C261D]"
    >
      {/* Top Marketing Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0C261D]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3 lg:px-8">
          {/* Left: Logo + Tagline */}
          <Link to="/site" className="flex min-w-0 items-center gap-2 sm:gap-3">
            <img
              src="/logo-mark.png"
              alt="GavRan Farm"
              width={40}
              height={40}
              className="size-8 shrink-0 rounded-full border border-[#F2C45A]/50 bg-[#F5F2E9] sm:size-10"
            />
            <div className="min-w-0 leading-tight">
              <div className="whitespace-nowrap font-brand text-base font-extrabold text-[#FAF8F2] sm:text-lg">
                GavRan <span className="text-[#F2C45A]">Farm</span>
              </div>
              <div className="whitespace-nowrap text-[10.5px] font-medium leading-tight text-[#F7E3A8]/95 sm:text-xs">
                {l(
                  "मातीचा सुगंध, तंत्रज्ञानाची साथ",
                  "मिट्टी की खुशबू, तकनीक का साथ",
                  "Essence of Soil, Power of Technology",
                )}
              </div>
            </div>
          </Link>

          {/* Desktop Center/Right Nav */}
          <div className="hidden items-center gap-6 lg:flex">
            <nav aria-label="मुख्य नेव्हिगेशन" className="flex items-center gap-6">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  activeOptions={{ exact: true }}
                  className="whitespace-nowrap shrink-0 text-sm font-semibold text-[#F5F2E9]/85 transition-colors hover:text-[#F2C45A] hover:underline hover:underline-offset-4 data-[status=active]:text-[#F2C45A]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3 shrink-0">
              <MarketingLangDropdown />

              <Link
                to="/plans"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#F2C45A] px-4 py-2 text-sm font-extrabold text-[#0C261D] transition-transform hover:brightness-95 active:scale-[0.98]"
              >
                {isSignedIn ? (
                  <UserCheck className="size-4 shrink-0" />
                ) : (
                  <User className="size-4 shrink-0" />
                )}
                <span>
                  {isSignedIn && accountLabel
                    ? accountLabel
                    : l("माझे खाते व प्लॅन", "मेरा खाता व प्लान", "Account & Plans")}
                </span>
              </Link>
            </div>
          </div>

          {/* Mobile Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
            <MarketingLangDropdown />

            <button
              type="button"
              aria-label={mobileMenu ? "मेनू बंद करा" : "मेनू उघडा"}
              aria-expanded={mobileMenu}
              onClick={() => setMobileMenu((v) => !v)}
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-[#133B2E] text-[#FAF8F2] sm:size-11"
            >
              {mobileMenu ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenu ? (
          <nav
            aria-label="मोबाईल मेनू"
            className="grid gap-1.5 border-t border-white/10 bg-[#0C261D] px-4 py-3 lg:hidden"
          >
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenu(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-semibold text-[#F5F2E9] hover:bg-[#133B2E] data-[status=active]:bg-[#133B2E] data-[status=active]:text-[#F2C45A]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/plans"
              onClick={() => setMobileMenu(false)}
              className="mt-1 flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#F2C45A] px-4 text-sm font-extrabold text-[#0C261D]"
            >
              {isSignedIn ? (
                <UserCheck className="size-4 shrink-0" />
              ) : (
                <User className="size-4 shrink-0" />
              )}
              <span>
                {isSignedIn && accountLabel
                  ? accountLabel
                  : l("माझे खाते व प्लॅन", "मेरा खाता व प्लान", "Account & Plans")}
              </span>
            </Link>
          </nav>
        ) : null}
      </header>

      {/* Main Content */}
      <main>{children}</main>

      {/* Full Marketing Footer */}
      <footer className="relative overflow-hidden border-t border-white/10 bg-[#0C261D] text-[#F5F2E9]">
        <div className="relative z-10 mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:gap-8 sm:px-6 sm:py-12 lg:grid-cols-4 lg:px-8">
          {/* Left: Brand Logo, Motto & Social Media Links */}
          <div className="grid min-w-0 content-start gap-4 lg:col-span-1">
            <div className="flex items-center gap-3">
              <img
                src="/logo-mark.png"
                alt="GavRan Farm"
                className="size-10 rounded-full border border-[#F2C45A]/50 bg-[#F5F2E9]"
              />
              <div>
                <div className="font-brand text-xl font-extrabold text-[#FAF8F2]">
                  GavRan <span className="text-[#F2C45A]">Farm</span>
                </div>
                <div className="text-xs text-[#F5F2E9]/70">
                  {l(
                    "मातीचा सुगंध · तंत्रज्ञानाची साथ",
                    "मिट्टी की खुशबू · तकनीक का साथ",
                    "Essence of Soil · Power of Technology",
                  )}
                </div>
              </div>
            </div>
            <p className="text-sm font-bold leading-relaxed text-[#F2C45A]/95">
              {l(
                "पाटणच्या मातीचा अस्सल गावरान ठेवा.",
                "पाटण की मिट्टी की असली देसी विरासत।",
                "Authentic Desi Heritage of Patan's Soil.",
              )}
            </p>
            <p className="text-xs leading-relaxed text-[#F5F2E9]/75">
              {l(
                "मु. पो. वाडीकोतावडे, ता. पाटण, जिल्हा सातारा, महाराष्ट्र",
                "मु. पो. वाडीकोतावडे, ता. पाटण, जिला सातारा, महाराष्ट्र",
                "Wadikotawade, Tal. Patan, Dist. Satara, Maharashtra",
              )}
            </p>
            <div className="flex items-center gap-2.5">
              {SOCIAL_LINKS.map((soc) => (
                <a
                  key={soc.name}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={soc.name}
                  title={soc.name}
                  className="grid size-10 place-items-center rounded-xl border border-white/15 bg-[#133B2E] text-[#F2C45A] transition-colors hover:border-[#F2C45A]"
                >
                  <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                    <path d={soc.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Right Col 1: उत्पादने */}
          <div>
            <h3 className="font-display text-sm font-extrabold text-[#F2C45A]">
              {l("उत्पादने", "उत्पाद", "Products")}
            </h3>
            <ul className="mt-3 grid gap-2 text-sm text-[#F5F2E9]/80">
              <li>
                <Link to="/plans" className="hover:text-[#F2C45A] hover:underline">
                  {l(
                    "गावरान कोंबडीपालन eBook (₹99)",
                    "गावरान मुर्गीपालन eBook (₹99)",
                    "GavRan Poultry eBook (₹99)",
                  )}
                </Link>
              </li>
              <li>
                <Link to="/plans" className="hover:text-[#F2C45A] hover:underline">
                  {l("फार्म स्मार्ट ट्रॅकर PRO", "फार्म स्मार्ट ट्रैकर PRO", "Farm Smart Tracker PRO")}
                </Link>
              </li>
              <li>
                <Link to="/demo" className="hover:text-[#F2C45A] hover:underline">
                  {l("सराव डेमो", "अभ्यास डेमो", "Interactive Practice Demo")}
                </Link>
              </li>
              <li>
                <Link to="/showcase" className="hover:text-[#F2C45A] hover:underline">
                  {l("थेट फार्म उत्पादने", "सीधे फार्म उत्पाद", "Direct Farm Products")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Right Col 2: GavRan Farm */}
          <div>
            <h3 className="font-display text-sm font-extrabold text-[#F2C45A]">GavRan Farm</h3>
            <ul className="mt-3 grid gap-2 text-sm text-[#F5F2E9]/80">
              <li>
                <Link to="/site" className="hover:text-[#F2C45A] hover:underline">
                  {l("मुख्य पान", "मुख्य पृष्ठ", "Home")}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F2C45A] hover:underline">
                  {l("आमच्याबद्दल", "हमारे बारे में", "About Us")}
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-[#F2C45A] hover:underline">
                  {l("स्मार्ट ट्रॅकर ॲप", "स्मार्ट ट्रैकर ऐप", "Smart Tracker App")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Right Col 3: धोरणे व मदत */}
          <div>
            <h3 className="font-display text-sm font-extrabold text-[#F2C45A]">
              {l("धोरणे व मदत", "नीतियां व सहायता", "Policies & Support")}
            </h3>
            <ul className="mt-3 grid gap-2 text-sm text-[#F5F2E9]/80">
              <li>
                <Link to="/privacy" className="hover:text-[#F2C45A] hover:underline">
                  {l("गोपनीयता धोरण", "गोपनीयता नीति", "Privacy Policy")}
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#F2C45A] hover:underline">
                  {l("अटी व शर्ती", "नियम व शर्तें", "Terms of Service")}
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="hover:text-[#F2C45A] hover:underline">
                  {l("परतावा व रद्द धोरण", "रिफंड व रद्दीकरण नीति", "Refund & Cancellation")}
                </Link>
              </li>
              <li>
                <Link to="/digital-delivery" className="hover:text-[#F2C45A] hover:underline">
                  {l("डिजिटल वितरण", "डिजिटल डिलीवरी", "Digital Delivery")}
                </Link>
              </li>
              <li className="pt-1">
                <a
                  href="mailto:support@gavranfarm.in"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2C45A] hover:underline"
                >
                  <Mail className="size-3.5" />
                  <span>support@gavranfarm.in</span>
                </a>
              </li>
              <li>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5F2E9]/85 hover:text-[#F2C45A]"
                >
                  <MessageCircle className="size-3.5 text-[#22A85A]" />
                  <span>WhatsApp: +91 9185266472</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Strip + Large Background Watermark */}
        <div className="relative border-t border-white/10 bg-[#081C15]">
          <div className="relative z-10 mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-[#F5F2E9]/70 sm:px-6 lg:px-8">
            <span>© 2026 GavRan Farm · Desi • Fresh • Healthy</span>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="https://gavranfarm.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#F2C45A]"
              >
                <Globe className="size-3.5" />
                <span>gavranfarm.in</span>
              </a>
              <Link to="/plans" className="inline-flex items-center gap-1 hover:text-[#F2C45A]">
                <ShoppingBag className="size-3.5" />
                <span>{l("डिजिटल स्टोअर", "डिजिटल स्टोर", "Digital Store")}</span>
              </Link>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none select-none overflow-hidden px-2 pb-2 pt-1 text-center font-brand text-[clamp(2.5rem,11.5vw,9.5rem)] font-extrabold leading-[0.88] text-[#F5F2E9]/[0.06]"
          >
            GavRan Farm
          </div>
        </div>
      </footer>
    </div>
  );
}
