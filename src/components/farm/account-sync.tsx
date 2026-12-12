import { Link } from "@tanstack/react-router";
import {
  CloudCheck,
  CloudOff,
  KeyRound,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { ProStatusBadge, useEffectiveAdmin } from "@/components/farm/pro-activation";
import { Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSyncState } from "@/lib/farm/cloud-sync";
import { clearAdminOwner } from "@/lib/farm/pro";

const LABEL = {
  syncing: "जतन होत आहे…",
  saved: "सर्व नोंदी खात्यात सुरक्षित जतन",
  offline: "इंटरनेट नाही — नंतर आपोआप जतन होईल",
  error: "जतन करता आले नाही — पुन्हा प्रयत्न होईल",
} as const;

export function AccountSync() {
  const s = useSyncState();
  const admin = useEffectiveAdmin();
  const { openAdminPanel } = useForms();

  if (s.status === "signed-out") {
    return (
      <Panel>
        <SectionHeader
          title="माझे खाते"
          sub={
            admin.isAdmin
              ? "Admin Owner (Lifetime PRO) सक्रिय आहे"
              : "लॉगिन केल्यावर सर्व नोंदी कायमच्या तुमच्या खात्यात जतन होतात"
          }
        />
        <ProStatusBadge />
        {admin.isAdmin ? (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-pine/20 bg-tint-green/45 px-3 py-2 text-xs font-bold text-primary">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-primary" />
              <span>Admin Owner लॉगिन सक्रिय</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openAdminPanel}
                className="inline-flex items-center gap-1 rounded-lg bg-pine px-2.5 py-1 text-[11px] font-bold text-gold hover:bg-primary-deep"
              >
                <KeyRound className="size-3" />
                <span>Admin Panel (कोड जनरेटर)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAdminOwner();
                  toast.success("Admin Owner मधून बाहेर पडले");
                }}
                className="rounded-lg border border-pine/25 bg-card px-2.5 py-1 text-[11px] font-bold text-foreground hover:bg-muted"
              >
                Admin बाहेर पडा
              </button>
            </div>
          </div>
        ) : null}
        <Button asChild size="xl" className="w-full">
          <Link
            to="/auth"
            onClick={() => sessionStorage.setItem("gavranfarm:after-login", "/more")}
          >
            <LogIn />
            लॉगिन / नवीन खाते
          </Link>
        </Button>
      </Panel>
    );
  }
  const Icon = s.status === "saved" ? CloudCheck : s.status === "syncing" ? RefreshCw : CloudOff;
  return (
    <Panel>
      <SectionHeader title="माझे खाते" sub={s.email ?? ""} />
      <ProStatusBadge />
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary">
        <Icon className="size-4 shrink-0" />
        {LABEL[s.status]}
      </div>
      <Button
        variant="ghost"
        className="w-full"
        onClick={() => {
          clearAdminOwner();
          void supabase.auth.signOut();
        }}
      >
        <LogOut />
        बाहेर पडा
      </Button>
    </Panel>
  );
}
