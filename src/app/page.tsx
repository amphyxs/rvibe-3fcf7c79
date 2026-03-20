"use client";

import { useEffect, useRef, useState } from "react";

export default function Notepad() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Загрузить записку при монтировании
  useEffect(() => {
    fetch("/api/note")
      .then((r) => r.json())
      .then((d) => setText(d.text ?? ""))
      .catch(() => setStatus("error"));
  }, []);

  // Автосохранение с дебаунсом 600 мс
  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setText(val);
    setStatus("saving");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => save(val), 600);
  }

  async function save(val: string) {
    try {
      const r = await fetch("/api/note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: val }),
      });
      setStatus(r.ok ? "saved" : "error");
    } catch {
      setStatus("error");
    }
  }

  const statusText = {
    idle: "",
    saving: "Сохранение…",
    saved: "Сохранено",
    error: "Ошибка сохранения",
  }[status];

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <span style={styles.title}>📝 Блокнот</span>
        <span style={{ ...styles.statusBadge, color: status === "error" ? "#e53e3e" : "#718096" }}>
          {statusText}
        </span>
      </div>
      <textarea
        style={styles.textarea}
        value={text}
        onChange={handleChange}
        placeholder="Начните писать…"
        spellCheck={false}
      />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    background: "#fafaf9",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 20px",
    borderBottom: "1px solid #e2e8f0",
    background: "#ffffff",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    color: "#1a202c",
  },
  statusBadge: {
    fontSize: "13px",
  },
  textarea: {
    flex: 1,
    padding: "20px",
    border: "none",
    outline: "none",
    resize: "none",
    fontSize: "16px",
    lineHeight: "1.7",
    background: "#fafaf9",
    color: "#2d3748",
  },
};
