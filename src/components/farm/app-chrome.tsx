import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Bell,
  BookOpen,
  Boxes,
  CalendarClock,
  Check,
  ChevronDown,
  ClipboardList,
  Clock,
  Crown,
  Eye,
  FileSpreadsheet,
  Globe,
  HandCoins,
  Home,
  KeyRound,
  Layers,
  Lock,
  Menu,
  MessageCircle,
  PackageCheck,
  Plus,
  Receipt,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Wallet,
  Wheat,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ProfileAvatar } from "@/components/farm/account-sync";
import { useForms } from "@/components/farm/forms-context";
import { useEffectiveAdmin, useIsProLocked } from "@/components/farm/pro-activation";
import { PWAInstallButton, PWAInstallMenuItem } from "@/components/farm/pwa-install";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { feedStock, pendingTasks } from "@/lib/farm/calc";
import { useSyncState } from "@/lib/farm/cloud-sync";
import { addDays, formatDate } from "@/lib/farm/dates";
import { fmtKg, fmtNum } from "@/lib/farm/format";
import { clearAdminOwner, toggleAdminLockPreview } from "@/lib/farm/pro";
import { farm, setDemoMode, useDemoMode, useFarm } from "@/lib/farm/store";
import { useToday } from "@/lib/farm/use-today";
import { usePWAInstall } from "@/hooks/use-pwa";
import { LANGS, setLang, useLang } from "@/lib/i18n";
import { PURCHASES } from "@/lib/plans";
import { cn } from "@/lib/utils";

const LANG_FULL_NAMES: Record<(typeof LANGS)[number]["id"], string> = {
  mr: "मराठी",
  hi: "हिंदी",
  en: "English",
};

function LangPicker() {
  const lang = useLang();
  const activeLabel = LANGS.find((l) => l.id === lang)?.label ?? "मरा";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-no-translate
          aria-label="भाषा निवडा / Select Language"
          className="inline-flex h-7 shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full border border-gold/45 bg-primary-deep px-1.5 text-[10.5px] font-bold text-pine-foreground transition-colors hover:border-gold hover:text-gold sm:h-8 sm:gap-1 sm:px-2.5 sm:text-xs"
        >
          <Globe className="size-3 shrink-0 text-gold sm:size-3.5" aria-hidden="true" />
          <span>{activeLabel}</span>
          <ChevronDown className="size-2.5 shrink-0 opacity-80 sm:size-3" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        data-no-translate
        className="min-w-[140px] rounded-xl border-card-line bg-card p-1 text-foreground shadow-card"
      >
        {LANGS.map((l) => {
          const active = lang === l.id;
          return (
            <DropdownMenuItem
              key={l.id}
              onClick={() => setLang(l.id)}
              className={cn(
                "flex min-h-[38px] cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-bold",
                active ? "bg-tint-green text-primary" : "text-foreground",
              )}
            >
              <span>{LANG_FULL_NAMES[l.id]}</span>
              {active ? <Check className="size-3.5 shrink-0 text-primary" /> : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type NavEntry = {
  label: string;
  icon: typeof Home;
  proLock?: boolean;
} & (
  | {
      to: string;
      hash?: string;
      exact?: boolean;
      href?: never;
    }
  | {
      href: string;
      to?: never;
      hash?: never;
      exact?: never;
    }
);

type NavGroup = {
  title: string;
  pro?: boolean;
  items: NavEntry[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    title: "मुख्य",
    items: [
      { to: "/", label: "मुख्य", icon: Home, exact: true },
      { to: "/reports", label: "आढावा", icon: BarChart3 },
      { to: "/entry", label: "नोंद भरा", icon: Plus, exact: true, proLock: true },
      { to: "/tasks", label: "स्मरणपत्रे", icon: Bell },
    ],
  },
  {
    title: "फार्म",
    items: [
      { to: "/batches", label: "बॅचेस", icon: Layers, exact: true, proLock: true },
      { to: "/feed-health", label: "खाद्य व आरोग्य", icon: Wheat, exact: true, proLock: true },
      { to: "/demo", label: "सराव डेमो", icon: Sparkles, exact: true },
    ],
  },
  {
    title: "व्यवसाय",
    pro: true,
    items: [
      { to: "/feed-health", hash: "stock", label: "स्टॉक", icon: Boxes, proLock: true },
      { to: "/transfer", label: "ट्रान्स्फर", icon: ArrowLeftRight, exact: true, proLock: true },
      { to: "/pos", label: "बिलिंग (POS)", icon: ShoppingCart, exact: true, proLock: true },
      { to: "/showcase", label: "ऑर्डर्स", icon: ClipboardList, exact: true, proLock: true },
      { to: "/purchases", label: "खरेदी", icon: ShoppingBag, exact: true, proLock: true },
    ],
  },
  {
    title: "पैसे",
    items: [
      { to: "/accounts", label: "हिशोब", icon: Wallet, proLock: true },
      { to: "/credits", label: "ग्राहक / उधारी", icon: HandCoins, proLock: true },
      { to: "/suppliers", label: "पुरवठादार / देणी", icon: Receipt, exact: true, proLock: true },
      { to: "/monthly", label: "मासिक अहवाल", icon: FileSpreadsheet, proLock: true },
    ],
  },
  {
    title: "सेटअप",
    items: [
      { to: "/more", label: "फार्म सेटिंग्ज", icon: Settings },
      { to: "/guide", label: "संपूर्ण मार्गदर्शिका", icon: BookOpen, exact: true },
      { to: "/plans", label: "माझे खाते व प्लॅन", icon: Crown },
      { href: "https://gavranfarm.in", label: "GavRan वेबसाइट", icon: ShoppingBag },
      { to: "/about", label: "आमच्याबद्दल", icon: BookOpen, exact: true },
    ],
  },
];

type SearchPageEntry =
  | { to: string; href?: never; label: string; proLock: boolean }
  | { href: string; to?: never; label: string; proLock: boolean };

const SEARCH_PAGES: readonly SearchPageEntry[] = [
  { to: "/", label: "मुख्य", proLock: false },
  { to: "/reports", label: "आढावा", proLock: false },
  { to: "/entry", label: "नोंद भरा", proLock: true },
  { to: "/tasks", label: "स्मरणपत्रे", proLock: false },
  { to: "/batches", label: "बॅचेस", proLock: true },
  { to: "/transfer", label: "ट्रान्स्फर", proLock: true },
  { to: "/pos", label: "बिलिंग (POS)", proLock: true },
  { to: "/showcase", label: "ऑर्डर्स व डिलिव्हरी", proLock: true },
  { to: "/feed-health", label: "खाद्य व आरोग्य", proLock: true },
  { to: "/accounts", label: "हिशोब", proLock: true },
  { to: "/credits", label: "ग्राहक / उधारी", proLock: true },
  { to: "/purchases", label: "खरेदी नोंदी", proLock: true },
  { to: "/suppliers", label: "पुरवठादार / देणी", proLock: true },
  { to: "/monthly", label: "मासिक अहवाल", proLock: true },
  { to: "/more", label: "फार्म सेटिंग्ज", proLock: false },
  { to: "/guide", label: "संपूर्ण मार्गदर्शिका", proLock: false },
  { to: "/plans", label: "माझे खाते व प्लॅन", proLock: false },
  { to: "/demo", label: "सराव डेमो", proLock: false },
  { to: "/digital-delivery", label: "डिजिटल वितरण", proLock: false },
  { to: "/refund-policy", label: "परतावा व रद्द धोरण", proLock: false },
  { href: "https://gavranfarm.in", label: "GavRan Farm वेबसाइट", proLock: false },
  { href: PURCHASES.ebook.previewUrl, label: "मराठी ई-बुक (ebook.gavranfarm.in)", proLock: false },
  { to: "/about", label: "आमच्याबद्दल", proLock: false },
];

const WHATSAPP_HELP_URL =
  "https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20GavRan%20Farm%20%E0%A4%AE%E0%A4%A7%E0%A5%8D%E0%A4%AF%E0%A5%87%20%E0%A4%AE%E0%A4%A6%E0%A4%A4%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87";

function SidebarNavContent({ onNavigate }: { onNavigate?: () => void }) {
  const locked = useIsProLocked();
  const admin = useEffectiveAdmin();
  const sync = useSyncState();
  const { isInstalled } = usePWAInstall();
  const { openProLock, openAdminPanel } = useForms();

  const sidebarProfileName = sync.displayName ?? sync.email?.split("@")[0] ?? "Google खाते";

  return (
    <div className="flex flex-col gap-3 sm:gap-3.5">
      {sync.status !== "signed-out" ? (
        <div className="border-b border-white/10 pb-2.5">
          <Link
            to="/plans"
            onClick={onNavigate}
            className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-primary-deep/85 p-2 text-left transition-colors hover:border-gold/50 hover:bg-primary-deep"
          >
            <ProfileAvatar
              name={sidebarProfileName}
              avatarUrl={sync.avatarUrl}
              size="sm"
              className="border-gold/70"
            />
            <div className="min-w-0 flex-1">
              <div
                data-no-translate
                className="truncate text-xs font-extrabold leading-tight text-pine-foreground"
              >
                {sidebarProfileName}
              </div>
              {sync.email ? (
                <div
                  data-no-translate
                  className="mt-0.5 truncate text-[10.5px] font-medium text-pine-foreground/75"
                >
                  {sync.email}
                </div>
              ) : null}
            </div>
          </Link>
        </div>
      ) : null}

      {NAV_GROUPS.map((group) => (
        <div key={group.title} className="grid gap-0.5 sm:gap-1">
          <div className="flex items-center justify-between gap-1 px-2 pb-0.5 text-[10.5px] font-bold text-pine-foreground/65 sm:text-[11px]">
            <span className="min-w-0 break-words">{group.title}</span>
            {group.pro && locked ? (
              <span
                data-no-translate
                className="shrink-0 rounded bg-gold px-1 py-0.5 text-[9px] font-extrabold leading-none text-gold-foreground sm:px-1.5 sm:text-[10px]"
              >
                PRO
              </span>
            ) : null}
          </div>
          {group.items.map((item) => {
            const { label, icon: Icon, proLock } = item;
            const itemLocked = locked && Boolean(proLock);
            if (itemLocked) {
              return (
                <button
                  key={`${item.to ?? item.href}-${item.hash ?? ""}-${label}`}
                  type="button"
                  onClick={() => {
                    onNavigate?.();
                    openProLock(label);
                  }}
                  className="flex min-h-[42px] w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-[11.5px] font-semibold leading-snug text-pine-foreground/85 transition-colors hover:bg-primary-deep hover:text-pine-foreground sm:gap-2.5 sm:px-2.5 sm:text-[12.5px] lg:min-h-0"
                >
                  <Icon className="size-4 shrink-0 text-gold" strokeWidth={2} />
                  <span className="min-w-0 flex-1 break-words">{label}</span>
                  <Lock className="size-3 shrink-0 text-gold" aria-label="PRO लॉक" />
                </button>
              );
            }
            if ("href" in item && item.href) {
              return (
                <a
                  key={`${item.href}-${label}`}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onNavigate}
                  className="flex min-h-[42px] w-full items-center gap-2 rounded-xl px-2 py-1.5 text-[11.5px] font-semibold leading-snug text-pine-foreground/90 transition-colors hover:bg-primary-deep hover:text-pine-foreground sm:gap-2.5 sm:px-2.5 sm:text-[12.5px] lg:min-h-0"
                >
                  <Icon className="size-4 shrink-0" strokeWidth={2} />
                  <span className="min-w-0 flex-1 break-words">{label}</span>
                </a>
              );
            }
            if (!item.to) return null;
            return (
              <Link
                key={`${item.to}-${item.hash ?? ""}-${label}`}
                to={item.to}
                {...(item.hash ? { hash: item.hash } : {})}
                activeOptions={{ exact: !!item.exact || !!item.hash, includeHash: true }}
                onClick={onNavigate}
                className="flex min-h-[42px] w-full items-center gap-2 rounded-xl px-2 py-1.5 text-[11.5px] font-semibold leading-snug text-pine-foreground/90 transition-colors hover:bg-primary-deep hover:text-pine-foreground data-[status=active]:bg-gold data-[status=active]:font-extrabold data-[status=active]:text-gold-foreground sm:gap-2.5 sm:px-2.5 sm:text-[12.5px] lg:min-h-0"
              >
                <Icon className="size-4 shrink-0" strokeWidth={2} />
                <span className="min-w-0 flex-1 break-words">{label}</span>
                {item.to === "/plans" && sync.status !== "signed-out" ? (
                  <span
                    aria-label="लॉगिन सक्रिय"
                    title={sync.displayName ?? sync.email ?? "लॉगिन सक्रिय"}
                    className="size-2 shrink-0 rounded-full bg-[#3AD17A]"
                  />
                ) : null}
              </Link>
            );
          })}
          {group.title === "सेटअप" ? (
            <>
              {!isInstalled ? <PWAInstallMenuItem {...(onNavigate ? { onNavigate } : {})} /> : null}
              {admin.isAdmin ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate?.();
                      openAdminPanel();
                    }}
                    className="flex min-h-[42px] w-full items-center gap-2 rounded-xl border border-gold/30 bg-primary-deep px-2 py-1.5 text-left text-[11.5px] font-bold leading-snug text-gold transition-colors hover:bg-primary-deep/80 sm:gap-2.5 sm:px-2.5 sm:text-[12.5px] lg:min-h-0"
                  >
                    <KeyRound className="size-4 shrink-0" />
                    <span className="min-w-0 flex-1 break-words">Admin Panel (कोड जनरेटर)</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={admin.previewCustomerLock}
                    onClick={() => {
                      const next = toggleAdminLockPreview(sync.email);
                      toast.success(
                        next.previewCustomerLock
                          ? "ग्राहक लॉक तपासा (Lock Preview) चालू आहे"
                          : "Admin: PRO पुन्हा खुला झाला",
                      );
                      onNavigate?.();
                    }}
                    className={cn(
                      "flex min-h-[42px] w-full items-center gap-2 rounded-xl border px-2 py-1.5 text-left text-[11.5px] font-bold leading-snug transition-colors sm:gap-2.5 sm:px-2.5 sm:text-[12.5px] lg:min-h-0",
                      admin.previewCustomerLock
                        ? "border-gold bg-gold text-gold-foreground"
                        : "border-white/15 bg-primary-deep/75 text-pine-foreground/95 hover:bg-primary-deep",
                    )}
                  >
                    {admin.previewCustomerLock ? (
                      <Eye className="size-4 shrink-0" />
                    ) : (
                      <Lock className="size-4 shrink-0 text-gold" />
                    )}
                    <span className="min-w-0 flex-1 break-words">
                      {admin.previewCustomerLock
                        ? "PRO पुन्हा उघडा (Lock Preview बंद)"
                        : "ग्राहक लॉक तपासा (Lock Preview)"}
                    </span>
                  </button>
                </>
              ) : null}
            </>
          ) : null}
        </div>
      ))}

      <div className="grid gap-1.5 border-t border-white/10 pt-2">
        <a
          href={WHATSAPP_HELP_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
          className="flex flex-col gap-0.5 rounded-xl px-2 py-1.5 text-xs font-semibold text-pine-foreground/90 transition-colors hover:bg-primary-deep sm:px-2.5"
        >
          <span className="flex items-center gap-2">
            <MessageCircle className="size-4 shrink-0 text-gold" />
            <span>मदत</span>
          </span>
          <span
            data-no-translate
            className="pl-6 text-[10px] text-pine-foreground/75 break-all sm:text-[11px]"
          >
            +91 9185266472
          </span>
        </a>
      </div>
    </div>
  );
}

export function AppHeader() {
  const d = useFarm();
  const lang = useLang();
  const today = useToday();
  const navigate = useNavigate();
  const { open, openPro, openProLock } = useForms();
  const locked = useIsProLocked();
  const sync = useSyncState();
  const admin = useEffectiveAdmin();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [bellOpen, setBellOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tasks = useMemo(() => (today ? pendingTasks(d, today, 7) : []), [d, today]);
  const feed = feedStock(d);
  const lowFeed = d.feedPurchases.length > 0 && feed < 50;
  const alertCount = tasks.length + (lowFeed ? 1 : 0);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = SEARCH_PAGES.filter(
      (p) => !q || p.label.toLowerCase().includes(q) || (p.to ?? p.href).toLowerCase().includes(q),
    ).map((p) => ({
      kind: "पान" as const,
      id: p.to ?? p.href,
      title: p.label,
      sub: p.to ?? p.href,
      to: p.to,
      href: p.href,
      proLock: p.proLock,
    }));

    if (!q) return pages.slice(0, 6);

    const batches = d.batches
      .filter((b) => b.name.toLowerCase().includes(q) || b.breed.toLowerCase().includes(q))
      .map((b) => ({
        kind: "बॅच" as const,
        id: b.id,
        title: b.name,
        sub: `${b.breed} · ${fmtNum(b.birdCount)} पक्षी`,
        to: "/batches" as const,
        proLock: true,
      }));

    const customers = d.customers
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.village.toLowerCase().includes(q) ||
          c.phone.includes(q),
      )
      .map((c) => ({
        kind: "ग्राहक" as const,
        id: c.id,
        title: c.name,
        sub: [c.village, c.phone].filter(Boolean).join(" · ") || "ग्राहक उधारी",
        to: "/credits" as const,
        proLock: true,
      }));

    const matchingTasks = tasks
      .filter((t) => t.title.toLowerCase().includes(q))
      .map((t) => ({
        kind: "काम" as const,
        id: t.id,
        title: t.title,
        sub: formatDate(t.dueDate),
        to: "/tasks" as const,
        proLock: false,
      }));

    return [...pages, ...batches, ...customers, ...matchingTasks].slice(0, 10);
  }, [query, d.batches, d.customers, tasks]);

  return (
    <header className="sticky top-0 z-30 border-b border-primary-deep bg-pine text-pine-foreground shadow-card">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-1 px-1.5 py-2 sm:gap-3 sm:px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-1 sm:gap-2.5">
          <button
            type="button"
            aria-label="मेनू उघडा"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-pine-foreground/90 transition-colors hover:bg-primary-deep hover:text-gold sm:size-10 lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <Link
            to="/"
            className="flex min-w-0 items-center gap-1 sm:gap-2.5"
            aria-label="GavRan Farm · Smart Tracker मुख्य पान"
          >
            <img
              src="/logo-mark.png"
              alt="GavRan Farm लोगो"
              width={36}
              height={36}
              className="size-6 shrink-0 rounded-full bg-card sm:size-9"
            />
            <div className="min-w-0 leading-tight">
              <div
                data-no-translate
                className="whitespace-nowrap font-brand text-[13.5px] font-extrabold sm:text-base md:text-lg"
              >
                <span>GavRan</span> <span className="text-gold">Farm</span>
              </div>
              <div
                data-no-translate
                className="whitespace-nowrap text-[9.5px] font-medium leading-tight text-[#F7E3A8]/95 sm:text-xs"
              >
                मातीचा सुगंध, तंत्रज्ञानाची साथ
              </div>
            </div>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <span className="hidden sm:inline-flex">
            <PWAInstallButton variant="header" />
          </span>
          <LangPicker />

          {!admin.isAdmin || admin.previewCustomerLock ? (
            <button
              type="button"
              onClick={() => openPro({ locked: false })}
              className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-gold px-1.5 text-[10.5px] font-extrabold text-gold-foreground shadow-sm transition-transform hover:brightness-95 active:scale-95 sm:h-8 sm:px-2.5 sm:text-xs"
            >
              <Crown className="hidden size-3.5 sm:block" />
              <span>PRO घ्या</span>
            </button>
          ) : null}

          <button
            type="button"
            aria-label="शोधा"
            onClick={() => {
              setQuery("");
              setSearchOpen(true);
            }}
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-pine-foreground/90 transition-colors hover:bg-primary-deep hover:text-gold sm:size-9"
          >
            <Search className="size-[17px] sm:size-[18px]" />
          </button>

          <button
            type="button"
            aria-label="सूचना आणि स्मरणपत्रे"
            onClick={() => setBellOpen(true)}
            className="relative inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-pine-foreground/90 transition-colors hover:bg-primary-deep hover:text-gold sm:size-9"
          >
            <Bell className="size-[17px] sm:size-[18px]" />
            {alertCount > 0 ? (
              <span className="absolute right-0 top-0 flex size-4 items-center justify-center rounded-full bg-gold text-[10px] font-extrabold text-gold-foreground sm:right-0.5 sm:top-0.5">
                {alertCount > 9 ? "9+" : alertCount}
              </span>
            ) : null}
          </button>

          {locked ? (
            <button
              type="button"
              aria-label="नोंद करा (PRO लॉक)"
              onClick={() => openProLock("नोंद भरा")}
              className="relative hidden h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-gold px-2.5 text-xs font-extrabold text-gold-foreground shadow-sm transition-transform hover:brightness-95 active:scale-95 lg:inline-flex"
            >
              <Plus className="size-4 stroke-[2.5]" />
              <span>नोंद करा</span>
              <Lock className="size-3 text-pine" />
            </button>
          ) : (
            <Link
              to="/entry"
              aria-label="नोंद करा"
              className="hidden h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-gold px-2.5 text-xs font-extrabold text-gold-foreground shadow-sm transition-transform hover:brightness-95 active:scale-95 lg:inline-flex"
            >
              <Plus className="size-4 stroke-[2.5]" />
              <span>नोंद करा</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent
          side="left"
          className="w-[270px] overflow-y-auto border-primary-deep bg-pine p-4 text-pine-foreground"
        >
          <SheetHeader className="mb-3 border-b border-white/10 pb-3 text-left">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo-mark.png"
                alt="GavRan Farm लोगो"
                width={36}
                height={36}
                className="size-9 shrink-0 rounded-full bg-card"
              />
              <div className="min-w-0">
                <SheetTitle className="tracking-normal text-pine-foreground">
                  <span data-no-translate className="font-brand text-base font-extrabold">
                    GavRan <span className="text-gold">Farm</span>
                  </span>
                </SheetTitle>
                <SheetDescription
                  data-no-translate
                  className="mt-0.5 text-[11.5px] font-medium leading-snug text-[#F7E3A8]/90"
                >
                  मातीचा सुगंध, तंत्रज्ञानाची साथ
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>
          <SidebarNavContent onNavigate={() => setMobileMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>फार्ममध्ये शोधा</DialogTitle>
            <DialogDescription>बॅच, ग्राहक, कामे किंवा विभाग पटकन शोधा.</DialogDescription>
          </DialogHeader>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
            <input
              className="field pl-9"
              placeholder="नाव, बॅच किंवा विभाग लिहा..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>
          <ul className="grid max-h-64 gap-1.5 overflow-y-auto">
            {searchResults.length === 0 ? (
              <li className="py-4 text-center text-sm text-muted-foreground">काहीही सापडले नाही.</li>
            ) : (
              searchResults.map((item) => {
                const itemLocked = locked && item.proLock;
                if ("href" in item && item.href && !itemLocked) {
                  return (
                    <li key={`${item.kind}-${item.id}`}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setSearchOpen(false)}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border bg-background px-3 py-2 text-left transition-colors hover:bg-muted"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-foreground">
                            {item.title}
                          </div>
                          <div data-no-translate className="truncate text-xs text-muted-foreground">
                            {item.sub}
                          </div>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-tint-green px-2 py-0.5 text-[11px] font-bold text-tint-green-ink">
                          वेबसाइट
                        </span>
                      </a>
                    </li>
                  );
                }
                return (
                  <li key={`${item.kind}-${item.id}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        if (itemLocked) openProLock(item.title);
                        else if (item.to) navigate({ to: item.to });
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border bg-background px-3 py-2 text-left transition-colors hover:bg-muted"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-foreground">
                          {item.title}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">{item.sub}</div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-tint-green px-2 py-0.5 text-[11px] font-bold text-tint-green-ink">
                        {itemLocked ? <Lock className="size-3 text-gold-deep" /> : null}
                        {item.kind}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </DialogContent>
      </Dialog>

      {/* Notifications / Reminders Dialog */}
      <Dialog open={bellOpen} onOpenChange={setBellOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="tracking-normal">सूचना व स्मरणपत्रे</DialogTitle>
            <DialogDescription>आजची कामे, लसीकरण आणि खाद्य साठा स्थिती.</DialogDescription>
          </DialogHeader>
          <div className="grid max-h-80 gap-2.5 overflow-y-auto">
            {lowFeed ? (
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-tint-rose p-3 text-sm text-tint-rose-ink">
                <span className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="size-4 shrink-0" />
                  खाद्य फक्त {fmtKg(feed, lang)} शिल्लक आहे
                </span>
                <Button
                  size="sm"
                  onClick={() => {
                    setBellOpen(false);
                    open("feed");
                  }}
                >
                  भरा
                </Button>
              </div>
            ) : null}
            {tasks.length === 0 ? (
              <p className="rounded-2xl border border-dashed p-4 text-center text-sm text-muted-foreground">
                सध्या कोणतीही तातडीची सूचना नाही.
              </p>
            ) : (
              tasks.map((item) => {
                const nextDate = addDays(
                  item.dueDate < (today || item.dueDate) ? today || item.dueDate : item.dueDate,
                  1,
                );
                return (
                  <div
                    key={`${item.kind}-${item.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-background p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-foreground">
                        {item.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarClock className="size-3.5" />
                        <span>{formatDate(item.dueDate)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        onClick={() => {
                          const done = today || item.dueDate;
                          if (item.kind === "vaccine") farm.setVaccineDone(item.id, done);
                          else farm.setTaskDone(item.id, done);
                          toast.success("काम पूर्ण झाले");
                        }}
                      >
                        <Check />
                        पूर्ण
                      </Button>
                      <Button
                        size="sm"
                        variant="soft"
                        onClick={() => {
                          if (item.kind === "vaccine") farm.postponeVaccine(item.id, nextDate);
                          else farm.postponeTask(item.id, nextDate);
                          toast.success("काम पुढे ढकलले");
                        }}
                      >
                        <Clock />
                        पुढे ढकला
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setBellOpen(false);
                navigate({ to: "/tasks" });
              }}
            >
              सर्व स्मरणपत्रे पहा
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}

export function DesktopSidebar() {
  return (
    <aside
      aria-label="फार्म नेव्हिगेशन"
      className="hidden shrink-0 flex-col border-r border-primary-deep bg-pine text-pine-foreground lg:flex lg:w-[224px]"
    >
      <div className="sticky top-[57px] flex max-h-[calc(100dvh-57px)] flex-col overflow-y-auto p-2.5 pb-4">
        <nav aria-label="डावा मेनू">
          <SidebarNavContent />
        </nav>
      </div>
    </aside>
  );
}

export function AdminOwnerBanner() {
  const sync = useSyncState();
  const admin = useEffectiveAdmin();
  const { openAdminPanel } = useForms();

  if (!admin.isAdmin) return null;

  const isPreview = admin.previewCustomerLock;

  return (
    <div
      role="status"
      className={cn(
        "border-b px-3 py-2 text-xs font-bold sm:px-4",
        isPreview
          ? "border-gold/60 bg-tint-amber text-tint-amber-ink"
          : "border-primary-deep bg-[#0D2920] text-pine-foreground",
      )}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = toggleAdminLockPreview(sync.email);
              toast.success(
                next.previewCustomerLock
                  ? "ग्राहक लॉक तपासा (Lock Preview) चालू आहे"
                  : "Admin: PRO पुन्हा खुला झाला",
              );
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold shadow-xs transition-colors",
              isPreview
                ? "bg-pine text-gold hover:bg-primary-deep"
                : "bg-gold text-gold-foreground hover:brightness-95",
            )}
          >
            {isPreview ? (
              <Eye className="size-3.5 shrink-0" />
            ) : (
              <ShieldCheck className="size-3.5 shrink-0" />
            )}
            <span>{isPreview ? "Lock Preview चालू · कुलूप तपासणी" : "Admin: PRO खुला"}</span>
          </button>
          <span className={isPreview ? "text-tint-amber-ink" : "text-pine-foreground/85"}>
            {isPreview
              ? "पेमेंट न केलेल्या सामान्य ग्राहकांना कुलूप कसे दिसते ते सध्या तपासत आहात."
              : "मालक प्रवेश - कायमस्वरूपी PRO व मोफत ई-बुक सक्रिय"}
          </span>
        </div>

        <div className="hidden flex-wrap items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={openAdminPanel}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-extrabold transition-colors",
              isPreview
                ? "border-pine/30 bg-card text-primary hover:bg-muted"
                : "border-white/20 bg-white/10 text-pine-foreground hover:bg-white/20",
            )}
          >
            <KeyRound className="size-3 shrink-0 text-gold" />
            <span>Admin Panel (कोड जनरेटर)</span>
          </button>
          <button
            type="button"
            aria-pressed={isPreview}
            onClick={() => {
              const next = toggleAdminLockPreview(sync.email);
              toast.success(
                next.previewCustomerLock
                  ? "ग्राहक लॉक तपासा (Lock Preview) चालू आहे"
                  : "Admin: PRO पुन्हा खुला झाला",
              );
            }}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors",
              isPreview
                ? "bg-pine text-gold hover:bg-primary-deep"
                : "border border-gold/45 bg-white/10 text-gold hover:bg-white/20",
            )}
          >
            <Lock className="size-3 shrink-0" />
            <span>{isPreview ? "PRO पुन्हा उघडा" : "ग्राहक लॉक तपासा (Lock Preview)"}</span>
          </button>
          {sync.status === "signed-out" ? (
            <button
              type="button"
              onClick={() => {
                clearAdminOwner();
                toast.success("Admin Owner मधून बाहेर पडले");
              }}
              className={cn(
                "rounded-lg border px-2 py-1 text-[11px] font-bold transition-colors",
                isPreview
                  ? "border-gold-deep/30 bg-card/80 text-tint-amber-ink hover:bg-card"
                  : "border-white/20 bg-white/5 text-pine-foreground/80 hover:bg-white/15",
              )}
            >
              बाहेर पडा
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function DemoModeBanner() {
  const demo = useDemoMode();
  const { openPro } = useForms();

  if (!demo) return null;

  return (
    <div
      role="status"
      className="border-b border-gold/50 bg-tint-amber px-3 py-2 text-xs font-bold text-tint-amber-ink sm:px-4"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          <Sparkles className="size-3.5 shrink-0 text-gold-deep" />
          <span>Demo Mode (फक्त सरावासाठी) · खऱ्या नोंदींसाठी PRO घ्या</span>
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openPro({ locked: false })}
            className="rounded-lg bg-pine px-2.5 py-1 text-[11px] font-extrabold text-gold hover:bg-primary-deep"
          >
            ₹99/महिना व ₹799/वर्ष + मोफत ई-बुक · PRO घ्या
          </button>
          <button
            type="button"
            onClick={() => setDemoMode(false)}
            className="rounded-lg border border-gold-deep/30 bg-card/80 px-2 py-1 text-[11px] font-bold text-tint-amber-ink hover:bg-card"
          >
            Demo बंद
          </button>
        </div>
      </div>
    </div>
  );
}

export function BottomNav() {
  const locked = useIsProLocked();
  const { openProLock } = useForms();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 overflow-visible border-t border-white/15 bg-pine text-pine-foreground shadow-float safe-bottom lg:hidden"
      aria-label="मुख्य मेनू"
    >
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5 items-end px-1 pb-1.5">
        <li>
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold text-pine-foreground/80 transition-colors data-[status=active]:text-gold"
          >
            <Home className="size-5" strokeWidth={2} />
            <span>मुख्य</span>
          </Link>
        </li>
        <li>
          <Link
            to="/reports"
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold text-pine-foreground/80 transition-colors data-[status=active]:text-gold"
          >
            <BarChart3 className="size-5" strokeWidth={2} />
            <span>आढावा</span>
          </Link>
        </li>
        <li className="flex justify-center">
          {locked ? (
            <button
              type="button"
              aria-label="नोंद करा (PRO लॉक)"
              onClick={() => openProLock("नोंद भरा")}
              className="relative -mt-5 flex flex-col items-center justify-center focus-visible:outline-none"
            >
              <span className="relative flex size-12 items-center justify-center rounded-full border-4 border-background bg-gold text-gold-foreground shadow-lg transition-transform active:scale-95">
                <Plus className="size-6 stroke-[2.75]" />
                <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full border border-pine bg-pine text-gold">
                  <Lock className="size-2.5" />
                </span>
              </span>
              <span className="mt-0.5 whitespace-nowrap text-[11px] font-extrabold leading-none text-gold">
                नोंद करा
              </span>
            </button>
          ) : (
            <Link
              to="/entry"
              aria-label="नोंद करा"
              className="relative -mt-5 flex flex-col items-center justify-center focus-visible:outline-none"
            >
              <span className="flex size-12 items-center justify-center rounded-full border-4 border-background bg-gold text-gold-foreground shadow-lg transition-transform active:scale-95">
                <Plus className="size-6 stroke-[2.75]" />
              </span>
              <span className="mt-0.5 whitespace-nowrap text-[11px] font-extrabold leading-none text-gold">
                नोंद करा
              </span>
            </Link>
          )}
        </li>
        <li>
          {locked ? (
            <button
              type="button"
              onClick={() => openProLock("हिशोब")}
              className="flex min-h-[44px] w-full flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold text-pine-foreground/80 transition-colors hover:text-gold"
            >
              <span className="relative">
                <Wallet className="size-5" strokeWidth={2} />
                <Lock className="absolute -right-2 -top-1 size-3 text-gold" />
              </span>
              <span>हिशोब</span>
            </button>
          ) : (
            <Link
              to="/accounts"
              className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold text-pine-foreground/80 transition-colors data-[status=active]:text-gold"
            >
              <Wallet className="size-5" strokeWidth={2} />
              <span>हिशोब</span>
            </Link>
          )}
        </li>
        <li>
          <Link
            to="/more"
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold text-pine-foreground/80 transition-colors data-[status=active]:text-gold"
          >
            <PackageCheck className="size-5" strokeWidth={2} />
            <span>अधिक</span>
          </Link>
        </li>
      </ul>
    </nav>
  );
}
