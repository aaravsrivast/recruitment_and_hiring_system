import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Briefcase, Building2, CreditCard, Settings, ShieldCheck, Users2 } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tenants } from "@/lib/mock-data";
import { superAdminNav } from "@/lib/nav";
import { StatCard } from "@/components/stat-card";

export const Route = createFileRoute("/super-admin/tenants/$id")({
  head: ({ params }) => ({ meta: [{ title: `Tenant · ${params.id} · TalentFlow AI` }] }),
  loader: ({ params }) => {
    const t = tenants.find((x) => x.id === params.id) ?? tenants[0];
    return { tenant: t };
  },
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center text-center">
      <div>
        <p className="text-lg font-semibold">Tenant not found</p>
        <Link to="/super-admin/tenants" className="text-sm text-primary underline">Back</Link>
      </div>
    </div>
  ),
  errorComponent: ({ reset }) => {
    const router = useRouter();
    return (
      <div className="grid min-h-screen place-items-center">
        <Button onClick={() => { router.invalidate(); reset(); }}>Retry</Button>
      </div>
    );
  },
  component: TenantDetail,
});

const seatUsage = 78;
const interviewUsage = 62;
const storageUsage = 34;

function TenantDetail() {
  const { tenant } = Route.useLoaderData();
  return (
    <AppShell role="Super Admin" nav={superAdminNav}>
      <PageHeader
        title={tenant.name}
        description={`${tenant.id}.talentflow.ai · ${tenant.plan} plan`}
        actions={
          <>
            <Link to="/super-admin/tenants"><Button variant="outline"><ArrowLeft className="mr-1 h-4 w-4" /> Tenants</Button></Link>
            <Button variant="outline"><Settings className="mr-1 h-4 w-4" /> Configure</Button>
            <Button className="gradient-primary text-primary-foreground"><ShieldCheck className="mr-1 h-4 w-4" /> Impersonate</Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Users" value={tenant.users} icon={Users2} delta={8} hint="Active seats" />
        <StatCard label="Open jobs" value={tenant.jobs} icon={Briefcase} delta={12} hint="+3 new" />
        <StatCard label="MRR" value={`$${tenant.mrr.toLocaleString()}`} icon={CreditCard} hint={`${tenant.plan} plan`} />
        <StatCard label="Status" value={tenant.status} icon={Building2} hint="Healthy" />
      </div>

      <Tabs defaultValue="overview" className="mt-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 grid gap-6 lg:grid-cols-2">
          <Card className="glass p-5">
            <p className="mb-4 text-sm font-semibold">Workspace details</p>
            <Row k="Workspace ID" v={tenant.id} />
            <Row k="Domain" v={`${tenant.id}.talentflow.ai`} />
            <Row k="Owner" v="alex@acme.com" />
            <Row k="Region" v="US-East" />
            <Row k="Created" v="Jan 14, 2024" />
          </Card>
          <Card className="glass p-5">
            <p className="mb-4 text-sm font-semibold">Recent activity</p>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between"><span>Published job · Senior Frontend Engineer</span><span className="text-muted-foreground">2h</span></li>
              <li className="flex justify-between"><span>Invited 4 recruiters</span><span className="text-muted-foreground">1d</span></li>
              <li className="flex justify-between"><span>Upgraded to Enterprise</span><span className="text-muted-foreground">2w</span></li>
              <li className="flex justify-between"><span>Enabled SSO (Okta)</span><span className="text-muted-foreground">1mo</span></li>
            </ul>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="mt-4 grid gap-6 lg:grid-cols-[2fr_1fr]">
          <Card className="glass p-5">
            <p className="mb-4 text-sm font-semibold">Invoices</p>
            <div className="space-y-2">
              {[
                { d: "Jun 1, 2026", n: "INV-2026-0612", a: tenant.mrr, s: "Paid" },
                { d: "May 1, 2026", n: "INV-2026-0511", a: tenant.mrr, s: "Paid" },
                { d: "Apr 1, 2026", n: "INV-2026-0410", a: tenant.mrr, s: "Paid" },
                { d: "Mar 1, 2026", n: "INV-2026-0309", a: tenant.mrr, s: "Paid" },
              ].map((i) => (
                <div key={i.n} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <div>
                    <p className="font-medium">{i.n}</p>
                    <p className="text-xs text-muted-foreground">{i.d}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span>${i.a.toLocaleString()}</span>
                    <Badge className="gradient-primary text-primary-foreground">{i.s}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <Card className="glass p-5">
            <p className="mb-3 text-sm font-semibold">Payment method</p>
            <div className="rounded-lg border p-4">
              <p className="text-sm font-medium">Visa •••• 4242</p>
              <p className="text-xs text-muted-foreground">Expires 08/28</p>
            </div>
            <Button variant="outline" className="mt-3 w-full">Update card</Button>
          </Card>
        </TabsContent>

        <TabsContent value="usage" className="mt-4 grid gap-6 md:grid-cols-3">
          <UsageCard label="Seats" used={tenant.users} cap={200} pct={seatUsage} />
          <UsageCard label="AI Interview minutes" used={6200} cap={10000} pct={interviewUsage} suffix="min" />
          <UsageCard label="Storage" used={34} cap={100} pct={storageUsage} suffix="GB" />
        </TabsContent>

        <TabsContent value="security" className="mt-4 grid gap-6 lg:grid-cols-2">
          <Card className="glass p-5">
            <p className="mb-3 text-sm font-semibold">SSO & MFA</p>
            <Row k="SSO Provider" v="Okta SAML" />
            <Row k="MFA Required" v="Yes" />
            <Row k="Session timeout" v="30 min" />
          </Card>
          <Card className="glass p-5">
            <p className="mb-3 text-sm font-semibold">Compliance</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">SOC 2 Type II</Badge>
              <Badge variant="outline">GDPR</Badge>
              <Badge variant="outline">CCPA</Badge>
              <Badge variant="outline">HIPAA</Badge>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between border-b py-2 text-sm last:border-0">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-medium">{v}</span>
    </div>
  );
}

function UsageCard({ label, used, cap, pct, suffix }: { label: string; used: number; cap: number; pct: number; suffix?: string }) {
  return (
    <Card className="glass p-5">
      <p className="text-sm font-medium">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{used.toLocaleString()} <span className="text-sm text-muted-foreground">/ {cap.toLocaleString()} {suffix}</span></p>
      <Progress value={pct} className="mt-3" />
      <p className="mt-2 text-xs text-muted-foreground">{pct}% of monthly quota</p>
    </Card>
  );
}
