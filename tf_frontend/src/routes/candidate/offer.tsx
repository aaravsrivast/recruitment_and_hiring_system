import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Download, FileSignature, Gift, MapPin, Sparkles } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { candidateNav } from "@/lib/nav";

export const Route = createFileRoute("/candidate/offer")({
  head: () => ({ meta: [{ title: "Your Offer · TalentFlow AI" }] }),
  component: OfferPage,
});

const steps = [
  { label: "Application", done: true },
  { label: "AI Interview", done: true },
  { label: "Human Interview", done: true },
  { label: "Offer", done: true },
  { label: "Signed", done: false },
  { label: "Onboarding", done: false },
];

function OfferPage() {
  const progress = (steps.filter((s) => s.done).length / steps.length) * 100;
  return (
    <AppShell role="Candidate" nav={candidateNav} userName="Ava Chen">
      <PageHeader
        title="Your Offer"
        description="Congratulations — Acme Corp has extended you an offer."
        actions={
          <Link to="/candidate"><Button variant="outline">Back to dashboard</Button></Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card className="glass relative overflow-hidden p-6">
            <div className="absolute inset-x-0 top-0 h-1 gradient-primary" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge className="gradient-primary text-primary-foreground">Offer extended</Badge>
                <h2 className="mt-3 text-2xl font-semibold">Senior Frontend Engineer</h2>
                <p className="text-sm text-muted-foreground">Acme Corp · Engineering · Remote</p>
              </div>
              <Sparkles className="h-8 w-8 text-primary" />
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <Term label="Base salary" v="$185,000" />
              <Term label="Signing bonus" v="$15,000" />
              <Term label="Equity" v="0.08% · 4yr" />
              <Term label="Start date" v="Jul 15, 2026" />
              <Term label="PTO" v="Unlimited" />
              <Term label="Location" v="Remote (US)" />
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <Button className="gradient-primary text-primary-foreground"><FileSignature className="mr-1 h-4 w-4" /> Sign offer letter</Button>
              <Button variant="outline"><Download className="mr-1 h-4 w-4" /> Download PDF</Button>
              <Button variant="ghost">Request changes</Button>
            </div>
          </Card>

          <Card className="glass p-5">
            <p className="mb-4 text-sm font-semibold">Benefits</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                "Premium health, dental & vision",
                "401(k) with 4% match",
                "$3,000 annual learning stipend",
                "Home office setup ($2,500)",
                "16 weeks parental leave",
                "Wellness benefits",
              ].map((b) => (
                <div key={b} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {b}
                </div>
              ))}
            </div>
          </Card>

          <Card className="glass p-5">
            <p className="mb-4 text-sm font-semibold">Onboarding checklist</p>
            <ul className="space-y-3 text-sm">
              {[
                { l: "Sign offer letter", d: false },
                { l: "Complete background check", d: false },
                { l: "Submit I-9 documentation", d: false },
                { l: "Equipment shipping form", d: false },
                { l: "First-day welcome session", d: false },
              ].map((s) => (
                <li key={s.l} className="flex items-center justify-between rounded-lg border p-3">
                  <span>{s.l}</span>
                  <Badge variant="outline">Pending</Badge>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="glass p-5">
            <p className="mb-3 text-sm font-semibold">Hiring progress</p>
            <Progress value={progress} />
            <ul className="mt-4 space-y-2 text-sm">
              {steps.map((s) => (
                <li key={s.label} className="flex items-center gap-2">
                  <CheckCircle2 className={`h-4 w-4 ${s.done ? "text-emerald-500" : "text-muted-foreground/40"}`} />
                  <span className={s.done ? "" : "text-muted-foreground"}>{s.label}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="glass p-5">
            <div className="flex items-center gap-2 text-sm font-semibold"><Gift className="h-4 w-4 text-primary" /> Welcome kit</div>
            <p className="mt-2 text-xs text-muted-foreground">
              MacBook Pro 16", monitor, headset, and Acme swag pack ship to your address once you sign.
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-lg border p-3 text-xs">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>123 Market St, San Francisco · <span className="text-primary underline">Change</span></span>
            </div>
          </Card>

          <Card className="glass p-5">
            <p className="text-sm font-semibold">Your recruiter</p>
            <p className="mt-1 text-sm">Jamie Lee</p>
            <p className="text-xs text-muted-foreground">jamie@acme.com · (415) 555-0182</p>
            <Button variant="outline" className="mt-3 w-full">Send message</Button>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

function Term({ label, v }: { label: string; v: string }) {
  return (
    <div className="rounded-lg border p-4">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold">{v}</p>
    </div>
  );
}
