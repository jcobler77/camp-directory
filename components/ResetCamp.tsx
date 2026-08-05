"use client";

import { useEffect, useState } from "react";

const C = {
  bg: "var(--color-bg)",
  text: "var(--color-text)",
  accent: "var(--color-accent)",
  accent100: "var(--color-accent-100)",
  accent700: "var(--color-accent-700)",
  input: "var(--color-input)",
  divider: "var(--color-divider)",
  n600: "var(--color-neutral-600)",
};

const uLabel: React.CSSProperties = {
  fontSize: 11,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  fontWeight: 600,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: C.input,
  border: `2px solid ${C.divider}`,
  padding: 12,
  fontSize: 16,
  color: C.text,
  borderRadius: 0,
};

export default function ResetCamp({ token }: { token: string }) {
  const [key, setKey] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [counts, setCounts] = useState<{ people: number; photos: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch(`/api/c/${token}/people`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setCounts({ people: d.people.length, photos: d.photos.length });
      })
      .catch(() => {});
  }, [token]);

  const reset = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/c/${token}/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg({ kind: "err", text: data.error || "Reset failed." });
        return;
      }
      setMsg({
        kind: "ok",
        text: `Camp cleared — removed ${data.removedPeople} ${
          data.removedPeople === 1 ? "person" : "people"
        } and ${data.removedPhotos} ${data.removedPhotos === 1 ? "photo" : "photos"}.`,
      });
      setCounts({ people: 0, photos: 0 });
      setConfirm(false);
      setKey("");
    } catch {
      setMsg({ kind: "err", text: "Network error — try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: "100dvh", background: C.text, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          minHeight: "100dvh",
          background: C.bg,
          color: C.text,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          padding: "40px 24px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ ...uLabel, color: C.n600 }}>Organizer</div>
          <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.05 }}>
            Reset this camp
          </div>
          <div style={{ height: 2, background: C.divider, marginTop: 4 }} />
        </div>

        <div style={{ fontSize: 14, lineHeight: 1.5 }}>
          This permanently deletes every attendee and every uploaded photo for this camp, then
          returns it to an empty directory. There is no undo.
        </div>

        {counts && (
          <div style={{ fontSize: 13, fontWeight: 600, background: C.accent100, borderLeft: `2px solid ${C.accent}`, padding: "10px 12px" }}>
            Currently {counts.people} {counts.people === 1 ? "person" : "people"} and {counts.photos}{" "}
            {counts.photos === 1 ? "photo" : "photos"}.
          </div>
        )}

        <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={uLabel}>Admin key</span>
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Paste the admin key"
            autoComplete="off"
            style={inputStyle}
          />
        </label>

        <label style={{ display: "flex", gap: 10, alignItems: "flex-start", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={confirm}
            onChange={(e) => setConfirm(e.target.checked)}
            style={{ width: 20, height: 20, marginTop: 1, accentColor: "#ec3013", flex: "none" }}
          />
          <span style={{ fontSize: 13, lineHeight: 1.4 }}>
            I understand this erases everyone in this camp and cannot be undone.
          </span>
        </label>

        {msg && (
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: msg.kind === "ok" ? C.text : C.accent700,
              background: C.accent100,
              borderLeft: `2px solid ${C.accent}`,
              padding: "10px 12px",
            }}
          >
            {msg.text}
          </div>
        )}

        <button
          type="button"
          disabled={!key || !confirm || busy}
          onClick={reset}
          style={{
            width: "100%",
            background: C.accent,
            color: C.bg,
            border: 0,
            padding: "16px 18px",
            fontSize: 16,
            fontWeight: 600,
            textAlign: "left",
            cursor: !key || !confirm || busy ? "not-allowed" : "pointer",
            opacity: !key || !confirm || busy ? 0.55 : 1,
          }}
        >
          {busy ? "Resetting…" : "Reset the camp"}
        </button>

        <a href={`/c/${token}`} style={{ fontSize: 13, fontWeight: 600, color: C.accent700 }}>
          ← Back to the directory
        </a>
      </div>
    </div>
  );
}
