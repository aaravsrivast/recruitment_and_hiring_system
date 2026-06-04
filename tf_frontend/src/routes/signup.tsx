import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AuthLayout } from "./login";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { authApi } from "@/lib/api";
import { ApiClientError } from "@/lib/api/client";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — TalentFlow AI" }] }),
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<"recruiter_admin" | "candidate">("candidate");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const first = String(form.get("first") ?? "");
    const last = String(form.get("last") ?? "");
    try {
      await authApi.register({
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
        full_name: `${first} ${last}`.trim(),
        role,
      });
      toast.success("Account created — sign in to continue");
      navigate({ to: "/login" });
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your workspace" subtitle="Start your 14-day free trial. No card required.">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>First name</Label>
            <Input name="first" defaultValue="Alex" required />
          </div>
          <div className="space-y-2">
            <Label>Last name</Label>
            <Input name="last" defaultValue="Morgan" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Work email</Label>
          <Input name="email" type="email" defaultValue="new.user@email.com" required />
        </div>
        <div className="space-y-2">
          <Label>Password</Label>
          <Input name="password" type="password" defaultValue="DemoPassword123!" minLength={8} required />
        </div>
        <div className="space-y-2">
          <Label>I'm signing up as</Label>
          <RadioGroup
            value={role === "recruiter_admin" ? "recruiter" : "candidate"}
            onValueChange={(v) => setRole(v === "recruiter" ? "recruiter_admin" : "candidate")}
            className="grid grid-cols-2 gap-2"
          >
            {[
              { v: "recruiter", l: "Recruiter / Admin" },
              { v: "candidate", l: "Candidate" },
            ].map((o) => (
              <label key={o.v} className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm has-[input:checked]:border-primary has-[input:checked]:bg-accent">
                <RadioGroupItem value={o.v} /> {o.l}
              </label>
            ))}
          </RadioGroup>
        </div>
        <Button type="submit" className="w-full gradient-primary text-primary-foreground shadow-elegant" disabled={loading}>
          {loading ? "Creating…" : "Create account"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
