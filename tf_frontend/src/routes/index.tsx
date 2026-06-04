import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Bot, CheckCircle2, Lock, Shield, Sparkles, Users, Workflow, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TalentFlow AI — Hire smarter with AI" },
      { name: "description", content: "AI-powered recruitment platform with automated interviews, candidate ranking, and analytics for modern hiring teams." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b bg-background/60 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg gradient-primary text-primary-foreground shadow-glow">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-semibold tracking-tight">TalentFlow AI</span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Platform</a>
            <a href="#workflow" className="hover:text-foreground">Workflow</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
            <a href="#customers" className="hover:text-foreground">Customers</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/login"><Button variant="ghost" size="sm">Sign in</Button></Link>
            <Link to="/signup"><Button size="sm" className="gradient-primary text-primary-foreground shadow-elegant">Get started</Button></Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 md:px-8 md:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="outline" className="glass mb-6 gap-1.5 px-3 py-1">
              <Sparkles className="h-3 w-3 text-primary" />
              <span className="text-xs">Introducing AI Interviewer v2 — now in GA</span>
            </Badge>
            <h1 className="text-balance text-5xl font-bold tracking-tight md:text-7xl">
              Hire <span className="text-gradient">10× faster</span><br />
              with AI-powered recruiting
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              TalentFlow AI handles sourcing, screening, interviewing, and ranking so your team
              can focus on what matters: meeting the best candidates.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link to="/signup">
                <Button size="lg" className="gradient-primary text-primary-foreground shadow-elegant">
                  Start free trial <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/recruiter">
                <Button size="lg" variant="outline" className="glass">
                  View live demo
                </Button>
              </Link>
            </div>
            <p className="mt-6 text-xs text-muted-foreground">
              No credit card required · 14-day trial · SOC 2 Type II
            </p>
          </div>

          {/* Dashboard mockup */}
          <div className="relative mx-auto mt-16 max-w-5xl">
            <div className="absolute -inset-4 gradient-primary rounded-3xl opacity-20 blur-3xl" />
            <Card className="glass relative overflow-hidden p-2 shadow-elegant">
              <div className="rounded-xl border bg-card p-6">
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {[
                    { l: "Open roles", v: "128", d: "+12%" },
                    { l: "AI interviews", v: "2,418", d: "+38%" },
                    { l: "Time-to-hire", v: "11d", d: "-22%" },
                    { l: "Quality score", v: "94", d: "+6%" },
                  ].map((s) => (
                    <div key={s.l} className="rounded-lg border bg-background/50 p-4">
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.l}</p>
                      <p className="mt-1 text-2xl font-semibold">{s.v}</p>
                      <p className="mt-1 text-xs text-success">{s.d}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  <div className="col-span-2 h-48 rounded-lg border gradient-mesh" />
                  <div className="h-48 rounded-lg border bg-background/50 p-4">
                    <p className="text-sm font-medium">Hiring funnel</p>
                    <div className="mt-3 space-y-2">
                      {[80, 60, 42, 24, 12].map((w, i) => (
                        <div key={i} className="h-3 rounded-full bg-muted">
                          <div className="h-full rounded-full gradient-primary" style={{ width: `${w}%` }} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Logos */}
      <section className="border-y bg-muted/30 py-10">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <p className="text-center text-xs uppercase tracking-wider text-muted-foreground">
            Trusted by recruiting teams at
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-4 opacity-60">
            {["ACME", "NORTHWIND", "GLOBEX", "INITECH", "STARK", "UMBRELLA"].map((n) => (
              <span key={n} className="text-lg font-bold tracking-widest">{n}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-24 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="outline">Platform</Badge>
          <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
            Everything you need to scale hiring
          </h2>
          <p className="mt-4 text-muted-foreground">
            Built for modern HR and TA teams — from your first hire to your ten-thousandth.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            { i: Bot, t: "AI Interviewer", d: "Conduct structured voice & video interviews 24/7 with adaptive follow-up questions." },
            { i: Workflow, t: "Smart Pipelines", d: "Auto-route candidates through customizable stages from Applied to Hired." },
            { i: BarChart3, t: "Hiring Analytics", d: "Funnel, source, and time-to-hire dashboards for every role and team." },
            { i: Users, t: "Candidate Ranking", d: "Transparent AI match scores backed by skills, experience, and education." },
            { i: Shield, t: "Multi-tenant SaaS", d: "Enterprise-grade isolation, SSO, audit logs, and RBAC out of the box." },
            { i: Zap, t: "Resume Intelligence", d: "Parse, extract, and enrich resumes into structured profiles in seconds." },
          ].map((f) => (
            <Card key={f.t} className="glass group p-6 transition-all hover:-translate-y-1 hover:shadow-elegant">
              <div className="grid h-11 w-11 place-items-center rounded-xl gradient-primary text-primary-foreground shadow-glow">
                <f.i className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-semibold">{f.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.d}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="border-t bg-muted/30 py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <Badge variant="outline">Workflow</Badge>
              <h2 className="mt-4 text-4xl font-bold tracking-tight">
                From job post to offer letter — automated
              </h2>
              <p className="mt-4 text-muted-foreground">
                A unified workspace that connects every step of your hiring funnel, with AI quietly
                doing the heavy lifting.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  "Post jobs with a shareable apply link and QR code",
                  "AI parses resumes and auto-fills applications",
                  "Candidates complete async AI interviews on demand",
                  "Recruiters review ranked shortlists with explainable scores",
                  "Schedule human interviews with one click",
                ].map((s) => (
                  <li key={s} className="flex gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 text-success" />
                    <span className="text-sm">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Card className="glass overflow-hidden p-6 shadow-elegant">
              <div className="space-y-3">
                {[
                  { s: "Applied", n: 1240, c: "chart-1" },
                  { s: "Screened", n: 680, c: "chart-2" },
                  { s: "Shortlisted", n: 312, c: "chart-3" },
                  { s: "AI Interview", n: 184, c: "chart-4" },
                  { s: "Hired", n: 22, c: "chart-5" },
                ].map((r, i, arr) => (
                  <div key={r.s} className="rounded-lg border p-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{r.s}</span>
                      <span className="text-muted-foreground">{r.n.toLocaleString()}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full gradient-primary"
                        style={{ width: `${(r.n / arr[0].n) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="mx-auto max-w-7xl px-4 py-24 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="outline">Built for every role</Badge>
          <h2 className="mt-4 text-4xl font-bold tracking-tight">Try the live demo</h2>
          <p className="mt-4 text-muted-foreground">
            Explore TalentFlow AI from the perspective of any user.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { t: "Super Admin", d: "Manage tenants, plans, and platform-wide analytics.", to: "/super-admin", i: Shield },
            { t: "Recruiter", d: "Run jobs, pipelines, AI interviews, and rank candidates.", to: "/recruiter", i: Users },
            { t: "Candidate", d: "Apply to jobs, upload resume, and take AI interviews.", to: "/candidate", i: Sparkles },
          ].map((r) => (
            <Link key={r.t} to={r.to}>
              <Card className="glass group h-full p-6 transition-all hover:-translate-y-1 hover:shadow-elegant">
                <div className="grid h-11 w-11 place-items-center rounded-xl gradient-primary text-primary-foreground shadow-glow">
                  <r.i className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold">{r.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{r.d}</p>
                <div className="mt-5 flex items-center text-sm font-medium text-primary">
                  Open demo <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="pricing" className="mx-auto max-w-7xl px-4 pb-24 md:px-8">
        <Card className="relative overflow-hidden p-12 text-center shadow-elegant">
          <div className="absolute inset-0 gradient-primary opacity-90" />
          <div className="relative">
            <h2 className="text-4xl font-bold tracking-tight text-primary-foreground md:text-5xl">
              Ready to hire smarter?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-primary-foreground/80">
              Join thousands of recruiting teams using TalentFlow AI to source and hire top talent.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/signup"><Button size="lg" variant="secondary">Start free trial</Button></Link>
              <Link to="/login"><Button size="lg" variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10">Sign in</Button></Link>
            </div>
          </div>
        </Card>
      </section>

      <footer className="border-t py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-sm text-muted-foreground md:px-8">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span>© 2026 TalentFlow AI · All rights reserved</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <Lock className="h-3 w-3" /> SOC 2 · GDPR · ISO 27001
          </div>
        </div>
      </footer>
    </div>
  );
}
