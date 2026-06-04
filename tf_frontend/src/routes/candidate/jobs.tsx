import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Clock, MapPin } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { jobs } from "@/lib/mock-data";
import { candidateNav } from "@/lib/nav";

export const Route = createFileRoute("/candidate/jobs")({
  head: () => ({ meta: [{ title: "Browse Jobs · TalentFlow AI" }] }),
  component: () => (
    <AppShell role="Candidate" nav={candidateNav} userName="Ava Chen">
      <PageHeader title="Open positions" description="Discover roles that match your profile." />

      <div className="mb-4 flex flex-wrap gap-2">
        <Input placeholder="Search roles, companies, skills…" className="max-w-sm" />
        <Button variant="outline">Location</Button>
        <Button variant="outline">Department</Button>
        <Button variant="outline">Type</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {jobs.filter((j) => j.stage === "Open").map((j) => (
          <Card key={j.id} className="glass p-5 transition-all hover:-translate-y-0.5 hover:shadow-elegant">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg font-semibold">{j.title}</p>
                <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                  <Building2 className="h-3 w-3" /> Acme Corp
                </p>
              </div>
              <Badge variant="outline">{j.type}</Badge>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{j.location}</span>
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{j.posted}</span>
              <span>{j.department}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["React", "TypeScript", "GraphQL"].map((s) => (
                <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{j.applicants} applicants</span>
              <Link to="/candidate/apply">
                <Button size="sm" className="gradient-primary text-primary-foreground">Apply</Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </AppShell>
  ),
});
