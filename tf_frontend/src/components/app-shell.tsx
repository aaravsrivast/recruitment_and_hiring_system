import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Bell, CheckCircle2, Clock, LogOut, Search, Sparkles, UserPlus } from "lucide-react";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { clearAuth, getUser } from "@/lib/auth";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

interface AppShellProps {
  role: "Super Admin" | "Recruiter" | "Candidate";
  nav: NavItem[];
  children: ReactNode;
  userName?: string;
}

export function AppShell({ role, nav, children, userName }: AppShellProps) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const session = getUser();
  const displayName = userName ?? session?.full_name ?? "User";
  const emailHint = session?.email?.split("@")[1] ?? "talentflow.ai";

  const logout = () => {
    clearAuth();
    navigate({ to: "/login" });
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r bg-sidebar text-sidebar-foreground md:flex md:flex-col">
        <div className="flex h-16 items-center gap-2 border-b px-5">
          <div className="grid h-8 w-8 place-items-center rounded-lg gradient-primary text-primary-foreground shadow-glow">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight">TalentFlow AI</p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{role}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {nav.map((item) => {
            const active = path === item.to || (item.to !== "/" && path.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-3">
          <div className="flex items-center gap-3 rounded-lg p-2">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="gradient-primary text-xs text-primary-foreground">
                {displayName.split(" ").map((s) => s[0]).join("")}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{displayName}</p>
              <p className="truncate text-xs text-muted-foreground">{emailHint}</p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={logout} type="button">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/70 px-4 backdrop-blur md:px-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search candidates, jobs, tenants…" className="pl-9" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Badge variant="outline" className="hidden gap-1 sm:inline-flex">
              <Sparkles className="h-3 w-3 text-primary" /> AI Online
            </Badge>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive" />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b p-3">
                  <p className="text-sm font-semibold">Notifications</p>
                  <Badge variant="outline" className="text-[10px]">3 new</Badge>
                </div>
                <div className="max-h-80 divide-y overflow-auto">
                  {[
                    { icon: UserPlus, t: "Ava Chen applied to Senior Frontend Engineer", time: "2m" },
                    { icon: Sparkles, t: "AI Interview completed · Marcus Wright · 91", time: "18m" },
                    { icon: Clock, t: "Reminder: Panel with Priya Sharma at 2:00 PM", time: "1h" },
                    { icon: CheckCircle2, t: "Offer signed by Sara Mitchell", time: "3h" },
                    { icon: UserPlus, t: "5 new candidates in Product Designer pipeline", time: "1d" },
                  ].map((n, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 text-sm hover:bg-accent/40">
                      <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                        <n.icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2">{n.t}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{n.time} ago</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t p-2">
                  <Button variant="ghost" size="sm" className="w-full">View all</Button>
                </div>
              </PopoverContent>
            </Popover>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
