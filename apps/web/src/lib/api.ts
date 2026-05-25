import type {
  ApiErrorBody,
  EvaluateRequest,
  EvaluateResponse,
  PostPreferencesRequest,
  PreferencesResponse,
} from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";

export class ApiError extends Error {
  readonly statusCode: number;
  readonly traceId?: string;

  constructor(body: ApiErrorBody) {
    super(body.message);
    this.name = "ApiError";
    this.statusCode = body.statusCode;
    this.traceId = body.traceId;
  }
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) {
    return {} as T;
  }
  return JSON.parse(text) as T;
}

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const body = await parseJson<ApiErrorBody>(res).catch(
      () =>
        ({
          statusCode: res.status,
          message: res.statusText || "Request failed",
        }) as ApiErrorBody,
    );
    throw new ApiError({
      statusCode: body.statusCode ?? res.status,
      message: body.message ?? "Request failed",
      traceId: body.traceId,
    });
  }

  return parseJson<T>(res);
}

export function getPreferences(userId: string): Promise<PreferencesResponse> {
  return request<PreferencesResponse>(
    `/users/${encodeURIComponent(userId)}/preferences`,
  );
}

export function updatePreferences(
  userId: string,
  body: PostPreferencesRequest,
): Promise<PreferencesResponse> {
  return request<PreferencesResponse>(
    `/users/${encodeURIComponent(userId)}/preferences`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

export function evaluate(body: EvaluateRequest): Promise<EvaluateResponse> {
  return request<EvaluateResponse>("/evaluate", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export { API_BASE };
