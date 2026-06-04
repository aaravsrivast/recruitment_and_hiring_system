import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bot, Briefcase, Plus, TrendingUp, UsersRound } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell, PageHeader } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { interviewPerf } from "@/lib/mock-data";
import { recruiterNav } from "@/lib/nav";
import { fetchAnalyticsDashboard, fetchCandidatesList, queryKeys } from "@/lib/queries";
import { getUser } from "@/lib/auth";

export const Route = createFileRoute("/recruiter/")({
  head: () => ({ meta: [{ title: "Recruiter · TalentFlow AI" }] }),
  component: RecruiterDashboard,
});

function RecruiterDashboard() {
  const user = getUser();
  const { data: candidates = [] } = useQuery({ queryKey: queryKeys.candidates, queryFn: fetchCandidatesList });
  const { data: analytics } = useQuery({ queryKey: queryKeys.analytics, queryFn: fetchAnalyticsDashboard });
  const top = [...candidates].sort((a, b) => b.score - a.score).slice(0, 5);
  const funnelData = analytics?.funnel ?? [];
  const stats = analytics?.stats;

  return (
    <AppShell role="Recruiter" nav={recruiterNav}>
      <PageHeader
        title={`Welcome back, ${user?.full_name?.split(" ")[0] ?? "there"}`}
        description="Here's what's happening across your pipeline today."
        actions={
          <Link to="/recruiter/jobs">
            <Button className="gradient-primary text-primary-foreground shadow-elegant">
              <Plus className="mr-1 h-4 w-4" /> New job
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Open Positions" value={stats?.openPositions ?? 0} delta={9} icon={Briefcase} />
        <StatCard label="Active Candidates" value={stats?.activeCandidates ?? 0} delta={14} icon={UsersRound} />
        <StatCard label="AI Interviews" value={stats?.aiInterviews ?? 0} delta={38} icon={Bot} hint="This month" />
        <StatCard label="Conversion" value={stats?.conversion ?? "—"} delta={4} icon={TrendingUp} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="glass p-5 lg:col-span-2">
          <p className="text-sm font-medium">Hiring funnel</p>
          <p className="text-xs text-muted-foreground">Candidates across all open roles</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis type="number" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis dataKey="stage" type="category" stroke="var(--color-muted-foreground)" fontSize={12} width={110} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Bar dataKey="value" fill="var(--color-chart-1)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="glass p-5">
          <p className="text-sm font-medium">Interview performance</p>
          <p className="text-xs text-muted-foreground">Avg quality score</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={interviewPerf}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="week" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} domain={[60, 100]} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Line type="monotone" dataKey="ai" stroke="var(--color-chart-1)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="human" stroke="var(--color-chart-2)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="glass p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Top candidates this week</p>
            <Link to="/recruiter/candidates" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          <div className="mt-4 space-y-2">
            {top.map((c) => (
              <Link key={c.id} to="/recruiter/candidates/$id" params={{ id: c.id }}>
                <div className="flex items-center gap-4 rounded-lg border p-3 transition-colors hover:bg-accent/40">
                  <Avatar><AvatarFallback className="gradient-primary text-xs text-primary-foreground">{c.initials}</AvatarFallback></Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium">{c.name}</p>
                      <Badge variant="outline" className="border-success/30 text-success">{c.score}%</Badge>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{c.role} · {c.location}</p>
                  </div>
                  <Badge variant="secondary">{c.stage}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="glass p-5">
          <p className="text-sm font-medium">Profile completion</p>
          <p className="text-xs text-muted-foreground">Workspace setup</p>
          <div className="mt-5 space-y-4">
            {[
              { l: "Brand & careers page", v: 100 },
              { l: "Team invited", v: 80 },
              { l: "AI interview templates", v: 60 },
              { l: "Integrations connected", v: 40 },
            ].map((s) => (
              <div key={s.l}>
                <div className="flex justify-between text-xs">
                  <span>{s.l}</span>
                  <span className="text-muted-foreground">{s.v}%</span>
                </div>
                <Progress value={s.v} className="mt-1.5 h-2" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
