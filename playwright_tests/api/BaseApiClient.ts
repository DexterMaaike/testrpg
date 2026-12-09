import type { APIRequestContext, APIResponse } from "@playwright/test";

/** Simplified response that step definitions can assert on. */
export interface ApiResponse<T = unknown> {
  status: number;
  headers: Record<string, string>;
  body: T;
}

export abstract class BaseApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async get<T>(url: string, params?: Record<string, string>): Promise<ApiResponse<T>> {
    const response = await this.request.get(url, {
      params,
      headers: { Accept: "application/json" },
    });
    return this.toApiResponse<T>(response);
  }

  protected async post<T>(url: string, data: unknown): Promise<ApiResponse<T>> {
    const response = await this.request.post(url, {
      data,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
    });
    return this.toApiResponse<T>(response);
  }

  private async toApiResponse<T>(response: APIResponse): Promise<ApiResponse<T>> {
    const text = await response.text();
    let body: unknown = text;
    try {
      body = text ? JSON.parse(text) : undefined;
    } catch {
      
    }
    return { status: response.status(), headers: response.headers(), body: body as T };
  }
}
