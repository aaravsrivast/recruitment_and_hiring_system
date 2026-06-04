import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bot, Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { candidateNav } from "@/lib/nav";

export const Route = createFileRoute("/candidate/interview")({
  head: () => ({ meta: [{ title: "AI Interview · TalentFlow AI" }] }),
  component: InterviewPage,
});

function InterviewPage() {
  const [seconds, setSeconds] = useState(0);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    if (ended) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [ended]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  if (ended) {
    return (
      <AppShell role="Candidate" nav={candidateNav} userName="Ava Chen">
        <Card className="glass mx-auto max-w-xl p-10 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/15 text-success">
            <Bot className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-2xl font-semibold">Interview complete</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Thanks Ava! Your responses have been recorded. The recruiter will review your AI evaluation shortly.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Duration</p>
              <p className="mt-1 text-lg font-semibold">{mm}:{ss}</p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Questions</p>
              <p className="mt-1 text-lg font-semibold">12</p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Status</p>
              <p className="mt-1 text-lg font-semibold text-success">Submitted</p>
            </div>
          </div>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell role="Candidate" nav={candidateNav} userName="Ava Chen">
      <PageHeader
        title="AI Interview"
        description="Senior Frontend Engineer · Acme Corp"
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1"><span className="h-2 w-2 animate-pulse rounded-full bg-destructive" /> Recording</Badge>
            <Badge variant="outline">{mm}:{ss}</Badge>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="glass relative col-span-2 aspect-video overflow-hidden p-0">
          <div className="absolute inset-0 gradient-mesh" />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="grid h-28 w-28 place-items-center rounded-full gradient-primary shadow-glow">
              <Bot className="h-12 w-12 text-primary-foreground" />
            </div>
            <p className="mt-4 text-sm font-medium">TalentFlow AI Interviewer</p>
            <p className="text-xs text-muted-foreground">Speaking…</p>
          </div>

          <div className="absolute bottom-4 right-4 h-28 w-40 overflow-hidden rounded-lg border bg-black/40 backdrop-blur">
            <div className="flex h-full items-center justify-center text-xs text-white/70">
              {cam ? "Your camera" : <VideoOff className="h-5 w-5" />}
            </div>
          </div>

          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full glass p-2">
            <Button variant={mic ? "secondary" : "destructive"} size="icon" className="h-10 w-10 rounded-full" onClick={() => setMic(!mic)}>
              {mic ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            </Button>
            <Button variant={cam ? "secondary" : "destructive"} size="icon" className="h-10 w-10 rounded-full" onClick={() => setCam(!cam)}>
              {cam ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
            </Button>
            <Button variant="destructive" size="icon" className="h-10 w-10 rounded-full" onClick={() => setEnded(true)}>
              <PhoneOff className="h-4 w-4" />
            </Button>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="glass p-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Question 4 of 12</p>
            <Progress value={(4 / 12) * 100} className="mt-2 h-1.5" />
            <p className="mt-4 text-sm">
              Describe a time you had to refactor a large frontend codebase. What was your approach,
              and how did you ensure stability throughout the migration?
            </p>
          </Card>

          <Card className="glass p-5">
            <p className="text-sm font-medium">Live transcript</p>
            <div className="mt-3 space-y-2 text-xs">
              <p className="rounded-md bg-accent/40 p-2">AI: Describe a time you had to refactor a large frontend codebase…</p>
              <p className="rounded-md border p-2">You: Sure, at my last role I led a migration from class components to hooks across 400+ files…</p>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
