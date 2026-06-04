import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthLayout } from "./login";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Reset password — TalentFlow AI" }] }),
  component: () => (
    <AuthLayout title="Reset your password" subtitle="We'll email you a secure reset link.">
      <form className="space-y-4">
        <div className="space-y-2">
          <Label>Work email</Label>
          <Input type="email" defaultValue="alex@acme.com" required />
        </div>
        <Button type="submit" className="w-full gradient-primary text-primary-foreground shadow-elegant">
          Send reset link
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Remembered it? <Link to="/login" className="text-primary hover:underline">Back to sign in</Link>
        </p>
      </form>
    </AuthLayout>
  ),
});
