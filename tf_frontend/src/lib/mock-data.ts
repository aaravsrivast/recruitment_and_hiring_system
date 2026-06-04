export const tenants = [
  { id: "t1", name: "Acme Corp", slug: "acme", plan: "Enterprise", users: 142, jobs: 38, status: "Active", mrr: 4900 },
  { id: "t2", name: "Northwind Labs", slug: "northwind", plan: "Growth", users: 56, jobs: 14, status: "Active", mrr: 1900 },
  { id: "t3", name: "Globex Inc", slug: "globex", plan: "Starter", users: 12, jobs: 4, status: "Trial", mrr: 0 },
  { id: "t4", name: "Initech", slug: "initech", plan: "Enterprise", users: 220, jobs: 61, status: "Active", mrr: 7200 },
  { id: "t5", name: "Umbrella Co", slug: "umbrella", plan: "Growth", users: 34, jobs: 9, status: "Suspended", mrr: 0 },
  { id: "t6", name: "Stark Industries", slug: "stark", plan: "Enterprise", users: 410, jobs: 92, status: "Active", mrr: 12400 },
];

export const jobs = [
  { id: "j1", title: "Senior Frontend Engineer", department: "Engineering", location: "Remote", type: "Full-time", applicants: 86, stage: "Open", posted: "2d ago", publicSlug: "senior-frontend-engineer", publicUrl: "/jobs/senior-frontend-engineer" },
  { id: "j2", title: "Product Designer", department: "Design", location: "New York", type: "Full-time", applicants: 42, stage: "Open", posted: "4d ago" },
  { id: "j3", title: "DevOps Engineer", department: "Engineering", location: "Berlin", type: "Full-time", applicants: 31, stage: "Open", posted: "1w ago" },
  { id: "j4", title: "Data Scientist", department: "Data", location: "Remote", type: "Contract", applicants: 58, stage: "Open", posted: "1w ago" },
  { id: "j5", title: "Engineering Manager", department: "Engineering", location: "London", type: "Full-time", applicants: 19, stage: "Closed", posted: "3w ago" },
  { id: "j6", title: "Growth Marketer", department: "Marketing", location: "Remote", type: "Full-time", applicants: 24, stage: "Open", posted: "2w ago" },
];

export const candidates = [
  { id: "c1", name: "Ava Chen", role: "Senior Frontend Engineer", score: 94, stage: "AI Interview", skill: 96, exp: 92, edu: 88, location: "SF", initials: "AC" },
  { id: "c2", name: "Marcus Wright", role: "Senior Frontend Engineer", score: 91, stage: "Shortlisted", skill: 92, exp: 90, edu: 84, location: "NYC", initials: "MW" },
  { id: "c3", name: "Priya Sharma", role: "Product Designer", score: 89, stage: "Human Interview", skill: 88, exp: 90, edu: 92, location: "Remote", initials: "PS" },
  { id: "c4", name: "Diego Alvarez", role: "DevOps Engineer", score: 87, stage: "Screened", skill: 90, exp: 86, edu: 80, location: "Berlin", initials: "DA" },
  { id: "c5", name: "Lin Park", role: "Data Scientist", score: 85, stage: "Applied", skill: 84, exp: 82, edu: 94, location: "Seoul", initials: "LP" },
  { id: "c6", name: "Sara Mitchell", role: "Senior Frontend Engineer", score: 82, stage: "Final Review", skill: 80, exp: 88, edu: 78, location: "London", initials: "SM" },
  { id: "c7", name: "James O'Connor", role: "Growth Marketer", score: 78, stage: "Applied", skill: 76, exp: 82, edu: 75, location: "Dublin", initials: "JO" },
  { id: "c8", name: "Yuki Tanaka", role: "Product Designer", score: 76, stage: "Rejected", skill: 74, exp: 70, edu: 86, location: "Tokyo", initials: "YT" },
];

export const funnelData = [
  { stage: "Applied", value: 1240 },
  { stage: "Screened", value: 680 },
  { stage: "Shortlisted", value: 312 },
  { stage: "AI Interview", value: 184 },
  { stage: "Human Interview", value: 96 },
  { stage: "Final Review", value: 38 },
  { stage: "Hired", value: 22 },
];

export const sourceData = [
  { name: "LinkedIn", value: 38 },
  { name: "Referrals", value: 24 },
  { name: "Job Boards", value: 18 },
  { name: "Direct", value: 12 },
  { name: "Career Page", value: 8 },
];

export const revenueTrend = [
  { m: "Jan", v: 38 },
  { m: "Feb", v: 42 },
  { m: "Mar", v: 49 },
  { m: "Apr", v: 55 },
  { m: "May", v: 61 },
  { m: "Jun", v: 72 },
  { m: "Jul", v: 84 },
  { m: "Aug", v: 91 },
];

export const interviewPerf = [
  { week: "W1", ai: 72, human: 68 },
  { week: "W2", ai: 75, human: 70 },
  { week: "W3", ai: 78, human: 72 },
  { week: "W4", ai: 82, human: 74 },
  { week: "W5", ai: 85, human: 78 },
  { week: "W6", ai: 88, human: 80 },
];

export const stages = [
  "Applied", "Screened", "Shortlisted", "AI Interview", "Human Interview", "Final Review", "Hired", "Rejected",
] as const;

export const candidateJobs = [
  { id: "j1", title: "Senior Frontend Engineer", company: "Acme Corp", status: "AI Interview", progress: 60, applied: "Mar 12" },
  { id: "j2", title: "Product Designer", company: "Northwind Labs", status: "Shortlisted", progress: 40, applied: "Mar 9" },
  { id: "j6", title: "Growth Marketer", company: "Globex Inc", status: "Applied", progress: 15, applied: "Mar 5" },
];
