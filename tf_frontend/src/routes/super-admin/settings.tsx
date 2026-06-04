import { createFileRoute } from "@tanstack/react-router";
import { Key, Mail, Save, Shield, Webhook } from "lucide-react";
import type { ReactNode } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { superAdminNav } from "@/lib/nav";

export const Route = createFileRoute("/super-admin/settings")({
  head: () => ({ meta: [{ title: "Settings · TalentFlow AI" }] }),
  component: () => (
    <AppShell role="Super Admin" nav={superAdminNav}>
      <PageHeader
        title="Platform Settings"
        description="Global configuration applied across every tenant."
        actions={<Button className="gradient-primary text-primary-foreground"><Save className="mr-1 h-4 w-4" /> Save changes</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Section icon={<Shield className="h-4 w-4 text-primary" />} title="Security" desc="Authentication and access controls.">
          <Toggle label="Enforce MFA for all admins" defaultChecked />
          <Toggle label="Require SSO for Enterprise tenants" defaultChecked />
          <Toggle label="Allow personal email domains" />
          <Field label="Session timeout (minutes)" defaultValue="30" />
        </Section>

        <Section icon={<Key className="h-4 w-4 text-primary" />} title="API & Integrations" desc="Manage outbound integrations and keys.">
          <div className="rounded-lg border p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Production API key</p>
                <p className="font-mono text-xs text-muted-foreground">tf_live_••••••••••••a8c2</p>
              </div>
              <Button variant="outline" size="sm">Rotate</Button>
            </div>
          </div>
          <Toggle label="Greenhouse sync" defaultChecked />
          <Toggle label="Slack notifications" defaultChecked />
          <Toggle label="Workday connector" />
        </Section>

        <Section icon={<Webhook className="h-4 w-4 text-primary" />} title="Webhooks" desc="Outbound event delivery.">
          <Field label="Endpoint URL" defaultValue="https://hooks.acme.com/talentflow" />
          <Field label="Signing secret" defaultValue="whsec_••••••••" />
          <Toggle label="Retry failed deliveries" defaultChecked />
        </Section>

        <Section icon={<Mail className="h-4 w-4 text-primary" />} title="Notifications" desc="Default email and in-app preferences.">
          <Toggle label="New candidate alerts" defaultChecked />
          <Toggle label="Interview completion summaries" defaultChecked />
          <Toggle label="Weekly hiring digest" />
          <Field label="From address" defaultValue="hiring@talentflow.ai" />
        </Section>

        <Card className="glass p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Danger zone</p>
              <p className="text-xs text-muted-foreground">Irreversible platform-wide operations.</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="bg-amber-500/10 text-amber-600 dark:text-amber-400">Use with caution</Badge>
              <Button variant="outline">Purge soft-deleted tenants</Button>
              <Button variant="destructive">Rotate master encryption key</Button>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  ),
});

function Section({ icon, title, desc, children }: { icon: ReactNode; title: string; desc: string; children: ReactNode }) {
  return (
    <Card className="glass p-5">
      <div className="mb-4 flex items-start gap-3">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10">{icon}</div>
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-xs text-muted-foreground">{desc}</p>
        </div>
      </div>
      <div className="space-y-3">{children}</div>
    </Card>
  );
}

function Toggle({ label, defaultChecked }: { label: string; defaultChecked?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-lg border p-3">
      <Label className="text-sm font-normal">{label}</Label>
      <Switch defaultChecked={defaultChecked} />
    </div>
  );
}

function Field({ label, defaultValue }: { label: string; defaultValue?: string }) {
  return (
    <div>
      <Label className="mb-1 block text-xs text-muted-foreground">{label}</Label>
      <Input defaultValue={defaultValue} />
    </div>
  );
}
