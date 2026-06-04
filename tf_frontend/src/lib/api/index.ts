import { apiRequest } from "@/lib/api/client";
import type {
  CandidateListItem,
  DashboardResponse,
  JobResponse,
  Paginated,
  PublicJobResponse,
  TenantResponse,
  TokenResponse,
  UserResponse,
} from "@/lib/api/types";
import type { EmploymentType, JobStatus } from "@/lib/api/types";

export const authApi = {
  login: (email: string, password: string, mfaToken?: string, tenantSlug?: string) =>
    apiRequest<TokenResponse>("/auth/login", {
      method: "POST",
      body: { email, password, mfa_token: mfaToken ?? null, tenant_slug: tenantSlug ?? null },
    }),

  register: (data: {
    email: string;
    password: string;
    full_name: string;
    role: "candidate" | "recruiter_admin";
    tenant_id?: string;
  }) =>
    apiRequest<UserResponse>("/auth/register", {
      method: "POST",
      body: data,
    }),

  me: () => apiRequest<UserResponse>("/auth/me", { auth: true }),
};

export const publicApi = {
  getJob: (slugOrId: string) =>
    apiRequest<PublicJobResponse>(`/public/jobs/${encodeURIComponent(slugOrId)}`),

  getJobById: (jobId: string) =>
    apiRequest<PublicJobResponse>(`/public/jobs/id/${encodeURIComponent(jobId)}`),

  getApplyJob: (slug: string) =>
    apiRequest<PublicJobResponse>(`/public/apply/${encodeURIComponent(slug)}/job`),

  apply: (slug: string, data: { job_id: string; email: string; full_name: string; phone?: string }) =>
    apiRequest("/public/apply/" + encodeURIComponent(slug), {
      method: "POST",
      body: data,
    }),

  applyWithResume: (slug: string, file: File, fields: { email: string; full_name: string; phone?: string }) => {
    const form = new FormData();
    form.append("file", file);
    form.append("email", fields.email);
    form.append("full_name", fields.full_name);
    if (fields.phone) form.append("phone", fields.phone);
    return apiRequest("/public/apply/" + encodeURIComponent(slug) + "/resume", {
      method: "POST",
      formData: form,
    });
  },
};

export const jobsApi = {
  list: (params?: { page?: number; page_size?: number; status?: JobStatus }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.page_size) q.set("page_size", String(params.page_size));
    if (params?.status) q.set("status", params.status);
    const qs = q.toString();
    return apiRequest<Paginated<JobResponse>>("/jobs" + (qs ? `?${qs}` : ""), { auth: true });
  },

  create: (data: {
    title: string;
    department: string;
    description: string;
    location: string;
    experience?: string;
    salary_range?: string;
    employment_type: EmploymentType;
    status: JobStatus;
    required_skills?: string[];
    responsibilities?: string[];
  }) => apiRequest<JobResponse>("/jobs", { method: "POST", body: data, auth: true }),
};

export const applicationsApi = {
  list: (params?: { page?: number; job_id?: string }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.job_id) q.set("job_id", params.job_id);
    const qs = q.toString();
    return apiRequest<Paginated<CandidateListItem>>(
      "/applications" + (qs ? `?${qs}` : ""),
      { auth: true },
    );
  },

  get: (id: string) =>
    apiRequest("/applications/" + encodeURIComponent(id), { auth: true }),
};

export const analyticsApi = {
  dashboard: () => apiRequest<DashboardResponse>("/analytics/dashboard", { auth: true }),
};

export const tenantsApi = {
  list: (page = 1) =>
    apiRequest<Paginated<TenantResponse>>(`/tenants?page=${page}&page_size=50`, { auth: true }),

  get: (id: string) =>
    apiRequest<TenantResponse>(`/tenants/${encodeURIComponent(id)}`, { auth: true }),
};

export async function fetchPublicJob(slugOrId: string): Promise<PublicJobResponse> {
  try {
    return await publicApi.getJob(slugOrId);
  } catch {
    return publicApi.getJobById(slugOrId);
  }
}
