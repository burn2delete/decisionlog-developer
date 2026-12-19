export type DecisionLogClientOptions = {
  apiKey?: string;
  baseUrl?: string;
  fetch?: typeof globalThis.fetch;
};

export type RequestOptions = {
  body?: unknown;
  headers?: HeadersInit;
  idempotencyKey?: string;
  query?: Record<string, boolean | number | string | null | undefined>;
  signal?: AbortSignal;
};

export class DecisionLogError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
    readonly requestId?: string,
    readonly details?: unknown
  ) {
    super(message);
    this.name = "DecisionLogError";
  }
}

export class DecisionLogClient {
  readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly fetchImpl: typeof globalThis.fetch;

  constructor(options: DecisionLogClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? "https://www.decisionlog.ai/api/v1").replace(/\/$/, "");
    this.apiKey = options.apiKey;
    this.fetchImpl = options.fetch ?? globalThis.fetch;
    const url = new URL(this.baseUrl);
    if (url.protocol !== "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
      throw new TypeError("Decision Log credentials may only be sent over HTTPS or to localhost");
    }
  }

  async request<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
    const url = new URL(`${this.baseUrl}/${path.replace(/^\//, "")}`);
    for (const [key, value] of Object.entries(options.query ?? {})) {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    }
    const headers = new Headers(options.headers);
    headers.set("accept", "application/json");
    headers.set("x-decision-log-surface", "sdk");
    if (this.apiKey) headers.set("authorization", `Bearer ${this.apiKey}`);
    if (options.idempotencyKey) headers.set("idempotency-key", options.idempotencyKey);
    if (options.body !== undefined) headers.set("content-type", "application/json");

    const response = await this.fetchImpl(url, {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal
    });
    const contentType = response.headers.get("content-type") ?? "";
    const payload: unknown = contentType.includes("json") ? await response.json() : await response.text();
    if (!response.ok) {
      const error = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
      throw new DecisionLogError(
        typeof error.message === "string" ? error.message : `Decision Log request failed with ${response.status}`,
        response.status,
        typeof error.code === "string" ? error.code : undefined,
        response.headers.get("x-request-id") ?? undefined,
        payload
      );
    }
    return payload as T;
  }

  get<T>(path: string, options?: Omit<RequestOptions, "body">) {
    return this.request<T>("GET", path, options);
  }

  post<T>(path: string, body: unknown, options: Omit<RequestOptions, "body"> = {}) {
    return this.request<T>("POST", path, { ...options, body });
  }
}
