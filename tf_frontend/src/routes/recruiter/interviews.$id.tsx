import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Bot, CheckCircle2, Download, Sparkles, ThumbsUp, Volume2 } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { candidates } from "@/lib/mock-data";
import { recruiterNav } from "@/lib/nav";

export const Route = createFileRoute("/recruiter/interviews/$id")({
  head: ({ params }) => ({ meta: [{ title: `Interview Report · ${params.id} · TalentFlow AI` }] }),
  loader: ({ params }) => {
    const c = candidates.find((x) => x.id === params.id) ?? candidates[0];
    return { candidate: c };
  },
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <p className="text-lg font-semibold">Interview not found</p>
        <Link to="/recruiter/interviews" className="text-sm text-primary underline">Back to interviews</Link>
      </div>
    </div>
  ),
  errorComponent: ({ reset }) => {
    const router = useRouter();
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <Button onClick={() => { router.invalidate(); reset(); }}>Retry</Button>
      </div>
    );
  },
  component: ReportPage,
});

const competencies = [
  { name: "Technical depth", v: 92 },
  { name: "Problem solving", v: 88 },
  { name: "System design", v: 84 },
  { name: "Communication", v: 90 },
  { name: "Culture fit", v: 86 },
];

const transcript = [
  { who: "AI", t: "Walk me through a system you architected that had to scale." },
  { who: "Candidate", t: "I led the rebuild of our analytics pipeline. We moved from a monolithic Postgres setup to a Kafka + ClickHouse ingestion layer…", sentiment: "positive" },
  { who: "AI", t: "How did you handle backpressure between Kafka and ClickHouse?" },
  { who: "Candidate", t: "We batched writes into 5s windows, then used async inserts with a dead-letter queue for malformed events…", sentiment: "positive" },
  { who: "AI", t: "What would you do differently if you started over?" },
  { who: "Candidate", t: "Honestly, I'd invest in schema governance earlier. We paid down a lot of debt later.", sentiment: "neutral" },
];

function ReportPage() {
  const { candidate } = Route.useLoaderData();
  const overall = candidate.score;

  return (
    <AppShell role="Recruiter" nav={recruiterNav}>
      <PageHeader
        title={`Interview Report · ${candidate.name}`}
        description={`${candidate.role} · Completed Jun 3, 2026`}
        actions={
          <>
            <Link to="/recruiter/interviews"><Button variant="outline"><ArrowLeft className="mr-1 h-4 w-4" /> Back</Button></Link>
            <Button className="gradient-primary text-primary-foreground"><Download className="mr-1 h-4 w-4" /> Export PDF</Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card className="glass overflow-hidden">
            <div className="flex items-center gap-4 border-b p-5">
              <Avatar className="h-14 w-14">
                <AvatarFallback className="gradient-primary text-lg text-primary-foreground">{candidate.initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-lg font-semibold">{candidate.name}</p>
                <p className="text-sm text-muted-foreground">{candidate.role} · {candidate.location}</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-semibold text-primary">{overall}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">AI score</p>
              </div>
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-3">
              <Stat label="Duration" v="24m 18s" />
              <Stat label="Questions" v="12" />
              <Stat label="Recommendation" v="Advance" highlight />
            </div>
          </Card>

          <Card className="glass p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold">Competency breakdown</p>
              <Badge variant="outline" className="gap-1"><Sparkles className="h-3 w-3 text-primary" /> AI-scored</Badge>
            </div>
            <div className="space-y-4">
              {competencies.map((c) => (
                <div key={c.name}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium">{c.name}</span>
                    <span className="text-muted-foreground">{c.v}</span>
                  </div>
                  <Progress value={c.v} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="glass p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold">Transcript</p>
              <Button variant="outline" size="sm"><Volume2 className="mr-1 h-4 w-4" /> Play audio</Button>
            </div>
            <div className="space-y-3 text-sm">
              {transcript.map((m, i) => (
                <div key={i} className={`rounded-lg border p-3 ${m.who === "AI" ? "bg-accent/40" : ""}`}>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{m.who}</p>
                    {m.sentiment && (
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {m.sentiment}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1">{m.t}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="glass p-5">
            <div className="mb-3 flex items-center gap-2">
              <Bot className="h-4 w-4 text-primary" />
              <p className="text-sm font-semibold">AI Summary</p>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Strong technical signal across system design and problem solving. Articulates trade-offs clearly and reflects on past
              decisions. Recommended for the next round with a focus on team collaboration scenarios.
            </p>
          </Card>

          <Card className="glass p-5">
            <p className="mb-3 text-sm font-semibold">Strengths</p>
            <ul className="space-y-2 text-sm">
              {["Architectural reasoning", "Concrete examples", "Calm under follow-ups"].map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {s}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="glass p-5">
            <p className="mb-3 text-sm font-semibold">Watch-outs</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Light on people-management examples</li>
              <li>• Hesitated on cost-optimization question</li>
            </ul>
          </Card>

          <Card className="glass p-5">
            <p className="mb-3 text-sm font-semibold">Recruiter actions</p>
            <div className="flex flex-col gap-2">
              <Button className="gradient-primary text-primary-foreground"><ThumbsUp className="mr-1 h-4 w-4" /> Move to next stage</Button>
              <Button variant="outline">Request human interview</Button>
              <Button variant="ghost">Reject</Button>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

function Stat({ label, v, highlight }: { label: string; v: string; highlight?: boolean }) {
  return (
    <div className={`rounded-lg border p-4 ${highlight ? "border-primary/40 bg-primary/5" : ""}`}>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${highlight ? "text-primary" : ""}`}>{v}</p>
    </div>
  );
}
