import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { useState, type ReactNode } from "react";
import { CheckCircle2, FileText, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { candidateNav } from "@/lib/nav";
import { publicApi } from "@/lib/api";
import { ApiClientError } from "@/lib/api/client";

const searchSchema = z.object({
  slug: z.string().optional(),
});

export const Route = createFileRoute("/candidate/apply")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Apply · TalentFlow AI" }] }),
  component: ApplyPage,
});

const steps = ["Upload Resume", "AI Parsing", "Review Info", "Confirm", "Submitted"];

function ApplyPage() {
  const { slug } = Route.useSearch();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const next = () => {
    if (step === 0) {
      setStep(1);
      setTimeout(() => setStep(2), 1400);
    } else if (step === 3) {
      void submitApplication();
    } else {
      setStep((s) => s + 1);
    }
  };

  const submitApplication = async () => {
    if (!slug) {
      setStep(4);
      toast.success("Application submitted (demo mode — no job slug in URL)");
      return;
    }
    setSubmitting(true);
    try {
      const job = await publicApi.getApplyJob(slug);
      await publicApi.apply(slug, {
        job_id: job.id,
        email: "ava@email.com",
        full_name: "Ava Chen",
        phone: "+1 (555) 123-4567",
      });
      setStep(4);
      toast.success("Application submitted!");
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell role="Candidate" nav={candidateNav} userName="Ava Chen">
      <PageHeader title="Apply: Senior Frontend Engineer" description="Acme Corp · Remote · Full-time" />

      <Card className="glass mb-6 p-5">
        <div className="flex items-center justify-between">
          {steps.map((s, i) => (
            <div key={s} className="flex flex-1 items-center">
              <div className={`grid h-8 w-8 place-items-center rounded-full text-xs font-semibold ${
                i <= step ? "gradient-primary text-primary-foreground shadow-glow" : "bg-muted text-muted-foreground"
              }`}>
                {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
              </div>
              {i < steps.length - 1 && <div className={`mx-2 h-0.5 flex-1 ${i < step ? "bg-primary" : "bg-muted"}`} />}
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between text-[11px] text-muted-foreground">
          {steps.map((s) => <span key={s} className="flex-1 text-center">{s}</span>)}
        </div>
      </Card>

      <Card className="glass p-6">
        {step === 0 && (
          <div className="py-8 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl gradient-primary text-primary-foreground shadow-glow">
              <Upload className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-semibold">Upload your resume</h2>
            <p className="mt-1 text-sm text-muted-foreground">PDF, DOCX up to 5MB. We'll auto-fill your application.</p>
            <div className="mx-auto mt-6 max-w-md rounded-xl border-2 border-dashed p-10">
              <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium">Drop your resume here</p>
              <p className="text-xs text-muted-foreground">or click to browse</p>
            </div>
            <Button onClick={next} className="mt-6 gradient-primary text-primary-foreground shadow-elegant">
              Use sample resume
            </Button>
          </div>
        )}

        {step === 1 && (
          <div className="py-12 text-center">
            <Sparkles className="mx-auto h-10 w-10 animate-pulse text-primary" />
            <h2 className="mt-4 text-xl font-semibold">AI is parsing your resume</h2>
            <p className="mt-1 text-sm text-muted-foreground">Extracting skills, experience, and education…</p>
            <div className="mx-auto mt-6 max-w-md">
              <Progress value={66} className="h-2" />
            </div>
          </div>
        )}

        {(step === 2 || step === 3) && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Review your information</h2>
            <Section title="Personal details">
              <Field label="Full name" v="Ava Chen" />
              <Field label="Email" v="ava.chen@email.com" />
              <Field label="Phone" v="+1 (555) 123-4567" />
              <Field label="Location" v="San Francisco, CA" />
            </Section>
            <Section title="Links">
              <Field label="LinkedIn" v="linkedin.com/in/avachen" />
              <Field label="GitHub" v="github.com/avachen" />
              <Field label="Portfolio" v="avachen.dev" />
            </Section>
            <Section title="Experience">
              <div className="col-span-2 space-y-2 rounded-lg border p-3 text-sm">
                <p className="font-medium">Senior Frontend Engineer · Stripe</p>
                <p className="text-xs text-muted-foreground">Jan 2021 — Present · 4 years</p>
              </div>
              <div className="col-span-2 space-y-2 rounded-lg border p-3 text-sm">
                <p className="font-medium">Frontend Engineer · Airbnb</p>
                <p className="text-xs text-muted-foreground">Jun 2018 — Dec 2020 · 2.5 years</p>
              </div>
            </Section>
            <Section title="Why this role?">
              <div className="col-span-2 space-y-2">
                <Label>Cover note (optional)</Label>
                <Textarea rows={4} placeholder="Tell the team what excites you about this role…" />
              </div>
            </Section>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(Math.max(0, step - 1))}>Back</Button>
              <Button onClick={() => (step === 2 ? setStep(3) : next())} className="gradient-primary text-primary-foreground shadow-elegant" disabled={submitting}>
                {step === 2 ? "Continue" : submitting ? "Submitting…" : "Submit application"}
              </Button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="py-12 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/15 text-success">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-2xl font-semibold">Application submitted</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              You'll receive an AI interview invitation within 24 hours.
            </p>
          </div>
        )}
      </Card>
    </AppShell>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{title}</p>
      <div className="grid grid-cols-2 gap-3">{children}</div>
    </div>
  );
}

function Field({ label, v }: { label: string; v: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <Input defaultValue={v} />
    </div>
  );
}
