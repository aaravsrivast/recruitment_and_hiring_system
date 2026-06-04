import { createFileRoute } from "@tanstack/react-router";
import { MoreHorizontal, Plus, Search, Shield } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { superAdminNav } from "@/lib/nav";

const users = [
  { name: "Alex Morgan", email: "alex@acme.com", role: "Super Admin", tenant: "—", status: "Active", last: "2m ago" },
  { name: "Jamie Lee", email: "jamie@acme.com", role: "Recruiter", tenant: "Acme Corp", status: "Active", last: "12m ago" },
  { name: "Priya Shah", email: "priya@northwind.io", role: "Admin", tenant: "Northwind Labs", status: "Active", last: "1h ago" },
  { name: "Tom Becker", email: "tom@globex.co", role: "Recruiter", tenant: "Globex Inc", status: "Invited", last: "—" },
  { name: "Sofia Reyes", email: "sofia@initech.com", role: "Admin", tenant: "Initech", status: "Active", last: "3h ago" },
  { name: "Kenji Ito", email: "kenji@stark.dev", role: "Recruiter", tenant: "Stark Industries", status: "Suspended", last: "2d ago" },
];

export const Route = createFileRoute("/super-admin/users")({
  head: () => ({ meta: [{ title: "Users · TalentFlow AI" }] }),
  component: () => (
    <AppShell role="Super Admin" nav={superAdminNav}>
      <PageHeader
        title="Users"
        description="Manage all users across every tenant."
        actions={<Button className="gradient-primary text-primary-foreground"><Plus className="mr-1 h-4 w-4" /> Invite user</Button>}
      />

      <Card className="glass p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search by name, email, tenant…" className="pl-9" />
          </div>
          <Button variant="outline" size="sm">All roles</Button>
          <Button variant="outline" size="sm">All tenants</Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Tenant</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last active</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.email}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="gradient-primary text-xs text-primary-foreground">
                          {u.name.split(" ").map((s) => s[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="gap-1">
                      {u.role === "Super Admin" && <Shield className="h-3 w-3 text-primary" />}
                      {u.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{u.tenant}</TableCell>
                  <TableCell>
                    <Badge
                      variant={u.status === "Active" ? "default" : "secondary"}
                      className={u.status === "Active" ? "gradient-primary text-primary-foreground" : ""}
                    >
                      {u.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{u.last}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </AppShell>
  ),
});
