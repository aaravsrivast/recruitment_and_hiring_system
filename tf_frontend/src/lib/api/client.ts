import { API_BASE_URL } from "@/lib/config";
import { getAccessToken, getRefreshToken, setTokens, clearAuth } from "@/lib/auth";
import type { ApiError, TokenResponse } from "@/lib/api/types";

export class ApiClientError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  auth?: boolean;
  headers?: Record<string, string>;
  formData?: FormData;
};

async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefreshToken();
  if (!refresh) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refresh }),
    });
    if (!res.ok) {
      clearAuth();
      return null;
    }
    const data = (await res.json()) as TokenResponse;
    setTokens(data.access_token, data.refresh_token);
    return data.access_token;
  } catch {
    clearAuth();
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", body, auth = false, headers = {}, formData } = options;

  const buildHeaders = (token: string | null): HeadersInit => {
    const h: Record<string, string> = { ...headers };
    if (!formData) h["Content-Type"] = "application/json";
    if (auth && token) h.Authorization = `Bearer ${token}`;
    return h;
  };

  const doFetch = (token: string | null) =>
    fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: buildHeaders(token),
      body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });

  let token = auth ? getAccessToken() : null;
  let res = await doFetch(token);

  if (auth && res.status === 401 && getRefreshToken()) {
    token = await refreshAccessToken();
    if (token) res = await doFetch(token);
  }

  if (!res.ok) {
    let errBody: ApiError = { message: res.statusText };
    try {
      errBody = (await res.json()) as ApiError;
    } catch {
      /* empty */
    }
    throw new ApiClientError(res.status, errBody.message || res.statusText, errBody.details);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
