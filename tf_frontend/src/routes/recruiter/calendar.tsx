import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Video } from "lucide-react";
import { useState } from "react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { recruiterNav } from "@/lib/nav";

export const Route = createFileRoute("/recruiter/calendar")({
  head: () => ({ meta: [{ title: "Calendar · TalentFlow AI" }] }),
  component: CalendarPage,
});

const events = [
  { day: 3, time: "09:30", title: "AI Interview · Ava Chen", type: "ai", who: "AC" },
  { day: 3, time: "14:00", title: "Panel · Marcus Wright", type: "panel", who: "MW" },
  { day: 5, time: "11:00", title: "Phone Screen · Lin Park", type: "screen", who: "LP" },
  { day: 8, time: "10:00", title: "Final · Priya Sharma", type: "final", who: "PS" },
  { day: 12, time: "15:30", title: "Tech · Diego Alvarez", type: "panel", who: "DA" },
  { day: 15, time: "09:00", title: "Offer Call · Sara Mitchell", type: "final", who: "SM" },
  { day: 18, time: "13:00", title: "AI Interview · James O'Connor", type: "ai", who: "JO" },
  { day: 22, time: "16:00", title: "Culture Fit · Yuki Tanaka", type: "screen", who: "YT" },
];

const typeStyles: Record<string, string> = {
  ai: "bg-primary/15 text-primary border-primary/30",
  panel: "bg-accent text-accent-foreground border-border",
  screen: "bg-muted text-foreground border-border",
  final: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
};

function CalendarPage() {
  const [month, setMonth] = useState(new Date(2026, 5, 1));
  const monthLabel = month.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const upcoming = [...events].sort((a, b) => a.day - b.day).slice(0, 5);

  return (
    <AppShell role="Recruiter" nav={recruiterNav}>
      <PageHeader
        title="Calendar"
        description="Schedule and track interviews across your hiring team."
        actions={
          <Button className="gradient-primary text-primary-foreground">
            <Plus className="mr-1 h-4 w-4" /> New event
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="glass p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">{monthLabel}</h2>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setMonth(new Date(2026, 5, 1))}>Today</Button>
              <Button variant="outline" size="icon" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border bg-border text-xs">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="bg-muted/50 px-2 py-2 text-center font-medium text-muted-foreground">{d}</div>
            ))}
            {cells.map((day, i) => {
              const dayEvents = day ? events.filter((e) => e.day === day) : [];
              return (
                <div key={i} className="min-h-24 bg-card p-1.5">
                  {day && (
                    <>
                      <div className="mb-1 text-[11px] font-medium text-muted-foreground">{day}</div>
                      <div className="space-y-1">
                        {dayEvents.map((e, j) => (
                          <div key={j} className={`truncate rounded border px-1.5 py-0.5 text-[10px] ${typeStyles[e.type]}`}>
                            {e.time} · {e.title.split(" · ")[1]}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="glass p-5">
            <p className="mb-3 text-sm font-semibold">Upcoming</p>
            <div className="space-y-3">
              {upcoming.map((e, i) => (
                <div key={i} className="flex items-center gap-3 rounded-lg border p-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="gradient-primary text-xs text-primary-foreground">{e.who}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{e.title}</p>
                    <p className="text-xs text-muted-foreground">Jun {e.day} · {e.time}</p>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8"><Video className="h-4 w-4" /></Button>
                </div>
              ))}
            </div>
          </Card>

          <Card className="glass p-5">
            <p className="mb-3 text-sm font-semibold">Legend</p>
            <div className="space-y-2 text-xs">
              {[
                { k: "ai", l: "AI Interview" },
                { k: "screen", l: "Phone Screen" },
                { k: "panel", l: "Panel / Tech" },
                { k: "final", l: "Final / Offer" },
              ].map((t) => (
                <div key={t.k} className="flex items-center gap-2">
                  <Badge variant="outline" className={typeStyles[t.k]}>{t.l}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
