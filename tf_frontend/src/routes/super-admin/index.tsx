import { createFileRoute, Link } from "@tanstack/react-router";
import { Bot, Building2, DollarSign, Plus, TrendingUp, Users2 } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell, PageHeader } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { superAdminNav } from "@/lib/nav";
import { revenueTrend, sourceData, tenants } from "@/lib/mock-data";

export const Route = createFileRoute("/super-admin/")({
  head: () => ({ meta: [{ title: "Super Admin · TalentFlow AI" }] }),
  component: SuperAdminDashboard,
});

const chartColors = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)"];

function SuperAdminDashboard() {
  return (
    <AppShell role="Super Admin" nav={superAdminNav} userName="Riley Stone">
      <PageHeader
        title="Platform overview"
        description="Real-time view of tenants, usage, and revenue across TalentFlow AI."
        actions={
          <Link to="/super-admin/tenants">
            <Button className="gradient-primary text-primary-foreground shadow-elegant">
              <Plus className="mr-1 h-4 w-4" /> New tenant
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Tenants" value="248" delta={12} icon={Building2} hint="14 trials this week" />
        <StatCard label="Active Recruiters" value="1,842" delta={8} icon={Users2} />
        <StatCard label="AI Interviews" value="28,419" delta={38} icon={Bot} hint="Last 30 days" />
        <StatCard label="MRR" value="$184k" delta={14} icon={DollarSign} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="glass p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Revenue trend</p>
              <p className="text-xs text-muted-foreground">Monthly recurring revenue ($k)</p>
            </div>
            <Badge variant="outline" className="gap-1 text-success border-success/30">
              <TrendingUp className="h-3 w-3" /> +28% YTD
            </Badge>
          </div>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrend}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Area type="monotone" dataKey="v" stroke="var(--color-chart-1)" fill="url(#rev)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="glass p-5">
          <p className="text-sm font-medium">Candidate sources</p>
          <p className="text-xs text-muted-foreground">Aggregated across tenants</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sourceData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={3}>
                  {sourceData.map((_, i) => (
                    <Cell key={i} fill={chartColors[i % chartColors.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5">
            {sourceData.map((s, i) => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: chartColors[i] }} />
                  {s.name}
                </span>
                <span className="text-muted-foreground">{s.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="glass p-5 lg:col-span-2">
          <p className="text-sm font-medium">Top tenants by usage</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tenants.slice(0, 6).map((t) => ({ name: t.name.split(" ")[0], jobs: t.jobs, users: t.users }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Bar dataKey="users" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="jobs" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="glass p-5">
          <p className="text-sm font-medium">Recent tenants</p>
          <div className="mt-4 space-y-3">
            {tenants.slice(0, 5).map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.plan} · {t.users} users</p>
                </div>
                <Badge
                  variant={t.status === "Active" ? "default" : t.status === "Trial" ? "secondary" : "destructive"}
                  className={t.status === "Active" ? "gradient-primary text-primary-foreground" : ""}
                >
                  {t.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
