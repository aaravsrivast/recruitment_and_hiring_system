import type { CandidateListItem, DashboardResponse, JobResponse, TenantResponse } from "@/lib/api/types";
import type { ApplicationStatus, EmploymentType, JobStatus } from "@/lib/api/types";

/** UI job row shape used across recruiter/candidate pages. */
export type UiJob = {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  applicants: number;
  stage: string;
  posted: string;
  publicSlug?: string | null;
  applicationSlug?: string | null;
  publicUrl?: string | null;
};

export type UiCandidate = {
  id: string;
  name: string;
  role: string;
  score: number;
  stage: string;
  skill: number;
  exp: number;
  edu: number;
  location: string;
  initials: string;
};

const STATUS_STAGE: Record<ApplicationStatus, string> = {
  submitted: "Applied",
  under_review: "Screened",
  shortlisted: "Shortlisted",
  interview_scheduled: "AI Interview",
  rejected: "Rejected",
  hired: "Hired",
};

const JOB_STATUS_LABEL: Record<JobStatus, string> = {
  draft: "Draft",
  published: "Open",
  closed: "Closed",
  archived: "Archived",
};

export function formatEmploymentType(t: EmploymentType): string {
  return t
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("-");
}

function relativePosted(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days < 1) return "Today";
  if (days === 1) return "1d ago";
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? "1w ago" : `${weeks}w ago`;
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function jobToUi(j: JobResponse): UiJob {
  return {
    id: j.id,
    title: j.title,
    department: j.department,
    location: j.location,
    type: formatEmploymentType(j.employment_type),
    applicants: j.applicant_count,
    stage: JOB_STATUS_LABEL[j.status] ?? j.status,
    posted: relativePosted(j.created_at),
    publicSlug: j.public_slug,
    applicationSlug: j.application_slug,
    publicUrl: j.public_job_url,
  };
}

export function candidateToUi(c: CandidateListItem): UiCandidate {
  const score = Math.round(c.match_score ?? 0);
  return {
    id: c.id,
    name: c.full_name,
    role: c.job_title,
    score,
    stage: STATUS_STAGE[c.status] ?? c.status,
    skill: score,
    exp: Math.max(0, score - 4),
    edu: Math.max(0, score - 8),
    location: c.location ?? "—",
    initials: initials(c.full_name),
  };
}

export function funnelFromDashboard(d: DashboardResponse) {
  const f = d.funnel;
  return [
    { stage: "Applied", value: f.applications_received },
    { stage: "Screened", value: Math.round(f.applications_received * 0.55) },
    { stage: "Shortlisted", value: Math.round(f.applications_received * 0.25) },
    { stage: "AI Interview", value: f.interviews_scheduled },
    { stage: "Human Interview", value: Math.round(f.interviews_completed * 0.5) },
    { stage: "Final Review", value: Math.round(f.interviews_completed * 0.2) },
    { stage: "Hired", value: f.offers_made },
  ];
}

export function sourcesFromDashboard(d: DashboardResponse) {
  return d.sources.map((s) => ({
    name: s.source.charAt(0).toUpperCase() + s.source.slice(1),
    value: s.count,
  }));
}

export function tenantToUi(t: TenantResponse) {
  const planLabels: Record<string, string> = {
    free: "Starter",
    starter: "Starter",
    professional: "Growth",
    enterprise: "Enterprise",
  };
  return {
    id: t.id,
    name: t.name,
    slug: t.slug,
    plan: planLabels[t.subscription_plan] ?? t.subscription_plan,
    users: t.usage.users ?? t.active_recruiters,
    jobs: t.usage.jobs ?? 0,
    status: t.is_active ? "Active" : "Suspended",
    mrr: t.subscription_plan === "enterprise" ? 4900 : t.subscription_plan === "professional" ? 1900 : 0,
  };
}
