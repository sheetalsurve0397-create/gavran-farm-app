import { Link } from "@tanstack/react-router";
import {
  CloudCheck,
  CloudOff,
  Eye,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useForms } from "@/components/farm/forms-context";
import { ProStatusBadge, useEffectiveAdmin } from "@/components/farm/pro-activation";
import { Panel, SectionHeader } from "@/components/farm/ui-bits";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSyncState } from "@/lib/farm/cloud-sync";
import { clearAdminOwner, toggleAdminLockPreview } from "@/lib/farm/pro";

const LABEL = {
  syncing: "जतन होत आहे…",
  saved: "सर्व नोंदी खात्यात सुरक्षित जतन",
  offline: "इंटरनेट नाही — नंतर आपोआप जतन होईल",
  error: "जतन करता आले नाही — पुन्हा प्रयत्न होईल",
} as const;

function AdminToolsBox({
  signedOut,
  email,
  previewCustomerLock,
  onOpenAdminPanel,
}: {
  signedOut: boolean;
  email: string | null;
  previewCustomerLock: boolean;
  onOpenAdminPanel: () => void;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-pine/20 bg-tint-green/45 px-3 py-2.5 text-xs font-bold text-primary">
      <span className="inline-flex items-center gap-1.5">
        <ShieldCheck className="size-4 shrink-0 text-primary" />
        <span>मालक प्रवेश - कायमस्वरूपी PRO व मोफत ई-बुक सक्रिय</span>
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onOpenAdminPanel}
          className="inline-flex items-center gap-1 rounded-lg bg-pine px-2.5 py-1.5 text-[11px] font-bold text-gold hover:bg-primary-deep"
        >
          <KeyRound className="size-3.5" />
          <span>Admin Panel (कोड जनरेटर)</span>
        </button>
        <button
          type="button"
          aria-pressed={previewCustomerLock}
          onClick={() => {
            const next = toggleAdminLockPreview(email);
            toast.success(
              next.previewCustomerLock
                ? "ग्राहक लॉक तपासा (Lock Preview) चालू आहे"
                : "Admin: PRO पुन्हा खुला झाला",
            );
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-pine/25 bg-card px-2.5 py-1.5 text-[11px] font-bold text-foreground hover:bg-muted"
        >
          {previewCustomerLock ? (
            <Eye className="size-3.5 text-gold-deep" />
          ) : (
            <Lock className="size-3.5 text-primary" />
          )}
          <span>{previewCustomerLock ? "PRO पुन्हा उघडा" : "ग्राहक लॉक तपासा (Lock Preview)"}</span>
        </button>
        {signedOut ? (
          <button
            type="button"
            onClick={() => {
              clearAdminOwner();
              toast.success("Admin Owner मधून बाहेर पडले");
            }}
            className="rounded-lg border border-pine/25 bg-card px-2.5 py-1.5 text-[11px] font-bold text-foreground hover:bg-muted"
          >
            Admin बाहेर पडा
          </button>
        ) : null}
      </div>
    </div>
  );
}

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
              ? "मालक प्रवेश - कायमस्वरूपी PRO व मोफत ई-बुक सक्रिय"
              : "Google ने लॉगिन केल्यावर सर्व नोंदी कायमच्या तुमच्या खात्यात सुरक्षित राहतात"
          }
        />
        <ProStatusBadge />
        {admin.isAdmin ? (
          <AdminToolsBox
            signedOut
            email={s.email}
            previewCustomerLock={admin.previewCustomerLock}
            onOpenAdminPanel={openAdminPanel}
          />
        ) : null}
        <Button asChild size="xl" className="w-full">
          <Link
            to="/auth"
            onClick={() => sessionStorage.setItem("gavranfarm:after-login", "/plans")}
          >
            <LogIn />
            Google ने लॉगिन करा / खाते उघडा
          </Link>
        </Button>
      </Panel>
    );
  }
  const Icon = s.status === "saved" ? CloudCheck : s.status === "syncing" ? RefreshCw : CloudOff;
  const accountName = s.displayName ?? s.email?.split("@")[0] ?? "Google खाते";
  return (
    <Panel>
      <SectionHeader title="माझे खाते" sub="Google खात्याशी सुरक्षित जोडलेले" />
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-success/30 bg-tint-green/55 px-3.5 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-pine text-gold">
            <UserCheck className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div data-no-translate className="truncate text-sm font-extrabold text-foreground">
              {accountName}
            </div>
            {s.email ? (
              <div data-no-translate className="truncate text-xs font-medium text-muted-foreground">
                {s.email}
              </div>
            ) : null}
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-pine px-2.5 py-1 text-[11px] font-extrabold text-gold">
          लॉगिन सक्रिय
        </span>
      </div>
      <ProStatusBadge />
      {admin.isAdmin ? (
        <AdminToolsBox
          signedOut={false}
          email={s.email}
          previewCustomerLock={admin.previewCustomerLock}
          onOpenAdminPanel={openAdminPanel}
        />
      ) : null}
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
