// SOURCE: written new — satu pintu serverFetch (+AbortSignal.any/timeout) per STACK-CONTRACT; pola timeout ClariGrid adopt/AlexanderHoogsteyn-ClariGrid/core/http.py (Apache-2.0), tanpa copy baris.
// The single server-side fetch door (STACK-CONTRACT hygiene exception).
export type ServerFetchInit = RequestInit & { timeoutMs?: number };

export async function serverFetch(url: string, init: ServerFetchInit = {}): Promise<Response> {
  const { timeoutMs, ...rest } = init;
  const signal = timeoutMs
    ? AbortSignal.timeout(timeoutMs)
    : rest.signal;
  return fetch(url, { ...rest, signal });
}
