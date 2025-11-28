// src/lib/queryClient.ts
import { QueryClient, QueryFunction } from "@tanstack/react-query";

const API_BASE: string =
  (import.meta.env.VITE_API_URL as string | undefined) ||
  // Fallback to explicit localhost:5000 (backend default in your project)
  `${window.location.protocol}//${window.location.hostname}:5000`;

// small helper to build absolute URL from relative or absolute input
function buildUrl(pathOrUrl: string) {
  if (!pathOrUrl) return API_BASE;
  // already absolute?
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  // if path begins with '/', join directly
  return `${API_BASE.replace(/\/$/, "")}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<any> {
  const fullUrl = buildUrl(url);
  const token = localStorage.getItem("token");
  const headers: HeadersInit = data ? { "Content-Type": "application/json" } : {};

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // dev debug log
  if (import.meta.env.DEV) {
    console.log("[apiRequest] ->", method, fullUrl, data);
  }

  const res = await fetch(fullUrl, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  await throwIfResNotOk(res);

  const contentType = res.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    return await res.json();
  }

  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    // Build path from queryKey array
    // If user passes ['GET','/api/classes'] or ['/api/classes'] both handled.
    const parts = Array.isArray(queryKey) ? queryKey : [queryKey];
    // prefer the last string-like part as path, join if many
    const path = parts.join("/");

    const fullUrl = buildUrl(path);

    const token = localStorage.getItem("token");
    const headers: HeadersInit = {};

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    if (import.meta.env.DEV) {
      console.log("[getQueryFn] fetch ->", fullUrl);
    }

    const res = await fetch(fullUrl, {
      credentials: "include",
      headers,
    });

    if (res.status === 401) {
      if (unauthorizedBehavior === "returnNull") {
        return null;
      }
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
      throw new Error("Unauthorized");
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
