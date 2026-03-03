export type Memory = {
  id: number;
  user_id: string;
  content: string;
  created_at: string;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

export async function listMemories(userId?: string): Promise<Memory[]> {
  const params = new URLSearchParams();
  if (userId) params.set("user_id", userId);

  const res = await fetch(`${API_BASE}/memories?${params.toString()}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load memories");
  return res.json();
}

export async function createMemory(user_id: string, content: string): Promise<Memory> {
  const res = await fetch(`${API_BASE}/memories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id, content }),
  });
  if (!res.ok) throw new Error("Failed to create memory");
  return res.json();
}

export async function searchMemories(q: string, userId?: string): Promise<Memory[]> {
  const params = new URLSearchParams({ q });
  if (userId) params.set("user_id", userId);

  const res = await fetch(`${API_BASE}/search?${params.toString()}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to search memories");
  const data = await res.json();
  return data.results;
}
