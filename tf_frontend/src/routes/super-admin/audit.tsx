import { createFileRoute } from "@tanstack/react-router";
import { Download, Filter, Search, ShieldAlert } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { superAdminNav } from "@/lib/nav";

const logs = [
  { t: "12:42:18", actor: "alex@acme.com", action: "tenant.suspend", target: "Umbrella Co", ip: "10.0.4.21", severity: "warning" },
  { t: "12:38:02", actor: "jamie@acme.com", action: "candidate.export", target: "Senior Frontend pipeline", ip: "10.0.4.88", severity: "info" },
  { t: "12:14:55", actor: "system", action: "auth.mfa_failure", target: "tom@globex.co", ip: "203.0.113.42", severity: "critical" },
  { t: "11:58:30", actor: "priya@northwind.io", action: "job.publish", target: "Product Designer", ip: "10.2.1.17", severity: "info" },
  { t: "11:44:11", actor: "alex@acme.com", action: "role.grant", target: "sofia@initech.com → Admin", ip: "10.0.4.21", severity: "warning" },
  { t: "11:20:09", actor: "system", action: "backup.complete", target: "tenant_t4", ip: "—", severity: "info" },
  { t: "10:51:47", actor: "kenji@stark.dev", action: "api_key.create", target: "Integrations · Greenhouse", ip: "198.51.100.7", severity: "warning" },
  { t: "10:31:02", actor: "system", action: "billing.charge_succeeded", target: "Acme Corp · $4,900", ip: "—", severity: "info" },
];

const sevStyle: Record<string, string> = {
  info: "bg-muted text-foreground",
  warning: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  critical: "bg-destructive/15 text-destructive",
};

export const Route = createFileRoute("/super-admin/audit")({
  head: () => ({ meta: [{ title: "Audit Logs · TalentFlow AI" }] }),
  component: () => (
    <AppShell role="Super Admin" nav={superAdminNav}>
      <PageHeader
        title="Audit Logs"
        description="Immutable record of every privileged action across the platform."
        actions={<Button variant="outline"><Download className="mr-1 h-4 w-4" /> Export</Button>}
      />

      <Card className="glass p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search actor, action, target…" className="pl-9" />
          </div>
          <Button variant="outline" size="sm"><Filter className="mr-1 h-4 w-4" /> Filters</Button>
        </div>

        <div className="space-y-2">
          {logs.map((l, i) => (
            <div key={i} className="grid grid-cols-12 items-center gap-3 rounded-lg border p-3 text-sm">
              <div className="col-span-2 font-mono text-xs text-muted-foreground">{l.t}</div>
              <div className="col-span-3 truncate">{l.actor}</div>
              <div className="col-span-3">
                <Badge variant="outline" className="font-mono text-[11px]">{l.action}</Badge>
              </div>
              <div className="col-span-3 truncate text-muted-foreground">{l.target}</div>
              <div className="col-span-1 text-right">
                <Badge className={`gap-1 ${sevStyle[l.severity]}`}>
                  {l.severity === "critical" && <ShieldAlert className="h-3 w-3" />}
                  {l.severity}
                </Badge>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">Showing 8 of 12,481 events · Retention: 7 years</p>
      </Card>
    </AppShell>
  ),
});
