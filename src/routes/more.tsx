import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Crown,
  ExternalLink,
  Images,
  KeyRound,
  MessageCircle,
  Plus,
  Save,
  Sparkles,
  Tag,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AccountSync } from "@/components/farm/account-sync";
import { Batches } from "@/components/farm/batches";
import { DataBackupCard } from "@/components/farm/data-backup";
import { useForms, useSecretAdminTrigger } from "@/components/farm/forms-context";
import {
  ActivateProBox,
  useEffectiveAdmin,
  useHasFreeEbook,
} from "@/components/farm/pro-activation";
import { PWAInstallButton } from "@/components/farm/pwa-install";
import { PageTitle, Panel, SectionHeader } from "@/components/farm/ui-bits";
import { UserGuide } from "@/components/site/user-guide";
import { Button } from "@/components/ui/button";
import { syncFarmNameToUserProfile } from "@/lib/farm/cloud-sync";
import { farm, useFarm, useFarms } from "@/lib/farm/store";
import { PURCHASES } from "@/lib/plans";

export const Route = createFileRoute("/more")({
  head: () => ({
    meta: [
      { title: "अधिक आणि सेटिंग्ज | GavRan Farm · Smart Tracker" },
      {
        name: "description",
        content: "फार्म बदलणे, PRO प्लॅन्स, ई-बुक, WhatsApp मदत, पोल्ट्री बॅच आणि डेटा बॅकअप.",
      },
      { property: "og:title", content: "अधिक आणि सेटिंग्ज | GavRan Farm · Smart Tracker" },
      {
        property: "og:description",
        content: "फार्म बदलणे, PRO प्लॅन्स, ई-बुक, WhatsApp मदत, पोल्ट्री बॅच आणि डेटा बॅकअप.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: More,
});

function FarmSwitcher() {
  const meta = useFarms();
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newVillage, setNewVillage] = useState("");

  return (
    <Panel>
      <SectionHeader
        title="फार्म बदला"
        sub="एकापेक्षा जास्त फार्म किंवा शेड स्वतंत्रपणे सांभाळा"
        right={
          <Button size="sm" variant="soft" onClick={() => setAdding(!adding)}>
            <Plus />
            नवीन फार्म
          </Button>
        }
      />
      <div className="grid gap-2">
        {meta.farms.map((f) => {
          const active = f.id === meta.activeId;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                if (!active) {
                  farm.switchFarm(f.id);
                  toast.success(`${f.name} सुरू केले`);
                }
              }}
              className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                active ? "border-primary bg-tint-green text-primary" : "bg-card hover:bg-muted"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Building2 className="size-4 shrink-0" />
                <span className="truncate">{f.name}</span>
              </span>
              {active ? (
                <Check className="size-4 shrink-0" />
              ) : (
                <span className="text-xs text-muted-foreground">निवडा</span>
              )}
            </button>
          );
        })}
      </div>
      {adding ? (
        <form
          className="mt-3 grid gap-2.5 rounded-2xl border bg-muted/50 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newName.trim()) {
              toast.error("फार्मचे नाव भरा");
              return;
            }
            farm.addFarm(newName.trim(), newVillage.trim());
            setNewName("");
            setNewVillage("");
            setAdding(false);
            toast.success("नवीन फार्म जोडले आणि सुरू केले");
          }}
        >
          <input
            className="field"
            placeholder="नवीन फार्मचे नाव (उदा. शेड 2 - वाडी)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            autoFocus
          />
          <input
            className="field"
            placeholder="गाव / पत्ता (ऐच्छिक)"
            value={newVillage}
            onChange={(e) => setNewVillage(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="soft" onClick={() => setAdding(false)}>
              रद्द करा
            </Button>
            <Button type="submit">फार्म जोडा</Button>
          </div>
        </form>
      ) : null}
    </Panel>
  );
}

function PlansAndSupport() {
  const hasFreeEbook = useHasFreeEbook();
  const { openPro, openPaymentModal } = useForms();

  return (
    <div className="grid gap-5">
      <Panel>
        <SectionHeader
          title="PRO प्लॅन्स आणि ई-बुक"
          sub="मासिक व वार्षिक सशुल्क प्लॅन्स"
          right={
            <Button
              type="button"
              size="sm"
              variant="gold"
              onClick={() => openPro({ locked: false })}
            >
              <Crown className="size-3.5" />
              <span>PRO घ्या</span>
            </Button>
          }
        />
        <div className="mb-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => openPro({ locked: false })}
            className="flex w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-gold/60 bg-tint-amber px-3.5 py-2.5 text-left text-xs font-extrabold text-tint-amber-ink transition-colors hover:bg-tint-amber/80"
          >
            <span className="inline-flex items-center gap-1.5">
              <Crown className="size-4 shrink-0 text-gold-deep" />
              <span>₹99/महिना व ₹799/वर्ष + मोफत ई-बुक</span>
            </span>
            <span className="rounded-lg bg-pine px-2 py-0.5 text-[11px] text-gold">
              Free vs PRO तुलना पहा
            </span>
          </button>

          <button
            type="button"
            onClick={() => openPaymentModal({ fromReturn: false })}
            className="flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-pine bg-pine px-3.5 py-2.5 text-left text-xs font-extrabold text-pine-foreground transition-colors hover:bg-primary-deep"
          >
            <span className="inline-flex items-center gap-1.5">
              <KeyRound className="size-4 shrink-0 text-gold" />
              <span>PRO ॲक्टिव्हेट करा (Payment ID टाका)</span>
            </span>
            <span className="rounded-lg bg-gold px-2 py-0.5 text-[11px] font-extrabold text-gold-foreground">
              तत्काळ अनलॉक
            </span>
          </button>
        </div>
        <div className="grid gap-3 @sm:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-card-line bg-card p-4">
            <div className="text-sm font-bold text-primary">मासिक PRO</div>
            <div className="mt-1 font-display text-2xl font-extrabold">
              ₹{PURCHASES.monthly.price}/महिना
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              सर्व व्यावसायिक साधने व संपूर्ण हिशोब नियंत्रण
            </div>
            <Button asChild size="sm" className="mt-3 w-full">
              <a href={PURCHASES.monthly.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                मासिक PRO घ्या
              </a>
            </Button>
          </div>
          <div className="min-w-0 rounded-2xl border border-gold bg-pine p-4 text-pine-foreground">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="text-sm font-bold text-gold">वार्षिक PRO · सर्वोत्तम मूल्य</div>
              <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-extrabold text-gold-foreground">
                ₹99 चे ई-बुक पूर्णपणे मोफत!
              </span>
            </div>
            <div className="mt-1 font-display text-2xl font-extrabold">
              ₹{PURCHASES.yearly.price}/वर्ष
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-gold">
              <Check className="size-3.5 shrink-0" />
              <span>सर्व PRO सुविधा + ₹99 चे 15-धड्यांचे मराठी ई-बुक पूर्णपणे मोफत</span>
            </div>
            <div className="mt-3 grid gap-2">
              <Button asChild size="sm" variant="gold" className="w-full">
                <a href={PURCHASES.yearly.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink />
                  वार्षिक PRO घ्या
                </a>
              </Button>
              <a
                href={PURCHASES.ebook.previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1 text-xs font-bold text-gold hover:underline"
              >
                <BookOpen className="size-3.5 shrink-0" />
                <span data-no-translate>ebook.gavranfarm.in</span>
                <ExternalLink className="size-3 shrink-0" />
              </a>
            </div>
          </div>
        </div>

        {hasFreeEbook ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-success/30 bg-tint-green/50 p-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-tint-green-ink">
              <CheckCircle2 className="size-4 shrink-0 text-success" />
              तुमच्यासाठी ई-बुक मोफत अनलॉक आहे
            </span>
            <Button
              asChild
              size="sm"
              className="bg-pine text-pine-foreground hover:bg-primary-deep"
            >
              <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer">
                <BookOpen />
                <span>मोफत ई-बुक वाचा (</span>
                <span data-no-translate>ebook.gavranfarm.in</span>
                <span>)</span>
              </a>
            </Button>
          </div>
        ) : (
          <div className="mt-3 grid gap-2 @sm:grid-cols-2">
            <Button asChild variant="soft">
              <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer">
                <BookOpen />
                <span data-no-translate>ebook.gavranfarm.in</span>
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={PURCHASES.ebook.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                ई-बुक खरेदी करा (₹99)
              </a>
            </Button>
          </div>
        )}
      </Panel>

      <ActivateProBox />

      <Panel>
        <SectionHeader title="WhatsApp मदत" sub="कोणत्याही मदतीसाठी थेट संपर्क साधा" />
        <Button asChild size="xl" className="w-full bg-[#1f5a2e] text-white hover:bg-[#184724]">
          <a
            href="https://wa.me/919185266472?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20GavRan%20Farm%20%E0%A4%B8%E0%A4%BE%E0%A4%A0%E0%A5%80%20%E0%A4%AE%E0%A4%A6%E0%A4%A4%20%E0%A4%B9%E0%A4%B5%E0%A5%80%20%E0%A4%86%E0%A4%B9%E0%A5%87."
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle />
            WhatsApp मदत · +91 9185266472
          </a>
        </Button>
      </Panel>
    </div>
  );
}

function SettingsForm() {
  const d = useFarm();
  const [farmName, setFarmName] = useState(d.settings.farmName);
  const [village, setVillage] = useState(d.settings.village);
  const [ownerName, setOwnerName] = useState(d.settings.ownerName);
  useEffect(() => {
    setFarmName(d.settings.farmName);
    setVillage(d.settings.village);
    setOwnerName(d.settings.ownerName);
  }, [d.settings]);
  return (
    <Panel>
      <SectionHeader title="फार्मची माहिती" sub="बॅनरवर दिसणारी माहिती" />
      <form
        className="grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const savedName = farmName.trim() || "माझा पोल्ट्री फार्म";
          farm.updateSettings({
            farmName: savedName,
            village: village.trim(),
            ownerName: ownerName.trim(),
          });
          void syncFarmNameToUserProfile(savedName);
          toast.success("माहिती जतन झाली");
        }}
      >
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">फार्मचे नाव</span>
          <input className="field" value={farmName} onChange={(e) => setFarmName(e.target.value)} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">गाव</span>
          <input className="field" value={village} onChange={(e) => setVillage(e.target.value)} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">मालकाचे नाव</span>
          <input
            className="field"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
          />
        </label>
        <Button type="submit" size="xl">
          <Save />
          जतन करा
        </Button>
      </form>
    </Panel>
  );
}

function More() {
  const admin = useEffectiveAdmin();
  const { openAdminPanel } = useForms();
  const handleSecretAdminTap = useSecretAdminTrigger();

  return (
    <div className="grid w-full min-w-0 gap-5">
      <PageTitle title="अधिक" sub="फार्म बदला, PRO प्लॅन्स, मदत आणि सेटिंग्ज" />
      <AccountSync />
      <PWAInstallButton variant="card" />
      <FarmSwitcher />
      <PlansAndSupport />
      {admin.isAdmin ? (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openAdminPanel}
            className="border-pine/30 bg-card text-xs font-bold text-primary hover:bg-tint-green"
          >
            <KeyRound className="size-3.5 text-gold-deep" />
            <span>Admin Panel (कोड जनरेटर)</span>
          </Button>
        </div>
      ) : null}
      <div className="grid grid-cols-1 gap-2 @2xs:grid-cols-2">
        <Button asChild variant="soft">
          <Link to="/showcase">
            <Images />
            ऑर्डर्स व डिलिव्हरी
          </Link>
        </Button>
        <Button asChild variant="soft">
          <Link to="/plans">
            <Tag />
            प्लॅन्स आणि ई-बुक
          </Link>
        </Button>
        <Button asChild variant="soft">
          <Link to="/demo">
            <Sparkles />
            सराव डेमो
          </Link>
        </Button>
        <UserGuide className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-secondary px-3 text-sm font-semibold text-primary" />
      </div>
      <Batches />
      <SettingsForm />
      <DataBackupCard showRestore showReset />
      <p
        onClick={handleSecretAdminTap}
        className="select-none text-center text-xs text-muted-foreground"
      >
        GavRanFarm · इंटरनेट नसतानाही चालते
      </p>
    </div>
  );
}
