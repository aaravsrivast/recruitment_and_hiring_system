import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Building2, CheckCircle2, Clock, MapPin, Share2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { fetchPublicJob } from "@/lib/api";
import { formatEmploymentType } from "@/lib/adapters";
import { jobs as mockJobs } from "@/lib/mock-data";

export const Route = createFileRoute("/jobs/$id")({
  head: () => ({ meta: [{ title: "Open Role · Acme Corp" }] }),
  loader: async ({ params }) => {
    try {
      const j = await fetchPublicJob(params.id);
      return {
        job: {
          id: j.id,
          title: j.title,
          department: j.department,
          location: j.location,
          type: formatEmploymentType(j.employment_type),
          description: j.description,
          salary_range: j.salary_range,
          required_skills: j.required_skills,
          responsibilities: j.responsibilities,
          application_slug: j.application_slug,
          applicants: 0,
          posted: "Recently",
        },
      };
    } catch {
      const job = mockJobs.find((m) => m.id === params.id);
      if (!job) throw notFound();
      return { job: { ...job, description: "", salary_range: "", required_skills: [], responsibilities: [], application_slug: null } };
    }
  },
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center bg-background">
      <div className="text-center">
        <p className="text-muted-foreground">This job is no longer available.</p>
        <Link to="/" className="mt-3 inline-block text-sm text-primary hover:underline">Back home</Link>
      </div>
    </div>
  ),
  errorComponent: ({ reset }) => (
    <div className="grid min-h-screen place-items-center bg-background">
      <Button onClick={reset}>Retry</Button>
    </div>
  ),
  component: PublicJobPage,
});

function PublicJobPage() {
  const { job } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/70 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 md:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg gradient-primary text-primary-foreground shadow-glow">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-semibold">Acme Corp Careers</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero" />
        <div className="relative mx-auto max-w-5xl px-4 py-14 md:px-8">
          <Link to="/candidate/jobs" className="text-sm text-muted-foreground hover:text-foreground">← All open roles</Link>
          <div className="mt-6 flex flex-wrap items-start justify-between gap-6">
            <div>
              <Badge variant="outline" className="glass mb-3">{job.department}</Badge>
              <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl">{job.title}</h1>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4" /> Acme Corp</span>
                <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {job.location}</span>
                <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {job.type}</span>
                {job.salary_range && <span>· {job.salary_range}</span>}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success("Link copied");
                }}
              >
                <Share2 className="mr-1 h-4 w-4" /> Share
              </Button>
              <Link to="/candidate/apply" search={job.application_slug ? { slug: job.application_slug } : undefined}>
                <Button className="gradient-primary text-primary-foreground shadow-elegant">Apply now</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-3 md:px-8">
        <div className="space-y-8 md:col-span-2">
          <Block title="About the role">
            <p>{job.description || `We're hiring a ${job.title} to join our ${job.department} team in ${job.location}.`}</p>
          </Block>

          {job.responsibilities?.length > 0 && (
            <Block title="What you'll do">
              <ul className="space-y-2">
                {job.responsibilities.map((b: string) => (
                  <li key={b} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-success" /> <span>{b}</span></li>
                ))}
              </ul>
            </Block>
          )}

          {job.required_skills?.length > 0 && (
            <Block title="Required skills">
              <div className="flex flex-wrap gap-2">
                {job.required_skills.map((s: string) => (
                  <Badge key={s} variant="outline" className="px-3 py-1">{s}</Badge>
                ))}
              </div>
            </Block>
          )}
        </div>

        <aside className="space-y-4">
          <Card className="glass p-5 shadow-elegant">
            <p className="text-sm font-medium">Apply in 60 seconds</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Upload your resume and our AI will auto-fill the rest.
            </p>
            <Link to="/candidate/apply" search={job.application_slug ? { slug: job.application_slug } : undefined}>
              <Button className="mt-4 w-full gradient-primary text-primary-foreground shadow-elegant">Apply now</Button>
            </Link>
            <div className="mt-4 space-y-2 text-xs text-muted-foreground">
              <div className="flex justify-between"><span>Applicants</span><span>{job.applicants}</span></div>
              <div className="flex justify-between"><span>Posted</span><span>{job.posted}</span></div>
              <div className="flex justify-between"><span>Deadline</span><span>in 3 weeks</span></div>
            </div>
          </Card>

          <Card className="glass p-5">
            <p className="text-sm font-medium">About Acme Corp</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Acme Corp is a fast-growing SaaS company building the future of work for thousands of teams worldwide.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-md border p-2"><p className="text-muted-foreground">Founded</p><p className="font-medium">2018</p></div>
              <div className="rounded-md border p-2"><p className="text-muted-foreground">Team</p><p className="font-medium">300+</p></div>
            </div>
          </Card>
        </aside>
      </section>

      <footer className="border-t py-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 text-xs text-muted-foreground md:px-8">
          <span>Powered by TalentFlow AI</span>
          <Link to="/" className="hover:text-foreground">Learn more →</Link>
        </div>
      </footer>
    </div>
  );
}

function Block({ title, children }: { title: string; children: import("react").ReactNode }) {
  return (
    <div>
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="mt-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}
