"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { serializeSchedule } from "@/lib/schedule";
import type { ScheduleDay } from "./types";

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

const primaryBtn: React.CSSProperties = {
  width: "100%",
  background: C.accent,
  color: C.bg,
  border: 0,
  padding: "16px 18px",
  fontSize: 16,
  fontWeight: 600,
  textAlign: "left",
  cursor: "pointer",
};

const darkBtn: React.CSSProperties = {
  width: "100%",
  background: C.text,
  color: C.bg,
  border: 0,
  padding: "15px 18px",
  fontSize: 15,
  fontWeight: 600,
  textAlign: "left",
  cursor: "pointer",
  display: "block",
};

const outlineBtn: React.CSSProperties = {
  width: "100%",
  background: "transparent",
  border: `2px solid ${C.text}`,
  color: C.text,
  padding: "14px 18px",
  fontSize: 15,
  fontWeight: 600,
  textAlign: "left",
  cursor: "pointer",
  display: "block",
};

export default function AdminConsole({ token }: { token: string }) {
  const [key, setKey] = useState<string | null>(null);
  const [entry, setEntry] = useState("");
  const [camp, setCamp] = useState<{ name: string } | null>(null);
  const [counts, setCounts] = useState<{ people: number; photos: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [scheduleText, setScheduleText] = useState("");
  const schedInit = useRef(false);

  const storageKey = `camp_admin_${token}`;

  const loadRoster = useCallback(async () => {
    try {
      const res = await fetch(`/api/c/${token}/people`, { cache: "no-store" });
      if (!res.ok) return;
      const d = await res.json();
      setCamp(d.camp);
      setCounts({ people: d.people.length, photos: d.photos.length });
      // Prefill the editor from the stored schedule once, so edits aren't lost.
      if (!schedInit.current) {
        setScheduleText(serializeSchedule((d.schedule || []) as ScheduleDay[]));
        schedInit.current = true;
      }
    } catch {
      /* offline */
    }
  }, [token]);

  // Restore a previously unlocked key for this camp and confirm it still works.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(storageKey);
    } catch {
      /* ignore */
    }
    if (!saved) return;
    fetch(`/api/c/${token}/admin/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: saved }),
    })
      .then((r) => {
        if (r.ok) {
          setKey(saved);
          loadRoster();
        } else {
          try {
            window.localStorage.removeItem(storageKey);
          } catch {
            /* ignore */
          }
        }
      })
      .catch(() => {});
  }, [token, storageKey, loadRoster]);

  const signIn = async () => {
    const k = entry.trim();
    if (!k) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/c/${token}/admin/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: k }),
      });
      if (res.ok) {
        setKey(k);
        setEntry("");
        try {
          window.localStorage.setItem(storageKey, k);
        } catch {
          /* ignore */
        }
        loadRoster();
      } else {
        const d = await res.json().catch(() => ({}));
        setMsg({ kind: "err", text: d.error || "Wrong admin key." });
      }
    } catch {
      setMsg({ kind: "err", text: "Network error — try again." });
    } finally {
      setBusy(false);
    }
  };

  const signOut = () => {
    setKey(null);
    setConfirmReset(false);
    setMsg(null);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
  };

  const download = (url: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const resetCamp = async () => {
    if (!key) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/c/${token}/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": key },
        body: JSON.stringify({}),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg({ kind: "err", text: d.error || "Reset failed." });
        return;
      }
      setConfirmReset(false);
      setCounts({ people: 0, photos: 0 });
      setMsg({
        kind: "ok",
        text: `Camp cleared — removed ${d.removedPeople} ${
          d.removedPeople === 1 ? "person" : "people"
        } and ${d.removedPhotos} ${d.removedPhotos === 1 ? "photo" : "photos"}.`,
      });
    } catch {
      setMsg({ kind: "err", text: "Network error — try again." });
    } finally {
      setBusy(false);
    }
  };

  const saveSchedule = async () => {
    if (!key) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/c/${token}/schedule`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-admin-key": key },
        body: JSON.stringify({ text: scheduleText }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg({ kind: "err", text: d.error || "Save failed." });
        return;
      }
      setMsg({ kind: "ok", text: `Schedule saved — ${d.days} ${d.days === 1 ? "day" : "days"}.` });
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
          gap: 18,
          padding: "40px 24px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ ...uLabel, color: C.n600 }}>Pastor&apos;s Camp</div>
          <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.05 }}>
            Admin
          </div>
          <div style={{ height: 2, background: C.divider, marginTop: 4 }} />
        </div>

        {!key ? (
          // ---- sign in ----
          <>
            <div style={{ fontSize: 14, lineHeight: 1.5 }}>
              Enter the admin key to manage this camp — edit anyone&apos;s entry, export the roster,
              or clear it.
            </div>
            <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={uLabel}>Admin key</span>
              <input
                type="password"
                value={entry}
                onChange={(e) => setEntry(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && signIn()}
                placeholder="Your admin key"
                autoComplete="off"
                style={inputStyle}
              />
            </label>
            {msg && (
              <div style={{ fontSize: 13, fontWeight: 600, color: C.accent700, background: C.accent100, borderLeft: `2px solid ${C.accent}`, padding: "10px 12px" }}>
                {msg.text}
              </div>
            )}
            <button type="button" onClick={signIn} disabled={!entry.trim() || busy} style={{ ...primaryBtn, opacity: !entry.trim() || busy ? 0.55 : 1, cursor: !entry.trim() || busy ? "not-allowed" : "pointer" }}>
              {busy ? "Checking…" : "Sign in"}
            </button>
          </>
        ) : (
          // ---- signed in menu ----
          <>
            <div style={{ fontSize: 14, lineHeight: 1.5 }}>
              Signed in{camp ? ` — ${camp.name}` : ""}.
              {counts ? ` ${counts.people} ${counts.people === 1 ? "person" : "people"}, ${counts.photos} ${counts.photos === 1 ? "photo" : "photos"}.` : ""}
            </div>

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

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={uLabel}>Manage</span>
              {/* Admin editing is unlocked via the stored key, so the directory
                  opens straight into browse mode with edit buttons available. */}
              <a href={`/c/${token}?app=1`} style={{ ...primaryBtn, display: "block" }}>
                Edit the directory
              </a>
              <div style={{ fontSize: 12, color: C.n600 }}>
                Opens the directory with editing on — tap anyone, then &ldquo;Edit this entry&rdquo;.
              </div>
            </div>

            <button type="button" onClick={() => download(`/api/c/${token}/all-vcf`)} style={darkBtn}>
              Download roster (.vcf)
            </button>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: `2px solid ${C.divider}`, paddingTop: 18 }}>
              <span style={uLabel}>Schedule</span>
              <div style={{ fontSize: 12, color: C.n600, lineHeight: 1.5 }}>
                One day per block, a blank line between days. First line is{" "}
                <b>Day | Date</b>, then each item is <b>time | title | location</b>.
              </div>
              <textarea
                value={scheduleText}
                onChange={(e) => setScheduleText(e.target.value)}
                rows={10}
                spellCheck={false}
                placeholder={
                  "Monday | Aug 10\n3:00 PM | Check-in | Lodge porch\n6:00 PM | Dinner | Dining hall\n\nTuesday | Aug 11\n9:00 AM | Opening session | Chapel"
                }
                style={{ ...inputStyle, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 13, lineHeight: 1.5, resize: "vertical" }}
              />
              <button type="button" onClick={saveSchedule} disabled={busy} style={{ ...darkBtn, opacity: busy ? 0.6 : 1 }}>
                {busy ? "Saving…" : "Save schedule"}
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, borderTop: `2px solid ${C.divider}`, paddingTop: 18 }}>
              <span style={uLabel}>Danger zone</span>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  style={{ ...outlineBtn, borderColor: C.accent, color: C.accent700 }}
                >
                  Reset the camp…
                </button>
              ) : (
                <>
                  <div style={{ fontSize: 13, lineHeight: 1.5, background: C.accent100, borderLeft: `2px solid ${C.accent}`, padding: "10px 12px" }}>
                    This permanently deletes every attendee and photo for this camp. There is no undo.
                  </div>
                  <button type="button" onClick={resetCamp} disabled={busy} style={{ ...primaryBtn, opacity: busy ? 0.6 : 1 }}>
                    {busy ? "Resetting…" : "Yes, erase everyone"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    style={{ background: "transparent", border: 0, color: C.n600, fontSize: 13, fontWeight: 600, textAlign: "left", padding: "2px 0", cursor: "pointer" }}
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={signOut}
              style={{ alignSelf: "flex-start", background: "transparent", border: 0, color: C.accent700, fontSize: 13, fontWeight: 600, cursor: "pointer", padding: "2px 0", marginTop: 4 }}
            >
              Sign out
            </button>
          </>
        )}

        <a href={`/c/${token}`} style={{ fontSize: 13, fontWeight: 600, color: C.accent700, marginTop: "auto" }}>
          ← Back to the directory
        </a>
      </div>
    </div>
  );
}
