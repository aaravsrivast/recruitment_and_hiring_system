import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "./login";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { authApi } from "@/lib/api";
import { ApiClientError } from "@/lib/api/client";
import {
  clearMfaPending,
  getMfaPending,
  homeForRole,
  setTokens,
  setUser,
} from "@/lib/auth";

export const Route = createFileRoute("/mfa")({
  head: () => ({ meta: [{ title: "Verify — TalentFlow AI" }] }),
  component: MfaPage,
});

function MfaPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const pending = getMfaPending();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pending) {
      toast.error("Session expired — sign in again");
      navigate({ to: "/login" });
      return;
    }
    setLoading(true);
    try {
      const tokens = await authApi.login(
        pending.email,
        pending.password,
        code,
        pending.tenantSlug,
      );
      setTokens(tokens.access_token, tokens.refresh_token);
      const user = await authApi.me();
      setUser(user);
      clearMfaPending();
      navigate({ to: homeForRole(user.role) });
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Invalid code");
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout title="Two-factor verification" subtitle="Enter the 6-digit code from your authenticator app.">
      <form onSubmit={submit} className="space-y-6">
        <div className="flex justify-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl gradient-primary text-primary-foreground shadow-glow">
            <ShieldCheck className="h-6 w-6" />
          </div>
        </div>
        <div className="flex justify-center">
          <InputOTP maxLength={6} value={code} onChange={setCode}>
            <InputOTPGroup>
              {Array.from({ length: 6 }).map((_, i) => (
                <InputOTPSlot key={i} index={i} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button type="submit" className="w-full gradient-primary text-primary-foreground shadow-elegant" disabled={loading || code.length < 6}>
          {loading ? "Verifying…" : "Verify & continue"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Didn't get a code? <Link to="/login" className="text-primary hover:underline">Resend</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
