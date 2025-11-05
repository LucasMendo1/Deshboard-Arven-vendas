import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { supabase } from "./supabase";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  const headers: Record<string, string> = {};
  
  if (session?.access_token) {
    headers["Authorization"] = `Bearer ${session.access_token}`;
  }
  
  return headers;
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const authHeaders = await getAuthHeaders();
  const isFormData = data instanceof FormData;
  
  const headers = {
    ...authHeaders,
    ...(data && !isFormData ? { "Content-Type": "application/json" } : {}),
  };

  const res = await fetch(url, {
    method,
    headers,
    body: isFormData ? data : (data ? JSON.stringify(data) : undefined),
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const authHeaders = await getAuthHeaders();
    
    // Only use the first element as the URL base
    const baseUrl = queryKey[0] as string;
    
    // If there are additional parameters in queryKey, add them as query params
    let url = baseUrl;
    if (queryKey.length > 1) {
      const params = new URLSearchParams();
      
      // Handle different parameter formats
      if (typeof queryKey[1] === 'string') {
        // Simple parameter like ['api/funnel/metrics', '30']
        // Extract param name from URL if it has a pattern
        const paramName = baseUrl.includes('metrics') ? 'period' : 'id';
        params.append(paramName, queryKey[1]);
      } else if (typeof queryKey[1] === 'object') {
        // Object parameters like ['api/endpoint', { filter: 'value' }]
        Object.entries(queryKey[1] as Record<string, string>).forEach(([key, value]) => {
          params.append(key, String(value));
        });
      }
      
      if (params.toString()) {
        url = `${baseUrl}?${params.toString()}`;
      }
    }
    
    const res = await fetch(url, {
      headers: authHeaders,
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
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
