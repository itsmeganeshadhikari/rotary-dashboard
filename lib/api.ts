// /lib/api.ts
import type { Member } from "@/lib/store"

// ---------- Types ----------
export type MediaCreate = {
  publicId: string
  secureUrl: string
  width: number
  height: number
  bytes: number
  title?: string
}

export type ApiOk<T> = { ok: true; data: T }
export type ApiErr = { ok: false; title?: string; detail?: string; status?: number }

// If you have a separate backend (Nest/Express), set NEXT_PUBLIC_API_BASE in .env
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || ""

// ---------- Small fetch helper with uniform JSON handling ----------
async function jsonFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    credentials: "include",
  })

  // Try to parse a structured response; fall back to text
  const body = await res
    .json()
    .catch(async () => ({ ok: res.ok, data: await res.text() } as ApiOk<string> | ApiErr))

  if (!res.ok || (typeof body === "object" && "ok" in body && body.ok === false)) {
    const msg =
      (body as ApiErr)?.detail ||
      (body as ApiErr)?.title ||
      (typeof body === "string" ? body : res.statusText)
    throw new Error(msg)
  }
  return (body as ApiOk<T>).data
}

// ---------- Public API helpers you can import ----------

/**
 * Persist an uploaded Cloudinary asset in your backend.
 * Expects your server route POST /api/media to accept MediaCreate.
 * Returns { id } or whatever you choose to return.
 */
export function createMedia(payload: MediaCreate) {
  return jsonFetch<{ id: string }>("/api/media", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

/**
 * Create a member in your backend.
 * Uses your existing Member type from the store.
 * (If your backend expects a slightly different shape, adapt here.)
 */
export function createMember(payload: Member & { address?: string; notes?: string }) {
  return jsonFetch<{ id: string }>("/members", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

// ---------- Optional: handy wrappers you might want later ----------

export function updateMember(memberId: string, patch: Partial<Member>) {
  return jsonFetch<{ id: string }>(`/api/members/${memberId}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  })
}

export function deleteMember(memberId: string) {
  return jsonFetch<{ id: string }>(`/api/members/${memberId}`, { method: "DELETE" })
}

export function listMembers() {
  return jsonFetch<Member[]>("/api/members", { method: "GET" })
}
