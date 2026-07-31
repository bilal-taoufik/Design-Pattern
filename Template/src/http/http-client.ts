/** Erreur metier retournee par le client HTTP. */
export class HttpError extends Error {
  public constructor(public readonly status: number, message: string) { super(message); this.name = "HttpError"; }
}
/** Client HTTP simple fonde sur fetch, avec timeout et erreurs. */
export class HttpClient {
  public constructor(private readonly timeout = 5000) {}
  public get<T>(url: string): Promise<T> { return this.request<T>(url, "GET"); }
  public post<T>(url: string, body: unknown): Promise<T> { return this.request<T>(url, "POST", body); }
  public put<T>(url: string, body: unknown): Promise<T> { return this.request<T>(url, "PUT", body); }
  public delete<T>(url: string): Promise<T> { return this.request<T>(url, "DELETE"); }
  private async request<T>(url: string, method: string, body?: unknown): Promise<T> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), this.timeout);
    try {
      const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body), signal: controller.signal });
      if (!response.ok) throw new HttpError(response.status, `Erreur HTTP ${response.status}.`);
      return await response.json() as T;
    } finally { window.clearTimeout(timer); }
  }
}
