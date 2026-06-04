import { analyticsApi, applicationsApi, jobsApi, tenantsApi } from "@/lib/api";
import { candidateToUi, funnelFromDashboard, jobToUi, sourcesFromDashboard, tenantToUi, type UiJob } from "@/lib/adapters";
import { candidates as mockCandidates, funnelData, jobs as mockJobs, sourceData, tenants as mockTenants } from "@/lib/mock-data";
import { ApiClientError } from "@/lib/api/client";

export const queryKeys = {
  jobs: ["jobs"] as const,
  candidates: ["candidates"] as const,
  analytics: ["analytics"] as const,
  tenants: ["tenants"] as const,
};

export async function fetchJobsList(): Promise<UiJob[]> {
  try {
    const res = await jobsApi.list({ page: 1, page_size: 50 });
    return res.items.map(jobToUi);
  } catch (e) {
    if (e instanceof ApiClientError && e.status === 401) throw e;
    return mockJobs as UiJob[];
  }
}

export async function fetchCandidatesList() {
  try {
    const res = await applicationsApi.list({ page: 1 });
    const items = res.items.map(candidateToUi);
    return items.length ? items : mockCandidates;
  } catch (e) {
    if (e instanceof ApiClientError && e.status === 401) throw e;
    return mockCandidates;
  }
}

export async function fetchAnalyticsDashboard() {
  try {
    const d = await analyticsApi.dashboard();
    return {
      funnel: funnelFromDashboard(d),
      sources: sourcesFromDashboard(d),
      stats: {
        openPositions: d.funnel.jobs_posted,
        activeCandidates: d.funnel.applications_received,
        aiInterviews: d.funnel.interviews_scheduled,
        conversion: `${Math.round(d.interview_conversion_rate)}%`,
        qualityAvg: d.candidate_quality_avg,
      },
    };
  } catch {
    return {
      funnel: funnelData,
      sources: sourceData,
      stats: {
        openPositions: 28,
        activeCandidates: 412,
        aiInterviews: 184,
        conversion: "18%",
        qualityAvg: 0,
      },
    };
  }
}

export async function fetchTenantsList() {
  try {
    const res = await tenantsApi.list();
    const items = res.items.map(tenantToUi);
    return items.length ? items : mockTenants;
  } catch (e) {
    if (e instanceof ApiClientError && e.status === 401) throw e;
    return mockTenants;
  }
}
