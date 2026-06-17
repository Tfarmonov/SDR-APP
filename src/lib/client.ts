"use client";

// Thin client-side fetch wrapper for the JSON API. Cookies are sent
// automatically (same-origin), carrying the httpOnly session.
export async function api<T = any>(path: string, options: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = options;
  const res = await fetch(path, {
    ...rest,
    headers: { "Content-Type": "application/json", ...(headers || {}) },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data as T;
}

export function logEvent(type: string, entity?: string, entity_id?: string, meta?: Record<string, unknown>) {
  // Fire-and-forget usage tracking.
  api("/api/events", { method: "POST", json: { type, entity, entity_id, meta } }).catch(() => {});
}
