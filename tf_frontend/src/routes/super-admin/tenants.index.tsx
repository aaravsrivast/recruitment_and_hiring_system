import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { MoreHorizontal, Plus } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { superAdminNav } from "@/lib/nav";
import { fetchTenantsList, queryKeys } from "@/lib/queries";

export const Route = createFileRoute("/super-admin/tenants/")({
  head: () => ({ meta: [{ title: "Tenants · TalentFlow AI" }] }),
  component: TenantsPage,
});

function TenantsPage() {
  const { data: tenants = [], isLoading } = useQuery({
    queryKey: queryKeys.tenants,
    queryFn: fetchTenantsList,
  });

  return (
    <AppShell role="Super Admin" nav={superAdminNav} userName="Riley Stone">
      <PageHeader
        title="Tenants"
        description="Create, suspend, and manage workspaces on the platform."
        actions={
          <Button className="gradient-primary text-primary-foreground shadow-elegant">
            <Plus className="mr-1 h-4 w-4" /> New tenant
          </Button>
        }
      />

      <Card className="glass overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b p-4">
          <Input placeholder="Search tenants…" className="max-w-xs" />
          <Button variant="outline" size="sm">All plans</Button>
          <Button variant="outline" size="sm">All statuses</Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tenant</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead className="text-right">Users</TableHead>
              <TableHead className="text-right">Jobs</TableHead>
              <TableHead className="text-right">MRR</TableHead>
              <TableHead>Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">Loading tenants…</TableCell></TableRow>
            )}
            {tenants.map((t) => (
              <TableRow key={t.id} className="cursor-pointer">
                <TableCell>
                  <Link to="/super-admin/tenants/$id" params={{ id: t.id }} className="flex items-center gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-lg gradient-primary text-xs font-semibold text-primary-foreground">
                      {t.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-medium hover:text-primary">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.slug}.talentflow.ai</p>
                    </div>
                  </Link>
                </TableCell>
                <TableCell><Badge variant="outline">{t.plan}</Badge></TableCell>
                <TableCell className="text-right">{t.users}</TableCell>
                <TableCell className="text-right">{t.jobs}</TableCell>
                <TableCell className="text-right">${t.mrr.toLocaleString()}</TableCell>
                <TableCell>
                  <Badge
                    variant={t.status === "Active" ? "default" : t.status === "Trial" ? "secondary" : "destructive"}
                    className={t.status === "Active" ? "gradient-primary text-primary-foreground" : ""}
                  >
                    {t.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Manage subscription</DropdownMenuItem>
                      <DropdownMenuItem>View usage</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">Suspend</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  );
}
