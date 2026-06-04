import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Calendar, Download, FileText, Mail, MapPin, Phone, Sparkles, Video } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { candidates } from "@/lib/mock-data";
import { recruiterNav } from "@/lib/nav";

export const Route = createFileRoute("/recruiter/candidates/$id")({
  head: () => ({ meta: [{ title: `Candidate · TalentFlow AI` }] }),
  loader: ({ params }) => {
    const c = candidates.find((x) => x.id === params.id);
    if (!c) throw notFound();
    return { candidate: c };
  },
  notFoundComponent: () => (
    <AppShell role="Recruiter" nav={recruiterNav}>
      <p className="text-muted-foreground">Candidate not found.</p>
    </AppShell>
  ),
  errorComponent: ({ reset }) => (
    <AppShell role="Recruiter" nav={recruiterNav}>
      <p>Couldn't load candidate. <Button variant="link" onClick={reset}>Retry</Button></p>
    </AppShell>
  ),
  component: CandidateProfile,
});

function CandidateProfile() {
  const { candidate: c } = Route.useLoaderData();

  return (
    <AppShell role="Recruiter" nav={recruiterNav}>
      <Link to="/recruiter/candidates" className="mb-4 inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="mr-1 h-4 w-4" /> Back to candidates
      </Link>

      <Card className="glass mb-6 overflow-hidden p-6">
        <div className="flex flex-wrap items-start gap-6">
          <Avatar className="h-20 w-20">
            <AvatarFallback className="gradient-primary text-2xl text-primary-foreground">{c.initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="text-2xl font-semibold tracking-tight">{c.name}</h1>
            <p className="text-muted-foreground">{c.role}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {c.location}</span>
              <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {c.name.toLowerCase().replace(" ", ".")}@email.com</span>
              <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> +1 (555) 123-4567</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge className="gradient-primary text-primary-foreground">{c.stage}</Badge>
              <Badge variant="outline">Applied 4 days ago</Badge>
            </div>
          </div>
          <div className="flex flex-col items-center">
            <div className="grid h-24 w-24 place-items-center rounded-full border-4 border-success/30 text-success">
              <div className="text-center">
                <p className="text-2xl font-bold">{c.score}</p>
                <p className="text-[10px] uppercase tracking-wider">Match</p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button size="sm" className="gradient-primary text-primary-foreground"><Calendar className="mr-1 h-4 w-4" /> Schedule</Button>
              <Button size="sm" variant="outline"><Video className="mr-1 h-4 w-4" /> AI Interview</Button>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <Score label="Skills Match" v={c.skill} />
          <Score label="Experience" v={c.exp} />
          <Score label="Education" v={c.edu} />
          <Score label="Resume Quality" v={Math.min(100, c.score + 4)} />
        </div>
      </Card>

      <Tabs defaultValue="ai">
        <TabsList>
          <TabsTrigger value="ai">AI Analysis</TabsTrigger>
          <TabsTrigger value="resume">Resume</TabsTrigger>
          <TabsTrigger value="skills">Extracted Skills</TabsTrigger>
          <TabsTrigger value="interviews">Interview Reports</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="ai" className="mt-4 grid gap-4 lg:grid-cols-3">
          <Card className="glass p-5 lg:col-span-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium">AI Explanation</p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">{c.name}</span> is a strong match for this role.
              Their resume highlights {c.skill}% alignment with required skills, with deep expertise in React, TypeScript, and
              system design. They have led teams of 4–8 engineers and shipped large-scale products, matching the role's
              seniority bar. Watch for: limited exposure to backend infrastructure.
            </p>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-success">Strengths</p>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>• 8+ years in modern frontend stacks</li>
                  <li>• Strong design systems experience</li>
                  <li>• Excellent written communication</li>
                </ul>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-warning">Areas to probe</p>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>• Distributed systems experience</li>
                  <li>• Direct mentorship of juniors</li>
                  <li>• On-call/incident response</li>
                </ul>
              </div>
            </div>
          </Card>

          <Card className="glass p-5">
            <p className="text-sm font-medium">Suggested questions</p>
            <div className="mt-3 space-y-3 text-sm">
              {[
                "Walk me through a complex frontend system you've architected.",
                "How do you balance velocity with code quality on a 8-person team?",
                "Describe an outage you led debugging end-to-end.",
                "How do you mentor a struggling junior engineer?",
              ].map((q) => (
                <div key={q} className="rounded-lg border p-3 text-sm">{q}</div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="resume" className="mt-4">
          <Card className="glass flex h-96 items-center justify-center p-5">
            <div className="text-center">
              <FileText className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium">{c.name.replace(" ", "_")}_Resume.pdf</p>
              <p className="text-xs text-muted-foreground">1.2 MB · 2 pages</p>
              <Button size="sm" variant="outline" className="mt-4"><Download className="mr-1 h-4 w-4" /> Download</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="skills" className="mt-4">
          <Card className="glass p-5">
            <div className="flex flex-wrap gap-2">
              {["React", "TypeScript", "Next.js", "GraphQL", "Tailwind CSS", "Node.js", "PostgreSQL", "AWS", "System Design", "Jest", "Cypress", "Figma"].map((s) => (
                <Badge key={s} variant="outline" className="px-3 py-1">{s}</Badge>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="interviews" className="mt-4 space-y-3">
          {[
            { t: "AI Screening Interview", d: "Score: 92 · 18 min · 12 questions", date: "Mar 14" },
            { t: "Technical Deep-Dive", d: "Score: 88 · 45 min · Live coding", date: "Mar 16" },
          ].map((i) => (
            <Card key={i.t} className="glass flex items-center justify-between p-4">
              <div>
                <p className="font-medium">{i.t}</p>
                <p className="text-xs text-muted-foreground">{i.d}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{i.date}</span>
                <Button variant="outline" size="sm">View report</Button>
              </div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="timeline" className="mt-4">
          <Card className="glass p-5">
            <div className="space-y-4">
              {[
                { t: "Application submitted", d: "Resume uploaded and parsed", date: "Mar 12, 9:14 AM" },
                { t: "AI screening completed", d: "Score: 92", date: "Mar 14, 2:00 PM" },
                { t: "Shortlisted", d: "By Alex Morgan", date: "Mar 15, 10:30 AM" },
                { t: "Technical interview scheduled", d: "With Jamie Lee", date: "Mar 18, 1:00 PM" },
              ].map((e, i, arr) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="h-2.5 w-2.5 rounded-full gradient-primary" />
                    {i < arr.length - 1 && <div className="mt-1 w-px flex-1 bg-border" />}
                  </div>
                  <div className="pb-4">
                    <p className="text-sm font-medium">{e.t}</p>
                    <p className="text-xs text-muted-foreground">{e.d}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{e.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}

function Score({ label, v }: { label: string; v: number }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-end justify-between">
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
        <span className="text-lg font-semibold">{v}%</span>
      </div>
      <Progress value={v} className="mt-2 h-1.5" />
    </div>
  );
}
