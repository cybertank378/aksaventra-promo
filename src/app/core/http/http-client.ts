import { getAppConfig } from "@/app/core/config/app-config";
import { ApiError } from "@/app/core/errors/ApiError";
import { getBrowserStorageService } from "@/app/core/storage/browser-storage-service";
import { getErrorMessage } from "@/app/core/utils/errorUtils";

export interface HttpRequestOptions {
  readonly query?: Record<string, string | undefined>;
  readonly fallbackErrorMessage?: string;
}

/**
 * Centralized singleton HTTP client for client-side adapters & services.
 * Throws Single Source ApiError and delegates message extraction to getErrorMessage.
 */
export class HttpClient {
  private static instance: HttpClient | null = null;

  private constructor() {}

  public static getInstance(): HttpClient {
    if (!HttpClient.instance) {
      HttpClient.instance = new HttpClient();
    }
    return HttpClient.instance;
  }

  private buildUrl(path: string, query?: Record<string, string | undefined>): string {
    if (!query) {
      return path;
    }
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value.trim().length > 0) {
        params.set(key, value.trim());
      }
    }
    const qs = params.toString();
    return qs.length > 0 ? `${path}?${qs}` : path;
  }

  private buildMutationHeaders(): Record<string, string> {
    const config = getAppConfig();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const csrfToken = getBrowserStorageService().getCookie(config.cookies.csrfToken);
    if (csrfToken) {
      headers[config.csrfHeaderName] = csrfToken;
    }
    return headers;
  }

  private async extractErrorDetails(
    response: Response,
    fallback: string,
  ): Promise<{ message: string; code: string }> {
    try {
      const payload: unknown = await response.json();
      const message = getErrorMessage(payload, fallback);
      let code = "HTTP_CLIENT_ERROR";

      if (typeof payload === "object" && payload !== null) {
        const candidate = payload as Record<string, unknown>;
        if (typeof candidate.error === "object" && candidate.error !== null) {
          const nested = candidate.error as Record<string, unknown>;
          if (typeof nested.code === "string" && nested.code.trim().length > 0) {
            code = nested.code;
          }
        }
      }

      return { message, code };
    } catch {
      return { message: fallback, code: "HTTP_CLIENT_ERROR" };
    }
  }

  private async execute<TResponse>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    body?: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    const url = this.buildUrl(path, options?.query);
    const isMutation = method !== "GET";

    const response = await fetch(url, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: isMutation ? this.buildMutationHeaders() : undefined,
      body: isMutation && body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const { message, code } = await this.extractErrorDetails(
        response,
        options?.fallbackErrorMessage ?? "Permintaan ke server gagal diproses.",
      );
      throw new ApiError(message, response.status, code);
    }

    if (response.status === 204) {
      return undefined as TResponse;
    }

    return (await response.json()) as TResponse;
  }

  public get<TResponse>(path: string, options?: HttpRequestOptions): Promise<TResponse> {
    return this.execute<TResponse>("GET", path, undefined, options);
  }

  public post<TResponse>(
    path: string,
    body?: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    return this.execute<TResponse>("POST", path, body, options);
  }

  public put<TResponse>(
    path: string,
    body?: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    return this.execute<TResponse>("PUT", path, body, options);
  }

  public delete<TResponse>(
    path: string,
    body?: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    return this.execute<TResponse>("DELETE", path, body, options);
  }
}

export function getHttpClient(): HttpClient {
  return HttpClient.getInstance();
}
