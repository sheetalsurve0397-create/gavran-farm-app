import { Link } from "@tanstack/react-router";
import {
  FileText,
  FlaskConical,
  Globe,
  Info,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { useT } from "@/lib/i18n";
import { UserGuide } from "./user-guide";

export function SiteFooter() {
  const t = useT();
  return (
    <footer className="mx-auto mt-2 w-full max-w-7xl px-3 pb-28 sm:px-5 lg:px-8 lg:pb-10">
      <div className="grid gap-3 rounded-3xl border border-card-line bg-card p-4 text-center shadow-card">
        <div className="font-brand text-lg font-extrabold">
          <span className="text-primary">GavRan</span> <span className="text-gold">Farm</span>{" "}
          <span className="text-primary">Team</span>
        </div>
        <div className="grid gap-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center justify-center gap-1">
            <MapPin className="size-3.5 shrink-0" />
            मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा
          </span>
          <a
            href="mailto:support@gavranfarm.in"
            className="inline-flex items-center justify-center gap-1 font-semibold text-primary"
          >
            <Mail className="size-3.5" />
            support@gavranfarm.in
          </a>
          <a
            href="https://gavranfarm.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 font-semibold text-primary hover:underline"
          >
            <Globe className="size-3.5" />
            <span data-no-translate>gavranfarm.in</span>
          </a>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
            <a
              href="tel:+919185266472"
              className="inline-flex items-center gap-1.5 rounded-xl border border-card-line bg-background px-3 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-secondary"
            >
              <Phone className="size-3.5 shrink-0" />
              <span data-no-translate>+91 9185266472</span>
            </a>
            <a
              href="https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20GavRan%20Farm%20%E0%A4%B8%E0%A4%BE%E0%A4%A0%E0%A5%80%20%E0%A4%AE%E0%A4%A6%E0%A4%A4%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1f5a2e] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#184724]"
            >
              <MessageCircle className="size-3.5 shrink-0" />
              <span>WhatsApp मदत</span>
            </a>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t pt-3 text-xs">
          <a
            href="https://gavranfarm.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
          >
            <Globe className="size-3.5" />
            GavRan वेबसाइट
          </a>
          <Link to="/about" className="inline-flex items-center gap-1 font-semibold text-primary">
            <Info className="size-3.5" />
            आमच्याबद्दल
          </Link>
          <UserGuide className="inline-flex items-center gap-1 font-semibold text-primary" />
          <Link to="/plans" className="inline-flex items-center gap-1 font-semibold text-primary">
            <Tag className="size-3.5" />
            प्लॅन्स आणि ई-बुक
          </Link>
          <Link to="/lab" className="inline-flex items-center gap-1 font-semibold text-primary">
            <FlaskConical className="size-3.5" />
            फार्म लॅब
          </Link>
          <Link
            to="/digital-delivery"
            className="inline-flex items-center gap-1 font-semibold text-primary"
          >
            <FileText className="size-3.5" />
            डिजिटल वितरण
          </Link>
          <Link
            to="/refund-policy"
            className="inline-flex items-center gap-1 font-semibold text-primary"
          >
            <ShieldCheck className="size-3.5" />
            परतावा व रद्द धोरण
          </Link>
          <Link to="/auth" className="inline-flex items-center gap-1 font-semibold text-primary">
            <LogIn className="size-3.5" />
            {t("फार्म लॉगिन", "Farm Login")}
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppButton() {
  return (
    <a
      href="https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20%E0%A4%AE%E0%A4%A6%E0%A4%A4%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp मदत +91 9185266472"
      className="fixed bottom-24 right-4 z-30 grid size-14 place-items-center rounded-full bg-whatsapp text-pine-foreground shadow-float lg:bottom-6 lg:right-6"
    >
      <svg viewBox="0 0 24 24" className="size-7 fill-current" aria-hidden="true">
        <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 2.5 1 3 .8 3.6.7.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z" />
      </svg>
    </a>
  );
}
