import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { MoreHorizontal, Plus } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { candidates, jobs, stages } from "@/lib/mock-data";
import { recruiterNav } from "@/lib/nav";

export const Route = createFileRoute("/recruiter/pipeline")({
  head: () => ({ meta: [{ title: "Pipeline · TalentFlow AI" }] }),
  component: PipelinePage,
});

type Card = (typeof candidates)[number];
const activeStages = stages.filter((s) => s !== "Rejected");

function PipelinePage() {
  const [job, setJob] = useState("all");
  const [board, setBoard] = useState(() => {
    // seed each column with some candidates
    const map: Record<string, Card[]> = {};
    activeStages.forEach((s) => (map[s] = []));
    candidates.forEach((c) => {
      const stage = activeStages.includes(c.stage as (typeof activeStages)[number])
        ? c.stage
        : "Applied";
      map[stage].push(c);
    });
    // duplicate some for visual density
    map["Applied"] = [...map["Applied"], ...candidates.slice(0, 2).map((c) => ({ ...c, id: c.id + "-b" }))];
    map["Screened"] = [...map["Screened"], ...candidates.slice(2, 4).map((c) => ({ ...c, id: c.id + "-c" }))];
    return map;
  });
  const [dragging, setDragging] = useState<{ id: string; from: string } | null>(null);

  const visible = useMemo(() => {
    if (job === "all") return board;
    const next: Record<string, Card[]> = {};
    activeStages.forEach((s) => (next[s] = board[s].filter((c) => c.role === jobs.find((j) => j.id === job)?.title)));
    return next;
  }, [board, job]);

  const onDrop = (to: string) => {
    if (!dragging) return;
    if (dragging.from === to) return setDragging(null);
    setBoard((prev) => {
      const next: Record<string, Card[]> = { ...prev };
      const card = next[dragging.from].find((c) => c.id === dragging.id);
      if (!card) return prev;
      next[dragging.from] = next[dragging.from].filter((c) => c.id !== dragging.id);
      next[to] = [{ ...card, stage: to }, ...next[to]];
      return next;
    });
    setDragging(null);
  };

  return (
    <AppShell role="Recruiter" nav={recruiterNav}>
      <PageHeader
        title="Candidate pipeline"
        description="Drag and drop candidates between stages."
        actions={
          <div className="flex items-center gap-2">
            <Select value={job} onValueChange={setJob}>
              <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All open jobs</SelectItem>
                {jobs.map((j) => (
                  <SelectItem key={j.id} value={j.id}>{j.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button className="gradient-primary text-primary-foreground"><Plus className="mr-1 h-4 w-4" /> Add candidate</Button>
          </div>
        }
      />

      <div className="-mx-4 overflow-x-auto px-4 md:-mx-8 md:px-8">
        <div className="flex min-w-max gap-4 pb-4">
          {activeStages.map((stage) => (
            <div
              key={stage}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(stage)}
              className="flex w-72 shrink-0 flex-col rounded-xl border bg-muted/30 p-3"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full gradient-primary" />
                  <p className="text-sm font-semibold">{stage}</p>
                  <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">{visible[stage].length}</Badge>
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6"><MoreHorizontal className="h-3.5 w-3.5" /></Button>
              </div>

              <div className="flex flex-col gap-2">
                {visible[stage].map((c) => (
                  <Link key={c.id} to="/recruiter/candidates/$id" params={{ id: c.id.split("-")[0] }}>
                    <Card
                      draggable
                      onDragStart={() => setDragging({ id: c.id, from: stage })}
                      className={`glass cursor-grab p-3 transition-all hover:shadow-elegant active:cursor-grabbing ${dragging?.id === c.id ? "opacity-50" : ""}`}
                    >
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8"><AvatarFallback className="gradient-primary text-[10px] text-primary-foreground">{c.initials}</AvatarFallback></Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{c.name}</p>
                          <p className="truncate text-[11px] text-muted-foreground">{c.role}</p>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <Badge variant="outline" className="border-success/30 text-success text-[10px]">{c.score}% match</Badge>
                        <span className="text-[10px] text-muted-foreground">{c.location}</span>
                      </div>
                    </Card>
                  </Link>
                ))}

                {visible[stage].length === 0 && (
                  <div className="rounded-lg border border-dashed py-6 text-center text-xs text-muted-foreground">
                    Drop candidates here
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
