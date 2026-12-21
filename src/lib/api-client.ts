const getBaseUrl = (): string => {
  if (process.env.NEXT_PUBLIC_API_APPRENANT_URL) {
    return process.env.NEXT_PUBLIC_API_APPRENANT_URL;
  }
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host.includes("onixe.app")) {
      return "https://api-apprenant.onixe.app";
    }
  }
  return "http://localhost:3007";
};

export interface ApiResponse<T> {
  statusCode: number;
  message?: string;
  data: T;
}

export class ApiError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {},
  tenantId?: string,
  userId?: string,
): Promise<ApiResponse<T>> {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}/${endpoint.replace(/^\//, "")}`;

  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (tenantId && !headers.has("X-Tenant-ID")) {
    headers.set("X-Tenant-ID", tenantId);
  }
  if (userId && !headers.has("X-User-ID")) {
    headers.set("X-User-ID", userId);
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    let errorMessage = `HTTP Error ${response.status}: ${response.statusText}`;
    try {
      const errorJson = await response.json();
      if (errorJson?.message) {
        errorMessage = Array.isArray(errorJson.message) ? errorJson.message.join(", ") : errorJson.message;
      }
    } catch {
      // Keep default error message if json parsing fails
    }
    throw new ApiError(errorMessage, response.status);
  }

  return response.json();
}
