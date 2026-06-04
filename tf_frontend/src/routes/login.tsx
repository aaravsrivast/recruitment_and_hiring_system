import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Card } from "@/components/ui/card";

export function AuthLayout({ children, title, subtitle }: { children: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="absolute inset-0 gradient-hero" />
      <div className="relative flex min-h-screen flex-col">
        <header className="flex items-center justify-between p-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg gradient-primary text-primary-foreground shadow-glow">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-semibold">TalentFlow AI</span>
          </Link>
          <ThemeToggle />
        </header>
        <div className="flex flex-1 items-center justify-center px-4 pb-12">
          <Card className="glass w-full max-w-md p-8 shadow-elegant">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — TalentFlow AI" }] }),
  component: LoginPage,
});

function LoginPage() {
  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to continue to TalentFlow AI">
      <LoginForm />
    </AuthLayout>
  );
}

import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { authApi } from "@/lib/api";
import { ApiClientError } from "@/lib/api/client";
import { homeForRole, setMfaPending, setTokens, setUser } from "@/lib/auth";

function LoginForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    try {
      const tokens = await authApi.login(email, password);
      setTokens(tokens.access_token, tokens.refresh_token);
      const user = await authApi.me();
      setUser(user);
      navigate({ to: homeForRole(user.role) });
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.message.toLowerCase().includes("mfa")) {
          setMfaPending(email, password);
          navigate({ to: "/mfa" });
          return;
        }
        setError(err.message);
        toast.error(err.message);
      } else {
        setError("Could not sign in. Is the API running?");
        toast.error("Could not sign in");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="space-y-2">
        <Label htmlFor="email">Work email</Label>
        <Input id="email" name="email" type="email" placeholder="alex@acme.com" defaultValue="alex@acme.com" required />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link to="/forgot-password" className="text-xs text-primary hover:underline">Forgot?</Link>
        </div>
        <Input id="password" name="password" type="password" defaultValue="DemoPassword123!" required />
      </div>
      <Button type="submit" className="w-full gradient-primary text-primary-foreground shadow-elegant" disabled={loading}>
        {loading ? "Signing in…" : "Sign in"}
      </Button>
      <Separator />
      <div className="grid grid-cols-3 gap-2 text-xs">
        <Link to="/super-admin"><Button type="button" variant="outline" className="w-full">Super Admin</Button></Link>
        <Link to="/recruiter"><Button type="button" variant="outline" className="w-full">Recruiter</Button></Link>
        <Link to="/candidate"><Button type="button" variant="outline" className="w-full">Candidate</Button></Link>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        New here? <Link to="/signup" className="text-primary hover:underline">Create an account</Link>
      </p>
    </form>
  );
}
