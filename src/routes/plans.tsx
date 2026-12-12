import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, CheckCircle2, ExternalLink, FileText, ShieldCheck } from "lucide-react";
import { AccountSync } from "@/components/farm/account-sync";
import { DataBackupCard } from "@/components/farm/data-backup";
import { PlansComparison } from "@/components/farm/plans-comparison";
import { ActivateProBox, useHasFreeEbook } from "@/components/farm/pro-activation";
import { PageTitle } from "@/components/farm/ui-bits";
import { UserGuide } from "@/components/site/user-guide";
import { Button } from "@/components/ui/button";
import { PURCHASES } from "@/lib/plans";

const DESCRIPTION =
  "GavRan Farm PRO प्लॅन्स: मासिक PRO ₹99/महिना, वार्षिक PRO ₹799/वर्ष (₹99 चे ई-बुक पूर्णपणे मोफत). खाते सिंक व डेटा बॅकअप.";

export const Route = createFileRoute("/plans")({
  head: () => ({
    meta: [
      { title: "माझे खाते व प्लॅन | GavRanFarm" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "माझे खाते व प्लॅन | GavRanFarm" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Plans,
});

function Plans() {
  const hasFreeEbook = useHasFreeEbook();

  return (
    <div className="grid w-full min-w-0 gap-5">
      <PageTitle title="माझे खाते व प्लॅन" sub="फार्म स्मार्ट ट्रॅकर PRO प्लॅन्स, खाते व डेटा बॅकअप" />

      <PlansComparison />

      <ActivateProBox />

      <AccountSync />
      <DataBackupCard showRestore />

      <article className="rounded-2xl border border-card-line bg-card p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
            <BookOpen className="size-5" />
            मराठी गावरान कुक्कुटपालन ई-बुक (15 धडे)
          </h2>
          {hasFreeEbook ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-tint-green px-2.5 py-1 text-xs font-extrabold text-tint-green-ink">
              <CheckCircle2 className="size-3.5" />
              तुमच्यासाठी मोफत अनलॉक
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          वार्षिक PRO (₹{PURCHASES.yearly.price}) मध्ये हे ई-बुक पूर्णपणे मोफत मिळते, किंवा स्वतंत्रपणे फक्त ₹
          {PURCHASES.ebook.price} मध्ये घेता येते.
        </p>
        {hasFreeEbook ? (
          <div className="mt-4">
            <Button
              asChild
              size="lg"
              className="w-full bg-pine text-pine-foreground hover:bg-primary-deep"
            >
              <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer">
                <BookOpen />
                <span>मोफत ई-बुक वाचा (</span>
                <span data-no-translate>ebook.gavranfarm.in</span>
                <span>)</span>
                <ExternalLink className="size-4" />
              </a>
            </Button>
          </div>
        ) : (
          <>
            <p className="mt-2 text-3xl font-extrabold text-primary tabular-nums">
              ₹{PURCHASES.ebook.price}
            </p>
            <div className="mt-4 grid gap-2 @sm:grid-cols-2">
              <Button asChild variant="gold">
                <a href={PURCHASES.ebook.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink />
                  ई-बुक खरेदी करा (₹{PURCHASES.ebook.price})
                </a>
              </Button>
              <Button asChild variant="outline">
                <a href={PURCHASES.ebook.previewUrl} target="_blank" rel="noopener noreferrer">
                  <BookOpen />
                  <span data-no-translate>ebook.gavranfarm.in</span>
                </a>
              </Button>
            </div>
          </>
        )}
      </article>

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="soft" size="sm">
          <Link to="/digital-delivery">
            <FileText />
            डिजिटल वितरण धोरण
          </Link>
        </Button>
        <Button asChild variant="soft" size="sm">
          <Link to="/refund-policy">
            <ShieldCheck />
            परतावा व रद्द धोरण
          </Link>
        </Button>
      </div>

      <div className="border-t pt-4">
        <UserGuide />
      </div>
    </div>
  );
}
