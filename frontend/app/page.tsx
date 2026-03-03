"use client";

import { FormEvent, useEffect, useState } from "react";

import { createMemory, listMemories, Memory, searchMemories } from "./api";

export default function HomePage() {
  const [userId, setUserId] = useState("demo-user");
  const [content, setContent] = useState("");
  const [query, setQuery] = useState("");
  const [memories, setMemories] = useState<Memory[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function refreshMemories(activeUserId?: string) {
    setError(null);
    try {
      const data = await listMemories(activeUserId || userId);
      setMemories(data);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    refreshMemories(userId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onAddMemory(e: FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      await createMemory(userId, content);
      setContent("");
      await refreshMemories(userId);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function onSearch(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) {
      await refreshMemories(userId);
      return;
    }

    try {
      const data = await searchMemories(query, userId);
      setMemories(data);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <main style={{ maxWidth: 760, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h1>AI Memory Platform (POC)</h1>

      <label>
        User ID:&nbsp;
        <input value={userId} onChange={(e) => setUserId(e.target.value)} />
      </label>
      <button onClick={() => refreshMemories(userId)} style={{ marginLeft: 8 }}>
        Load
      </button>

      <form onSubmit={onAddMemory} style={{ marginTop: 16 }}>
        <h3>Add Memory</h3>
        <textarea
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ width: "100%" }}
          placeholder="Write a memory..."
        />
        <button type="submit" style={{ marginTop: 8 }}>
          Save
        </button>
      </form>

      <form onSubmit={onSearch} style={{ marginTop: 16 }}>
        <h3>Semantic Search</h3>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ width: "100%" }}
          placeholder="Search memories..."
        />
        <button type="submit" style={{ marginTop: 8 }}>
          Search
        </button>
      </form>

      {error && <p style={{ color: "crimson" }}>Error: {error}</p>}

      <section style={{ marginTop: 24 }}>
        <h3>Memories</h3>
        {memories.length === 0 ? (
          <p>No memories found.</p>
        ) : (
          <ul>
            {memories.map((m) => (
              <li key={m.id} style={{ marginBottom: 10 }}>
                <strong>{m.user_id}</strong>: {m.content}
                <br />
                <small>{new Date(m.created_at).toLocaleString()}</small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
