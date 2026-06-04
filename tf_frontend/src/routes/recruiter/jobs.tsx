import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Copy, MoreHorizontal, Plus, QrCode } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { jobsApi } from "@/lib/api";
import { ApiClientError } from "@/lib/api/client";
import { recruiterNav } from "@/lib/nav";
import { fetchJobsList, queryKeys } from "@/lib/queries";

export const Route = createFileRoute("/recruiter/jobs")({
  head: () => ({ meta: [{ title: "Jobs · TalentFlow AI" }] }),
  component: JobsPage,
});

function JobsPage() {
  const [open, setOpen] = useState(false);
  const [share, setShare] = useState<{ id: string; url: string } | null>(null);
  const queryClient = useQueryClient();
  const { data: jobs = [], isLoading } = useQuery({
    queryKey: queryKeys.jobs,
    queryFn: fetchJobsList,
  });

  const createJob = useMutation({
    mutationFn: (form: FormData) =>
      jobsApi.create({
        title: String(form.get("title") ?? ""),
        department: String(form.get("department") ?? ""),
        description: String(form.get("description") ?? "Role description"),
        location: String(form.get("location") ?? "Remote"),
        experience: String(form.get("experience") ?? ""),
        salary_range: String(form.get("salary") ?? ""),
        employment_type: "full_time",
        status: "published",
        required_skills: String(form.get("skills") ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        responsibilities: String(form.get("responsibilities") ?? "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.jobs });
      setOpen(false);
      toast.success("Job published");
    },
    onError: (e) =>
      toast.error(e instanceof ApiClientError ? e.message : "Failed to create job"),
  });

  const publish = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    createJob.mutate(new FormData(e.currentTarget));
  };

  return (
    <AppShell role="Recruiter" nav={recruiterNav}>
      <PageHeader
        title="Jobs"
        description="Create and manage all open positions."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gradient-primary text-primary-foreground shadow-elegant">
                <Plus className="mr-1 h-4 w-4" /> Create job
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <form onSubmit={publish}>
              <DialogHeader><DialogTitle>Create a new job</DialogTitle></DialogHeader>
              <div className="grid grid-cols-2 gap-4 py-2">
                <div className="col-span-2 space-y-2"><Label>Job title</Label><Input name="title" placeholder="Senior Frontend Engineer" required /></div>
                <div className="space-y-2"><Label>Department</Label><Input name="department" placeholder="Engineering" /></div>
                <div className="space-y-2"><Label>Location</Label><Input name="location" placeholder="Remote" /></div>
                <div className="space-y-2"><Label>Experience</Label><Input name="experience" placeholder="5+ years" /></div>
                <div className="space-y-2">
                  <Label>Employment type</Label>
                  <Select defaultValue="full-time">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full-time">Full-time</SelectItem>
                      <SelectItem value="contract">Contract</SelectItem>
                      <SelectItem value="part-time">Part-time</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-2"><Label>Salary range</Label><Input name="salary" placeholder="$120,000 — $160,000" /></div>
                <div className="col-span-2 space-y-2"><Label>Required skills</Label><Input name="skills" placeholder="React, TypeScript, GraphQL" /></div>
                <div className="col-span-2 space-y-2"><Label>Description</Label><Textarea name="description" rows={2} placeholder="About the role" /></div>
                <div className="col-span-2 space-y-2"><Label>Responsibilities</Label><Textarea name="responsibilities" rows={3} placeholder="One per line" /></div>
              </div>
              <DialogFooter>
                <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" className="gradient-primary text-primary-foreground" disabled={createJob.isPending}>
                  {createJob.isPending ? "Publishing…" : "Publish job"}
                </Button>
              </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <Card className="glass overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b p-4">
          <Input placeholder="Search jobs…" className="max-w-xs" />
          <Button variant="outline" size="sm">Department</Button>
          <Button variant="outline" size="sm">Status</Button>
          <Button variant="outline" size="sm">Location</Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Applicants</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Posted</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground">Loading jobs…</TableCell></TableRow>
            )}
            {jobs.map((j) => (
              <TableRow key={j.id}>
                <TableCell className="font-medium">{j.title}</TableCell>
                <TableCell>{j.department}</TableCell>
                <TableCell>{j.location}</TableCell>
                <TableCell>{j.type}</TableCell>
                <TableCell className="text-right">{j.applicants}</TableCell>
                <TableCell>
                  <Badge variant={j.stage === "Open" ? "default" : "secondary"} className={j.stage === "Open" ? "gradient-primary text-primary-foreground" : ""}>
                    {j.stage}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{j.posted}</TableCell>
                <TableCell className="space-x-1 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      setShare({
                        id: j.id,
                        url: j.publicUrl ?? `${window.location.origin}/jobs/${j.publicSlug ?? j.id}`,
                      })
                    }
                  >
                    <QrCode className="h-4 w-4" />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Duplicate</DropdownMenuItem>
                      <DropdownMenuItem>Archive</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">Close</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={!!share} onOpenChange={() => setShare(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Share this job</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input readOnly value={share?.url ?? ""} />
              <Button variant="outline" onClick={() => { if (share) { navigator.clipboard.writeText(share.url); toast.success("Link copied"); } }}>
                <Copy className="mr-1 h-4 w-4" /> Copy
              </Button>
            </div>
            <div className="flex justify-center">
              <div className="grid h-44 w-44 place-items-center rounded-xl border bg-gradient-to-br from-foreground/5 to-foreground/10">
                <QrCode className="h-24 w-24 text-foreground/70" />
              </div>
            </div>
            <p className="text-center text-xs text-muted-foreground">Scan the QR code to open the public application page.</p>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
