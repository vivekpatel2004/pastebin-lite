"use client";

import { useState } from "react";

export default function HomePage() {
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const sanitizeNumber = (value) => {
    if (value === "") return "";
    const num = Number(value);
    if (!Number.isInteger(num) || num < 1) return "";
    return num;
  };

  const createPaste = async () => {
    setError(null);
    setResult(null);

    if (!content.trim()) {
      setError("Paste content cannot be empty");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/pastes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          ttl_seconds: ttl ? Number(ttl) : undefined,
          max_views: maxViews ? Number(maxViews) : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Something went wrong");

      setResult(data);
      setContent("");
      setTtl("");
      setMaxViews("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Pastebin Lite</h1>
        <p style={styles.subtitle}>
          Create a secure paste and share it instantly
        </p>

        <textarea
          placeholder="Write your paste here…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={styles.textarea}
        />

        <div style={styles.row}>
          <input
            type="number"
            min="1"
            step="1"
            placeholder="TTL (seconds)"
            value={ttl}
            onChange={(e) => setTtl(sanitizeNumber(e.target.value))}
            style={styles.input}
          />
          <input
            type="number"
            min="1"
            step="1"
            placeholder="Max views"
            value={maxViews}
            onChange={(e) => setMaxViews(sanitizeNumber(e.target.value))}
            style={styles.input}
          />
        </div>

        <button
          onClick={createPaste}
          disabled={loading}
          style={styles.button}
        >
          {loading ? "Creating…" : "Create Paste"}
        </button>

        {error && <p style={styles.error}>{error}</p>}

        {result && (
          <div style={styles.result}>
            <span>✅ Paste created</span>
            <a href={result.url} target="_blank" style={styles.link}>
              {result.url}
            </a>
          </div>
        )}
      </div>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    fontFamily: "system-ui, sans-serif",
  },
  card: {
    background: "#fff",
    borderRadius: "12px",
    padding: "28px",
    width: "100%",
    maxWidth: "700px",
    boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
  },
  title: {
    textAlign: "center",
    fontSize: "32px",
    marginBottom: "6px",
    color: "#333",
  },
  subtitle: {
    textAlign: "center",
    color: "#666",
    marginBottom: "20px",
  },
  textarea: {
    width: "100%",
    height: "180px",
    padding: "14px",
    fontSize: "15px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    marginBottom: "14px",
    resize: "vertical",
  },
  row: {
    display: "flex",
    gap: "12px",
    marginBottom: "16px",
  },
  input: {
    flex: 1,
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ccc",
  },
  button: {
    width: "100%",
    padding: "14px",
    background: "#667eea",
    color: "#fff",
    fontSize: "16px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
  result: {
    marginTop: "18px",
    padding: "12px",
    background: "#f0f4ff",
    borderRadius: "8px",
  },
  link: {
    display: "block",
    marginTop: "6px",
    wordBreak: "break-all",
    color: "#667eea",
  },
  error: {
    marginTop: "12px",
    color: "red",
  },
};
