import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Filter } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { stages } from "@/lib/mock-data";
import { recruiterNav } from "@/lib/nav";
import { fetchCandidatesList, queryKeys } from "@/lib/queries";

export const Route = createFileRoute("/recruiter/candidates/")({
  head: () => ({ meta: [{ title: "Candidates · TalentFlow AI" }] }),
  component: CandidatesPage,
});

function CandidatesPage() {
  const { data: candidates = [], isLoading } = useQuery({
    queryKey: queryKeys.candidates,
    queryFn: fetchCandidatesList,
  });

  return (
    <AppShell role="Recruiter" nav={recruiterNav}>
      <PageHeader
        title="Candidates"
        description="AI-ranked candidates across all open jobs."
        actions={<Button variant="outline"><Filter className="mr-1 h-4 w-4" /> Filters</Button>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input placeholder="Search by name, skill, or role…" className="max-w-sm" />
      </div>

      <Tabs defaultValue="All" className="mb-4">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="All">All</TabsTrigger>
          {stages.map((s) => (
            <TabsTrigger key={s} value={s}>{s}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="grid gap-3">
        {isLoading && <p className="text-sm text-muted-foreground">Loading candidates…</p>}
        {[...candidates].sort((a, b) => b.score - a.score).map((c, i) => (
          <Link key={c.id} to="/recruiter/candidates/$id" params={{ id: c.id }}>
            <Card className="glass p-4 transition-all hover:-translate-y-0.5 hover:shadow-elegant">
              <div className="flex items-center gap-4">
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold">#{i + 1}</div>
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="gradient-primary text-primary-foreground">{c.initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{c.name}</p>
                    <Badge variant="secondary">{c.stage}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{c.role} · {c.location}</p>
                </div>

                <div className="hidden flex-1 grid-cols-3 gap-3 md:grid">
                  <Metric label="Skills" value={c.skill} />
                  <Metric label="Experience" value={c.exp} />
                  <Metric label="Education" value={c.edu} />
                </div>

                <div className="flex shrink-0 flex-col items-end">
                  <div className="grid h-14 w-14 place-items-center rounded-full border-2 border-success/30 text-success">
                    <span className="text-lg font-bold">{c.score}</span>
                  </div>
                  <span className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">Match</span>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value}%</span>
      </div>
      <Progress value={value} className="mt-1 h-1.5" />
    </div>
  );
}
