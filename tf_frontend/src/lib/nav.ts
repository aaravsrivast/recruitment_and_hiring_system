import { Building2, LayoutDashboard, Settings, ShieldAlert, Users2 } from "lucide-react";
import type { NavItem } from "@/components/app-shell";

export const superAdminNav: NavItem[] = [
  { to: "/super-admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/super-admin/tenants", label: "Tenants", icon: Building2 },
  { to: "/super-admin/users", label: "Users", icon: Users2 },
  { to: "/super-admin/audit", label: "Audit Logs", icon: ShieldAlert },
  { to: "/super-admin/settings", label: "Settings", icon: Settings },
];

import { Briefcase, CalendarDays, KanbanSquare, LineChart, Sparkles, UsersRound } from "lucide-react";

export const recruiterNav: NavItem[] = [
  { to: "/recruiter", label: "Dashboard", icon: LayoutDashboard },
  { to: "/recruiter/jobs", label: "Jobs", icon: Briefcase },
  { to: "/recruiter/candidates", label: "Candidates", icon: UsersRound },
  { to: "/recruiter/pipeline", label: "Pipeline", icon: KanbanSquare },
  { to: "/recruiter/interviews", label: "AI Interviews", icon: Sparkles },
  { to: "/recruiter/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/recruiter/analytics", label: "Analytics", icon: LineChart },
];

import { FileText, Gift, Video } from "lucide-react";

export const candidateNav: NavItem[] = [
  { to: "/candidate", label: "Dashboard", icon: LayoutDashboard },
  { to: "/candidate/jobs", label: "Browse Jobs", icon: Briefcase },
  { to: "/candidate/apply", label: "Apply", icon: FileText },
  { to: "/candidate/interview", label: "AI Interview", icon: Video },
  { to: "/candidate/offer", label: "Offer", icon: Gift },
];
