import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { funnelData, interviewPerf, sourceData } from "@/lib/mock-data";
import { recruiterNav } from "@/lib/nav";

export const Route = createFileRoute("/recruiter/analytics")({
  head: () => ({ meta: [{ title: "Analytics · TalentFlow AI" }] }),
  component: AnalyticsPage,
});

const colors = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)"];

function AnalyticsPage() {
  const skills = [
    { name: "React", v: 84 }, { name: "TypeScript", v: 72 }, { name: "Node.js", v: 56 },
    { name: "Python", v: 48 }, { name: "AWS", v: 41 }, { name: "Figma", v: 32 },
  ];

  return (
    <AppShell role="Recruiter" nav={recruiterNav}>
      <PageHeader title="Recruitment analytics" description="Deep insights into your hiring performance." />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="glass p-5">
          <p className="text-sm font-medium">Hiring funnel</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <BarChart data={funnelData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="stage" stroke="var(--color-muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Bar dataKey="value" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="glass p-5">
          <p className="text-sm font-medium">Candidate sources</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={sourceData} dataKey="value" nameKey="name" outerRadius={95}>
                  {sourceData.map((_, i) => <Cell key={i} fill={colors[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="glass p-5">
          <p className="text-sm font-medium">Skill distribution</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <BarChart data={skills} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis type="number" stroke="var(--color-muted-foreground)" fontSize={11} />
                <YAxis dataKey="name" type="category" stroke="var(--color-muted-foreground)" fontSize={11} width={90} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Bar dataKey="v" fill="var(--color-chart-3)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="glass p-5">
          <p className="text-sm font-medium">Interview performance</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <BarChart data={interviewPerf}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="week" stroke="var(--color-muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Bar dataKey="ai" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="human" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {[
          { l: "Time-to-hire", v: "11.4 days", d: "↓ 22% vs Q4" },
          { l: "Cost per hire", v: "$1,820", d: "↓ 9%" },
          { l: "Offer acceptance", v: "87%", d: "↑ 4%" },
        ].map((s) => (
          <Card key={s.l} className="glass p-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.l}</p>
            <p className="mt-2 text-3xl font-semibold">{s.v}</p>
            <p className="mt-1 text-xs text-success">{s.d}</p>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
