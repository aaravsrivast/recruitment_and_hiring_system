import { createFileRoute, Link } from "@tanstack/react-router";
import { Bot, Calendar, Link as LinkIcon, Play } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { candidates } from "@/lib/mock-data";
import { recruiterNav } from "@/lib/nav";

export const Route = createFileRoute("/recruiter/interviews/")({
  head: () => ({ meta: [{ title: "AI Interviews · TalentFlow AI" }] }),
  component: () => {
    const list = candidates.slice(0, 6);
    return (
      <AppShell role="Recruiter" nav={recruiterNav}>
        <PageHeader
          title="AI Interviews"
          description="Schedule, monitor, and review automated candidate interviews."
          actions={<Button className="gradient-primary text-primary-foreground"><Calendar className="mr-1 h-4 w-4" /> Schedule</Button>}
        />

        <div className="grid gap-4 lg:grid-cols-3">
          {list.map((c, i) => {
            const status = i % 3 === 0 ? "In Progress" : i % 3 === 1 ? "Completed" : "Scheduled";
            return (
              <Card key={c.id} className="glass p-5">
                <div className="flex items-center gap-3">
                  <Avatar><AvatarFallback className="gradient-primary text-primary-foreground">{c.initials}</AvatarFallback></Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.role}</p>
                  </div>
                  <Badge variant={status === "In Progress" ? "default" : "secondary"} className={status === "In Progress" ? "gradient-primary text-primary-foreground" : ""}>{status}</Badge>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <Stat label="Questions" v="12" />
                  <Stat label="Duration" v="18m" />
                  <Stat label="Score" v={status === "Completed" ? String(c.score) : "—"} />
                </div>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => { navigator.clipboard.writeText("https://acme.talentflow.ai/interview/abc123"); toast.success("Link copied"); }}>
                    <LinkIcon className="mr-1 h-4 w-4" /> Copy link
                  </Button>
                  <Link to="/recruiter/interviews/$id" params={{ id: c.id }} className="flex-1">
                    <Button size="sm" className="w-full gradient-primary text-primary-foreground">
                      {status === "Completed" ? <><Bot className="mr-1 h-4 w-4" /> Report</> : <><Play className="mr-1 h-4 w-4" /> View</>}
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>

        <Card className="glass mt-6 p-5">
          <p className="text-sm font-medium">Live transcript · Ava Chen</p>
          <p className="text-xs text-muted-foreground">In progress · 12:42 elapsed</p>
          <div className="mt-4 space-y-3 text-sm">
            {[
              { who: "AI", t: "Tell me about a complex frontend system you architected end-to-end." },
              { who: "Candidate", t: "Sure — at my last role I led the rebuild of a multi-tenant analytics dashboard…" },
              { who: "AI", t: "Interesting. How did you handle the multi-tenant data isolation in the client?" },
              { who: "Candidate", t: "We scoped every query by tenant id at the GraphQL layer, and on the client we…" },
            ].map((m, i) => (
              <div key={i} className={`rounded-lg border p-3 ${m.who === "AI" ? "bg-accent/40" : ""}`}>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{m.who}</p>
                <p className="mt-1">{m.t}</p>
              </div>
            ))}
          </div>
        </Card>
      </AppShell>
    );
  },
});

function Stat({ label, v }: { label: string; v: string }) {
  return (
    <div className="rounded-md border p-2">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold">{v}</p>
    </div>
  );
}
