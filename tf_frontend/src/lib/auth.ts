import type { UserRole } from "@/lib/api/types";

const ACCESS_KEY = "tf_access_token";
const REFRESH_KEY = "tf_refresh_token";
const USER_KEY = "tf_user";
const MFA_PENDING_KEY = "tf_mfa_pending";

export type StoredUser = {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  tenant_id: string | null;
  mfa_enabled: boolean;
};

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_KEY);
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem(ACCESS_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
}

export function setUser(user: StoredUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getUser(): StoredUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

export function clearAuth() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(MFA_PENDING_KEY);
}

export function setMfaPending(email: string, password: string, tenantSlug?: string) {
  localStorage.setItem(
    MFA_PENDING_KEY,
    JSON.stringify({ email, password, tenantSlug }),
  );
}

export function getMfaPending(): { email: string; password: string; tenantSlug?: string } | null {
  const raw = localStorage.getItem(MFA_PENDING_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearMfaPending() {
  localStorage.removeItem(MFA_PENDING_KEY);
}

export function homeForRole(role: UserRole): string {
  switch (role) {
    case "super_admin":
      return "/super-admin";
    case "recruiter_admin":
      return "/recruiter";
    case "candidate":
      return "/candidate";
    default:
      return "/";
  }
}
