import { createFileRoute, Link } from "@tanstack/react-router";
import { Bot, Briefcase, CheckCircle2, Clock } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { candidateJobs } from "@/lib/mock-data";
import { candidateNav } from "@/lib/nav";

export const Route = createFileRoute("/candidate/")({
  head: () => ({ meta: [{ title: "Candidate · TalentFlow AI" }] }),
  component: CandidateDashboard,
});

function CandidateDashboard() {
  return (
    <AppShell role="Candidate" nav={candidateNav} userName="Ava Chen">
      <PageHeader
        title="Hi Ava 👋"
        description="Here's the status of your applications and upcoming interviews."
        actions={<Link to="/candidate/jobs"><Button className="gradient-primary text-primary-foreground">Browse jobs</Button></Link>}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Active Applications" value={3} icon={Briefcase} />
        <StatCard label="AI Interviews" value={1} icon={Bot} hint="1 pending" />
        <StatCard label="Avg. Response Time" value="2.4 days" icon={Clock} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="glass p-5 lg:col-span-2">
          <p className="text-sm font-medium">My applications</p>
          <div className="mt-4 space-y-3">
            {candidateJobs.map((j) => (
              <div key={j.id} className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{j.title}</p>
                    <p className="text-xs text-muted-foreground">{j.company} · Applied {j.applied}</p>
                  </div>
                  <Badge variant="secondary">{j.status}</Badge>
                </div>
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Application progress</span>
                    <span>{j.progress}%</span>
                  </div>
                  <Progress value={j.progress} className="mt-1.5 h-2" />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="glass p-5">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium">AI Interview invitation</p>
            </div>
            <p className="mt-2 text-sm">
              Acme Corp invited you to complete an async AI interview for <b>Senior Frontend Engineer</b>.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Expires in 3 days · 25 min</p>
            <Link to="/candidate/interview">
              <Button className="mt-4 w-full gradient-primary text-primary-foreground">Start interview</Button>
            </Link>
          </Card>

          <Card className="glass p-5">
            <p className="text-sm font-medium">Profile completion</p>
            <Progress value={75} className="mt-3 h-2" />
            <ul className="mt-3 space-y-1.5 text-sm">
              {[
                { l: "Resume uploaded", d: true },
                { l: "Experience added", d: true },
                { l: "Skills tagged", d: true },
                { l: "Portfolio linked", d: false },
              ].map((s) => (
                <li key={s.l} className="flex items-center gap-2">
                  <CheckCircle2 className={`h-4 w-4 ${s.d ? "text-success" : "text-muted-foreground/40"}`} />
                  <span className={s.d ? "" : "text-muted-foreground"}>{s.l}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
