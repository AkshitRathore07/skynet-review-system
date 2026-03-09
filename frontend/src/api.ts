import type {
  Person,
  EprRecord,
  EprSummary,
  CreateEprPayload,
  UpdateEprPayload,
} from "./types";

const BASE = (import.meta.env.VITE_API_URL as string) || "/api";

async function fetchJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  getPeople(params?: { role?: string; search?: string }): Promise<Person[]> {
    const qs = new URLSearchParams();
    if (params?.role) qs.set("role", params.role);
    if (params?.search) qs.set("search", params.search);
    return fetchJSON(`${BASE}/people?${qs}`);
  },

  getEprList(personId: string): Promise<EprRecord[]> {
    return fetchJSON(`${BASE}/epr?personId=${encodeURIComponent(personId)}`);
  },

  getEprDetail(id: string): Promise<EprRecord> {
    return fetchJSON(`${BASE}/epr/${encodeURIComponent(id)}`);
  },

  getEprSummary(personId: string): Promise<EprSummary> {
    return fetchJSON(`${BASE}/epr/summary/${encodeURIComponent(personId)}`);
  },

  createEpr(payload: CreateEprPayload): Promise<EprRecord> {
    return fetchJSON(`${BASE}/epr`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },

  updateEpr(id: string, payload: UpdateEprPayload): Promise<EprRecord> {
    return fetchJSON(`${BASE}/epr/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },
};
