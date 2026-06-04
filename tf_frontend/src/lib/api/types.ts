export type UserRole = "super_admin" | "recruiter_admin" | "candidate";

export type TokenResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
};

export type UserResponse = {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  tenant_id: string | null;
  mfa_enabled: boolean;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
};

export type JobStatus = "draft" | "published" | "closed" | "archived";
export type EmploymentType = "full_time" | "part_time" | "contract" | "internship" | "remote";

export type JobResponse = {
  id: string;
  tenant_id: string;
  title: string;
  department: string;
  description: string;
  responsibilities: string[];
  required_skills: string[];
  preferred_skills: string[];
  experience: string;
  salary_range: string;
  location: string;
  employment_type: EmploymentType;
  status: JobStatus;
  application_deadline: string | null;
  evaluation_criteria: Record<string, unknown>;
  public_job_url: string | null;
  application_url: string | null;
  public_slug: string | null;
  application_slug: string | null;
  applicant_count: number;
  created_at: string;
  updated_at: string;
};

export type PublicJobResponse = {
  id: string;
  title: string;
  department: string;
  description: string;
  location: string;
  employment_type: EmploymentType;
  salary_range: string;
  required_skills: string[];
  responsibilities: string[];
  application_deadline: string | null;
  application_url: string;
  public_slug: string | null;
  application_slug: string | null;
};

export type ApplicationStatus =
  | "submitted"
  | "under_review"
  | "shortlisted"
  | "rejected"
  | "interview_scheduled"
  | "hired";

export type CandidateListItem = {
  id: string;
  job_id: string;
  job_title: string;
  full_name: string;
  email: string | null;
  location: string | null;
  status: ApplicationStatus;
  match_score: number | null;
  rank: number | null;
  created_at: string;
};

export type TenantResponse = {
  id: string;
  name: string;
  slug: string;
  subscription_plan: string;
  recruiter_limit: number;
  active_recruiters: number;
  usage: Record<string, number>;
  is_active: boolean;
};

export type DashboardResponse = {
  funnel: {
    jobs_posted: number;
    applications_received: number;
    resumes_parsed: number;
    interviews_scheduled: number;
    interviews_completed: number;
    offers_made: number;
  };
  sources: { source: string; count: number; conversion_rate: number }[];
  interview_conversion_rate: number;
  time_to_hire: { average_days: number; median_days: number; by_department: Record<string, number> };
  candidate_quality_avg: number;
};

export type ApiError = {
  message: string;
  details?: unknown;
};
