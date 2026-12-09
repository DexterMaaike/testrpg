import { BaseApiClient, type ApiResponse } from "./BaseApiClient";
import type {
  BuildsResponse,
  CreateBuildRequest,
  CreateBuildResponse,
  CustomBuild,
  ErrorResponse,
} from "./types";


export class BuildsApiClient extends BaseApiClient {
  private readonly endpoint = "/api/builds";

  /** GET /api/builds */
  async getAllBuilds(): Promise<ApiResponse<BuildsResponse>> {
    return this.get<BuildsResponse>(this.endpoint);
  }

  /** GET /api/builds?build={name} */
  async getBuild(name: string): Promise<ApiResponse<BuildsResponse | ErrorResponse>> {
    return this.get(this.endpoint, { build: name });
  }

  /** POST /api/builds with a valid, typed build. */
  async createBuild(build: CustomBuild): Promise<ApiResponse<CreateBuildResponse | ErrorResponse>> {
    const payload: CreateBuildRequest = { build };
    return this.post(this.endpoint, payload);
  }

  /** POST /api/builds with any body, for negative tests (missing fields, wrong types, ...). */
  async createBuildRaw(payload: unknown): Promise<ApiResponse<CreateBuildResponse | ErrorResponse>> {
    return this.post(this.endpoint, payload);
  }
}
