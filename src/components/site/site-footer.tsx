import { Link } from "@tanstack/react-router";
import {
  FileText,
  Globe,
  Info,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { useSecretAdminTrigger } from "@/components/farm/forms-context";
import { UserGuide } from "./user-guide";

export function SiteFooter() {
  const handleSecretAdminTap = useSecretAdminTrigger();

  return (
    <footer className="mx-auto mt-2 w-full max-w-7xl px-3 pb-[85px] sm:px-5 lg:px-8 lg:pb-10">
      <div className="grid gap-3 rounded-3xl border border-card-line bg-card p-4 text-center shadow-card">
        <div
          onClick={handleSecretAdminTap}
          className="select-none font-brand text-lg font-extrabold"
        >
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
        <div className="grid grid-cols-2 justify-items-center gap-x-4 gap-y-2.5 border-t pt-3 text-xs sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-5 sm:gap-y-2">
          <a
            href="https://gavranfarm.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 font-semibold text-primary hover:underline"
          >
            <Globe className="size-3.5 shrink-0" />
            <span>GavRan वेबसाइट</span>
          </a>
          <Link
            to="/about"
            className="inline-flex items-center justify-center gap-1 font-semibold text-primary hover:underline"
          >
            <Info className="size-3.5 shrink-0" />
            <span>आमच्याबद्दल</span>
          </Link>
          <UserGuide className="inline-flex items-center justify-center gap-1 font-semibold text-primary hover:underline" />
          <Link
            to="/plans"
            className="inline-flex items-center justify-center gap-1 font-semibold text-primary hover:underline"
          >
            <Tag className="size-3.5 shrink-0" />
            <span>प्लॅन्स आणि ई-बुक</span>
          </Link>
          <Link
            to="/digital-delivery"
            className="inline-flex items-center justify-center gap-1 font-semibold text-primary hover:underline"
          >
            <FileText className="size-3.5 shrink-0" />
            <span>डिजिटल वितरण</span>
          </Link>
          <Link
            to="/refund-policy"
            className="inline-flex items-center justify-center gap-1 font-semibold text-primary hover:underline"
          >
            <ShieldCheck className="size-3.5 shrink-0" />
            <span>परतावा व रद्द धोरण</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
