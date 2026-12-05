export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://portfolio-backend-eight-black.vercel.app/api/v1"
).replace(/\/+$/, "");

export const WEBSITE_URL = (
  process.env.NEXT_PUBLIC_WEBSITE_URL || "https://mahfuj-alam.vercel.app"
).replace(/\/+$/, "");

const TOKEN_KEY = "pf_admin_token";
const USER_KEY = "pf_admin_user";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  image?: string;
}

export const auth = {
  getToken: () => (typeof window === "undefined" ? "" : localStorage.getItem(TOKEN_KEY) || ""),
  getUser: (): AdminUser | null => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || "null");
    } catch {
      return null;
    }
  },
  save: (token: string, user: AdminUser) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  setUser: (user: AdminUser) => localStorage.setItem(USER_KEY, JSON.stringify(user)),
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem("user"); // old dashboard key
  },
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** fetch wrapper: adds the admin token, unwraps `data`, throws ApiError. */
export async function api<T = unknown>(
  path: string,
  options: { method?: string; body?: unknown; signal?: AbortSignal } = {}
): Promise<T> {
  const token = auth.getToken();
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method || "GET",
      headers: {
        ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
      cache: "no-store",
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError("Cannot reach the server. Check your connection.", 0);
  }

  const json = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/auth/login") {
    auth.clear();
    if (typeof window !== "undefined" && window.location.pathname !== "/") {
      window.location.href = "/?expired=1";
    }
  }
  if (!res.ok || json?.success === false) {
    throw new ApiError(json?.message || `Request failed (${res.status})`, res.status);
  }
  return json.data as T;
}
