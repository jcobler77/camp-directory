"use client";

import React, { useState } from "react";
import { User, Calendar, MapPin, Image as ImageIcon, CircleUser } from "lucide-react";
import { ClientPerson, ScheduleDay, WallPhoto, initials, firstName, mediaUrl } from "./types";

// ---- shared atoms ----------------------------------------------------------
const C = {
  bg: "var(--color-bg)",
  surface: "var(--color-surface)",
  input: "var(--color-input)",
  text: "var(--color-text)",
  accent: "var(--color-accent)",
  accent100: "var(--color-accent-100)",
  accent200: "var(--color-accent-200)",
  accent700: "var(--color-accent-700)",
  divider: "var(--color-divider)",
  rule: "var(--color-rule)",
  n400: "var(--color-neutral-400)",
  n500: "var(--color-neutral-500)",
  n600: "var(--color-neutral-600)",
  n800: "var(--color-neutral-800)",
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

const uLabel: React.CSSProperties = {
  fontSize: 11,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  fontWeight: 600,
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

/** A photo that fills its box, falling back to centered initials. */
function Fill({
  person,
  fontSize,
  thumb,
}: {
  person: { name: string; photo: string | null; photoThumb: string | null };
  fontSize: number;
  thumb?: boolean;
}) {
  const url = mediaUrl(thumb ? person.photoThumb || person.photo : person.photo);
  return (
    <div style={{ position: "absolute", inset: 0, background: C.surface }}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={person.name}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize,
            fontWeight: 800,
            color: C.n400,
          }}
        >
          {initials(person.name)}
        </div>
      )}
    </div>
  );
}

// ===========================================================================
// Welcome
// ===========================================================================
export function Welcome({ onJoin, onBrowse }: { onJoin: () => void; onBrowse: () => void }) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "40px 24px 28px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ width: 56, height: 56, background: C.accent }} />
        <div style={{ ...uLabel, letterSpacing: "0.16em", color: C.n600 }}>Camp of the Boulder</div>
        <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.02, letterSpacing: "-0.02em" }}>
          Pastor&apos;s Camp Directory
        </div>
        <div style={{ height: 2, background: C.divider }} />
        <div style={{ fontSize: 16, lineHeight: 1.5, maxWidth: 300 }}>
          You just spent a week with forty people you&apos;d never met. Put a face to every name, and
          take the whole camp home in your contacts.
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <button type="button" onClick={onJoin} style={primaryBtn}>
          Add me to the directory
        </button>
        <button
          type="button"
          onClick={onBrowse}
          style={{
            width: "100%",
            background: "transparent",
            color: C.text,
            border: `2px solid ${C.text}`,
            padding: "14px 18px",
            fontSize: 16,
            fontWeight: 600,
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          Just look around first
        </button>
        <div style={{ fontSize: 12, color: C.n600, paddingTop: 4 }}>
          No account, no password. Everything you add is visible to the other campers.
        </div>
      </div>
    </div>
  );
}

// ===========================================================================
// Join flow (three steps)
// ===========================================================================
interface FormState {
  name: string;
  church: string;
  city: string;
  phone: string;
  email: string;
  ig: string;
  spouse: string;
}

export function JoinFlow({
  stepTitle,
  step,
  stepPct,
  form,
  setForm,
  selfie,
  existingPhoto,
  initialsOf,
  attendees,
  err,
  busy,
  editing,
  onPickSelfie,
  onNext,
  onBack,
}: {
  stepTitle: string;
  step: number;
  stepPct: number;
  form: FormState;
  setForm: (f: FormState) => void;
  selfie: { full: string; thumb: string } | null;
  existingPhoto: string | null;
  initialsOf: string;
  attendees: string[];
  err: string;
  busy: boolean;
  editing: boolean;
  onPickSelfie: () => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const nextLabel = step === 2 ? (editing ? "Save changes" : "Join the directory") : "Next";
  const backLabel = step === 0 ? (editing ? "Cancel" : "Not now") : "Back";
  const previewUrl = selfie ? selfie.full : mediaUrl(existingPhoto);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div
        style={{
          padding: "18px 20px 14px",
          borderBottom: `2px solid ${C.divider}`,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.015em" }}>{stepTitle}</div>
          <div style={{ ...uLabel, color: C.n600 }}>Step {step + 1} of 3</div>
        </div>
        <div style={{ height: 4, background: "var(--color-neutral-300)" }}>
          <div style={{ height: 4, background: C.accent, width: `${stepPct}%` }} />
        </div>
      </div>

      <div
        className="scr"
        style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 20 }}
      >
        {step === 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={uLabel}>Selfie — required</div>
            <div
              onClick={onPickSelfie}
              style={{
                width: "100%",
                aspectRatio: "1",
                background: C.surface,
                border: `2px solid ${C.divider}`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: 16,
                cursor: "pointer",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="Your selfie"
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 64,
                    fontWeight: 800,
                    color: C.n400,
                  }}
                >
                  {initialsOf}
                </div>
              )}
              <div style={{ position: "relative", fontSize: 14, fontWeight: 600, color: previewUrl ? C.bg : C.text }}>
                {busy ? "Working…" : selfie || existingPhoto ? "Photo added — tap to retake" : "Tap to take a selfie"}
              </div>
            </div>
            <div style={{ fontSize: 12, color: C.n600 }}>
              Front camera, arm&apos;s length, whatever you&apos;re wearing right now. It only has to be
              recognizable.
            </div>
          </div>
        )}

        {step === 1 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Field label="Name — required">
              <input value={form.name} onChange={set("name")} placeholder="Sam Whitfield" style={inputStyle} />
            </Field>
            <Field label="Church or organization">
              <input value={form.church} onChange={set("church")} placeholder="Living Water Foursquare" style={inputStyle} />
            </Field>
            <Field label="Where you're from">
              <input value={form.city} onChange={set("city")} placeholder="Boise, ID" style={inputStyle} />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                fontSize: 13,
                lineHeight: 1.5,
                background: C.accent100,
                borderLeft: `2px solid ${C.accent}`,
                padding: "10px 12px",
              }}
            >
              At least one way to reach you. Phone is what most people will use.
            </div>
            <Field label="Mobile">
              <input value={form.phone} onChange={set("phone")} placeholder="(208) 555-0142" inputMode="tel" style={inputStyle} />
            </Field>
            <Field label="Email">
              <input value={form.email} onChange={set("email")} placeholder="sam@livingwater.com" inputMode="email" style={inputStyle} />
            </Field>
            <Field
              label="Here with your spouse?"
              help="Pick them from the list and you'll both show as a couple. Everyone still gets their own card and their own contact entry."
            >
              <select value={form.spouse} onChange={set("spouse")} style={{ ...inputStyle, appearance: "none" }}>
                <option value="">Just me</option>
                {attendees.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Instagram">
              <input value={form.ig} onChange={set("ig")} placeholder="@samwhitfield" style={inputStyle} />
            </Field>
          </div>
        )}

        {err && (
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: C.accent700,
              borderLeft: `2px solid ${C.accent}`,
              padding: "8px 12px",
              background: C.accent100,
            }}
          >
            {err}
          </div>
        )}
      </div>

      <div
        style={{
          borderTop: `2px solid ${C.divider}`,
          padding: "14px 20px 18px",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <button type="button" onClick={onNext} disabled={busy} style={{ ...primaryBtn, opacity: busy ? 0.7 : 1 }}>
          {busy && step === 2 ? "Saving…" : nextLabel}
        </button>
        <button
          type="button"
          onClick={onBack}
          style={{
            width: "100%",
            background: "transparent",
            color: C.n600,
            border: 0,
            padding: "2px 0",
            fontSize: 13,
            fontWeight: 600,
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          {backLabel}
        </button>
      </div>
    </div>
  );
}

function Field({ label, help, children }: { label: string; help?: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={uLabel}>{label}</span>
      {children}
      {help && <span style={{ fontSize: 12, color: C.n600 }}>{help}</span>}
    </label>
  );
}

// ===========================================================================
// App shell: header + scroll body + tab bar
// ===========================================================================
type Tab = "people" | "schedule" | "map" | "photos" | "me";

export function AppShell({
  tab,
  setTab,
  tabTitle,
  tabCount,
  children,
}: {
  tab: Tab;
  setTab: (t: Tab) => void;
  tabTitle: string;
  tabCount: string;
  children: React.ReactNode;
}) {
  const tabs: { key: Tab; label: string; Icon: typeof User }[] = [
    { key: "people", label: "People", Icon: User },
    { key: "schedule", label: "Schedule", Icon: Calendar },
    { key: "map", label: "Towns", Icon: MapPin },
    { key: "photos", label: "Photos", Icon: ImageIcon },
    { key: "me", label: "Me", Icon: CircleUser },
  ];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div
        style={{
          padding: "16px 20px 12px",
          borderBottom: `2px solid ${C.divider}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", fontWeight: 600, color: C.n600 }}>
            Pastor&apos;s Camp
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.015em" }}>{tabTitle}</div>
        </div>
        <div style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600, color: C.n600 }}>
          {tabCount}
        </div>
      </div>

      <div className="scr" style={{ flex: 1, overflowY: "auto" }}>
        {children}
      </div>

      <div style={{ borderTop: `2px solid ${C.divider}`, display: "flex", background: C.bg }}>
        {tabs.map(({ key, label, Icon }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              style={{
                flex: 1,
                background: "transparent",
                border: 0,
                borderTop: `4px solid ${active ? C.accent : "transparent"}`,
                padding: "10px 4px 12px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: active ? C.text : C.n500,
                cursor: "pointer",
              }}
            >
              <Icon size={20} strokeWidth={2} strokeLinecap="square" />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ===========================================================================
// People (Faces / List / Cards)
// ===========================================================================
type View = "grid" | "list" | "cards";

export function People({
  view,
  setView,
  query,
  setQuery,
  shown,
  total,
  deckPerson,
  deckIdx,
  onOpen,
  onNextCard,
  onPrevCard,
  onDownloadAll,
}: {
  view: View;
  setView: (v: View) => void;
  query: string;
  setQuery: (q: string) => void;
  shown: ClientPerson[];
  total: number;
  deckPerson: ClientPerson | null;
  deckIdx: number;
  onOpen: (id: string) => void;
  onNextCard: () => void;
  onPrevCard: () => void;
  onDownloadAll: () => void;
}) {
  const seg = (v: View, label: string, last?: boolean) => {
    const active = view === v;
    return (
      <button
        type="button"
        onClick={() => setView(v)}
        style={{
          flex: 1,
          background: active ? C.text : C.bg,
          color: active ? C.bg : C.n600,
          border: 0,
          borderRight: last ? 0 : `2px solid ${C.divider}`,
          padding: "11px 12px",
          fontSize: 11,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          fontWeight: 600,
          textAlign: "left",
          cursor: "pointer",
        }}
      >
        {label}
      </button>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", borderBottom: `2px solid ${C.divider}` }}>
        {seg("grid", "Faces")}
        {seg("list", "List")}
        {seg("cards", "Cards", true)}
      </div>

      <div style={{ padding: "12px 20px", borderBottom: `2px solid ${C.divider}` }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, church, city"
          style={{ ...inputStyle, padding: "10px 12px", fontSize: 15 }}
        />
      </div>

      {view === "grid" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 2, background: C.divider, padding: 2 }}>
          {shown.map((p) => (
            <div
              key={p.id}
              onClick={() => onOpen(p.id)}
              style={{
                background: C.surface,
                aspectRatio: "0.82",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                cursor: "pointer",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <Fill person={p} fontSize={30} thumb />
              {p.spouseId && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    background: C.accent,
                    color: C.bg,
                    fontSize: 10,
                    fontWeight: 800,
                    padding: "3px 6px",
                    lineHeight: 1,
                  }}
                >
                  &amp;
                </div>
              )}
              <div
                style={{
                  position: "relative",
                  background: C.bg,
                  borderTop: `2px solid ${C.divider}`,
                  padding: "6px 7px",
                  fontSize: 12,
                  fontWeight: 600,
                  lineHeight: 1.2,
                }}
              >
                {firstName(p.name)}
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "list" && (
        <div style={{ display: "flex", flexDirection: "column" }}>
          {shown.map((p) => (
            <div
              key={p.id}
              onClick={() => onOpen(p.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "12px 20px",
                borderBottom: `2px solid ${C.rule}`,
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  flex: "none",
                  border: `2px solid ${C.divider}`,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <Fill person={p} fontSize={16} thumb />
              </div>
              <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em" }}>{p.name}</div>
                <div
                  style={{
                    fontSize: 12,
                    color: C.n600,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {[p.church, p.city].filter(Boolean).join(" · ")}
                </div>
                {p.spouseName && (
                  <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600, color: C.accent700 }}>
                    Here with {p.spouseName}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "cards" && deckPerson && (
        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ border: `2px solid ${C.divider}`, background: C.input }}>
            <div style={{ position: "relative", aspectRatio: "1.1", borderBottom: `2px solid ${C.divider}` }}>
              <Fill person={deckPerson} fontSize={64} />
            </div>
            <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.015em" }}>{deckPerson.name}</div>
              {deckPerson.church && <div style={{ fontSize: 14 }}>{deckPerson.church}</div>}
              {deckPerson.city && (
                <div style={{ fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: C.n600, fontWeight: 600 }}>
                  {deckPerson.city}
                </div>
              )}
              {deckPerson.spouseName && (
                <div style={{ fontSize: 13, fontWeight: 600, color: C.accent700 }}>Here with {deckPerson.spouseName}</div>
              )}
            </div>
            <div style={{ display: "flex", borderTop: `2px solid ${C.divider}` }}>
              <button
                type="button"
                onClick={() => onOpen(deckPerson.id)}
                style={{ flex: 1, background: C.accent, color: C.bg, border: 0, padding: "13px 16px", fontSize: 14, fontWeight: 600, textAlign: "left", cursor: "pointer" }}
              >
                Open card
              </button>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button type="button" onClick={onPrevCard} style={outlineBtnSmall}>
              Back
            </button>
            <button type="button" onClick={onNextCard} style={outlineBtnSmall}>
              Next face
            </button>
            <div style={{ fontSize: 12, color: C.n600, fontWeight: 600 }}>
              {(deckIdx % Math.max(total, 1)) + 1} of {total}
            </div>
          </div>
        </div>
      )}

      <div style={{ padding: 20, borderTop: `2px solid ${C.divider}`, display: "flex", flexDirection: "column", gap: 10 }}>
        <button
          type="button"
          onClick={onDownloadAll}
          style={{ width: "100%", background: C.text, color: C.bg, border: 0, padding: "15px 18px", fontSize: 15, fontWeight: 600, textAlign: "left", cursor: "pointer" }}
        >
          Download everyone (.vcf)
        </button>
        <div style={{ fontSize: 12, color: C.n600 }}>
          One file, {total} contacts. Open it on your phone and your address book takes them all in at once.
        </div>
      </div>
    </div>
  );
}

const outlineBtnSmall: React.CSSProperties = {
  background: "transparent",
  border: `2px solid ${C.text}`,
  color: C.text,
  padding: "11px 16px",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};

// ===========================================================================
// Person card
// ===========================================================================
export function PersonCard({
  person,
  spouse,
  onBack,
  onOpenSpouse,
  onSave,
  onAdminEdit,
}: {
  person: ClientPerson;
  spouse: { id?: string; name: string } | null;
  onBack: () => void;
  onOpenSpouse: (id: string) => void;
  onSave: () => void;
  onAdminEdit?: () => void;
}) {
  const telHref = "tel:" + person.phone.replace(/[^\d+]/g, "");
  const smsHref = "sms:" + person.phone.replace(/[^\d+]/g, "");

  return (
    <div style={{ flex: 1, overflowY: "auto" }} className="scr">
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "10px 20px", borderBottom: `2px solid ${C.rule}` }}>
          <button
            type="button"
            onClick={onBack}
            style={{ background: "transparent", border: 0, color: C.accent700, fontSize: 13, fontWeight: 600, padding: 0, cursor: "pointer" }}
          >
            ← Back to everyone
          </button>
        </div>
        <div style={{ position: "relative", aspectRatio: "1", borderBottom: `2px solid ${C.divider}` }}>
          <Fill person={person} fontSize={88} />
        </div>
        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 8, borderBottom: `2px solid ${C.divider}` }}>
          <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.02em" }}>{person.name}</div>
          {person.church && <div style={{ fontSize: 15 }}>{person.church}</div>}
          {person.city && (
            <div style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, color: C.n600 }}>
              {person.city}
            </div>
          )}
        </div>

        {spouse && (
          <div
            onClick={() => spouse.id && onOpenSpouse(spouse.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "14px 20px",
              borderBottom: `2px solid ${C.divider}`,
              background: C.accent100,
              cursor: spouse.id ? "pointer" : "default",
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                flex: "none",
                background: C.bg,
                border: `2px solid ${C.divider}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                fontWeight: 800,
                color: C.n600,
              }}
            >
              {initials(spouse.name)}
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, color: C.n600 }}>
                Here together
              </div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>{spouse.name}</div>
            </div>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column" }}>
          {person.phone && <ContactRow label="Call" value={person.phone} href={telHref} />}
          {person.phone && <ContactRow label="Text" value={person.phone} href={smsHref} />}
          {person.email && <ContactRow label="Email" value={person.email} href={"mailto:" + person.email} small last={!person.instagram} />}
          {person.instagram && (
            <ContactRow
              label="Instagram"
              value={"@" + person.instagram}
              href={"https://instagram.com/" + person.instagram}
              last
            />
          )}
        </div>

        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
          <button type="button" onClick={onSave} style={primaryBtn}>
            Add to my contacts
          </button>
          <div style={{ fontSize: 12, color: C.n600 }}>Downloads a single contact card with the photo attached.</div>
          {onAdminEdit && (
            <button
              type="button"
              onClick={onAdminEdit}
              style={{
                width: "100%",
                background: "transparent",
                border: `2px solid ${C.text}`,
                color: C.text,
                padding: "13px 18px",
                fontSize: 15,
                fontWeight: 600,
                textAlign: "left",
                cursor: "pointer",
                marginTop: 4,
              }}
            >
              Edit this entry (admin)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ContactRow({
  label,
  value,
  href,
  small,
  last,
}: {
  label: string;
  value: string;
  href: string;
  small?: boolean;
  last?: boolean;
}) {
  return (
    <a
      href={href}
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
        padding: "15px 20px",
        minHeight: 44,
        borderBottom: `2px solid ${last ? C.divider : C.rule}`,
        color: C.text,
      }}
    >
      <span style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, color: C.n600 }}>
        {label}
      </span>
      <span
        style={{
          fontSize: small ? 14 : 16,
          fontWeight: 600,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </span>
    </a>
  );
}

// ===========================================================================
// Schedule
// ===========================================================================
export function Schedule({ days }: { days: ScheduleDay[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {days.map((d) => (
        <div key={d.day} style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              padding: "14px 20px",
              background: C.text,
              color: C.bg,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: 12,
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-0.01em" }}>{d.day}</div>
            <div style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, color: C.n400 }}>
              {d.date}
            </div>
          </div>
          {d.items.map((s, i) => (
            <div key={i} style={{ display: "flex", gap: 14, padding: "13px 20px", borderBottom: `2px solid ${C.rule}` }}>
              <div style={{ width: 66, flex: "none", fontSize: 12, fontWeight: 600, letterSpacing: "0.04em", color: C.n600, paddingTop: 2 }}>
                {s.time}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{s.title}</div>
                <div style={{ fontSize: 12, color: C.n600 }}>{s.where}</div>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ===========================================================================
// Photos wall
// ===========================================================================
export function Photos({ photos, onAdd }: { photos: WallPhoto[]; onAdd: () => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "16px 20px", borderBottom: `2px solid ${C.divider}`, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 14, lineHeight: 1.5 }}>
          Everything anyone shot this week, in one roll. Long-press to save a photo to your phone.
        </div>
        <button
          type="button"
          onClick={onAdd}
          style={{ alignSelf: "flex-start", background: C.accent, color: C.bg, border: 0, padding: "12px 16px", fontSize: 14, fontWeight: 600, textAlign: "left", cursor: "pointer" }}
        >
          Add photos
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, background: C.divider, padding: 2 }}>
        {photos.map((ph) => {
          const url = mediaUrl(ph.media);
          return (
            <div
              key={ph.id}
              style={{
                background: C.surface,
                aspectRatio: "1",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: 10,
                position: "relative",
                overflow: "hidden",
              }}
            >
              {url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={url} alt={"Photo by " + ph.by} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) contrast(1.04)" }} />
              )}
              <div style={{ position: "relative", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600, color: url ? C.bg : C.n600 }}>
                {ph.by}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ===========================================================================
// Me / Organizer
// ===========================================================================
function AdminPanel({
  unlocked,
  onUnlock,
  onSignOut,
}: {
  unlocked: boolean;
  onUnlock: (key: string) => void;
  onSignOut: () => void;
}) {
  const [key, setKey] = useState("");

  if (unlocked) {
    return (
      <div style={{ padding: 20, borderBottom: `2px solid ${C.divider}`, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>
          Admin editing is on — open anyone&apos;s card and use &ldquo;Edit this entry&rdquo;.
        </div>
        <button
          type="button"
          onClick={onSignOut}
          style={{ alignSelf: "flex-start", background: "transparent", border: `2px solid ${C.text}`, color: C.text, padding: "10px 14px", fontSize: 13, fontWeight: 600, textAlign: "left", cursor: "pointer" }}
        >
          Turn off admin editing
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: 20, borderBottom: `2px solid ${C.divider}`, display: "flex", flexDirection: "column", gap: 10 }}>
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
      <button
        type="button"
        onClick={() => onUnlock(key)}
        style={{ alignSelf: "flex-start", background: C.accent, color: C.bg, border: 0, padding: "12px 16px", fontSize: 14, fontWeight: 600, textAlign: "left", cursor: "pointer" }}
      >
        Unlock editing
      </button>
      <div style={{ fontSize: 12, color: C.n600 }}>
        Lets you edit or fix any camper&apos;s entry. The key is set on the server.
      </div>
    </div>
  );
}

export function Me({
  me,
  total,
  showAdmin,
  missing,
  onJoin,
  onEdit,
  onExport,
  onNudge,
  adminUnlocked,
  onAdminUnlock,
  onAdminSignOut,
}: {
  me: ClientPerson | null;
  total: number;
  showAdmin: boolean;
  missing: { name: string }[];
  onJoin: () => void;
  onEdit: () => void;
  onExport: () => void;
  onNudge: () => void;
  adminUnlocked: boolean;
  onAdminUnlock: (key: string) => void;
  onAdminSignOut: () => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {me ? (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", gap: 16, padding: 20, borderBottom: `2px solid ${C.divider}`, alignItems: "center" }}>
            <div style={{ width: 84, height: 84, flex: "none", border: `2px solid ${C.divider}`, position: "relative", overflow: "hidden" }}>
              <Fill person={me} fontSize={26} thumb />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.015em" }}>{me.name}</div>
              {me.church && <div style={{ fontSize: 14 }}>{me.church}</div>}
              {me.city && (
                <div style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, color: C.n600 }}>
                  {me.city}
                </div>
              )}
            </div>
          </div>
          <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10, borderBottom: `2px solid ${C.divider}` }}>
            <button
              type="button"
              onClick={onEdit}
              style={{ width: "100%", background: "transparent", border: `2px solid ${C.text}`, color: C.text, padding: "14px 18px", fontSize: 15, fontWeight: 600, textAlign: "left", cursor: "pointer" }}
            >
              Edit what people see
            </button>
            <div style={{ fontSize: 12, color: C.n600 }}>
              Your phone, email and Instagram are visible to all {total} campers.
            </div>
          </div>
        </div>
      ) : (
        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12, borderBottom: `2px solid ${C.divider}` }}>
          <div style={{ fontSize: 18, fontWeight: 800 }}>You&apos;re not in the directory yet</div>
          <div style={{ fontSize: 14, lineHeight: 1.5 }}>
            Forty people just met you this week. Give them a way to find you again.
          </div>
          <button type="button" onClick={onJoin} style={{ ...primaryBtn, padding: "15px 18px", fontSize: 15 }}>
            Add me to the directory
          </button>
        </div>
      )}

      {showAdmin && (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "14px 20px", background: C.text, color: C.bg, fontSize: 11, letterSpacing: "0.16em", textTransform: "uppercase", fontWeight: 600 }}>
            Organizer view
          </div>
          <AdminPanel unlocked={adminUnlocked} onUnlock={onAdminUnlock} onSignOut={onAdminSignOut} />
          <div style={{ display: "flex", borderBottom: `2px solid ${C.divider}` }}>
            <div style={{ flex: 1, padding: "16px 20px", borderRight: `2px solid ${C.divider}`, display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em" }}>{total}</div>
              <div style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, color: C.n600 }}>Joined</div>
            </div>
            <div style={{ flex: 1, padding: "16px 20px", display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em", color: C.accent }}>{missing.length}</div>
              <div style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, color: C.n600 }}>Still missing</div>
            </div>
          </div>
          {missing.map((m) => (
            <div key={m.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "13px 20px", borderBottom: `2px solid ${C.rule}` }}>
              <div style={{ fontSize: 15, fontWeight: 600 }}>{m.name}</div>
              <button
                type="button"
                onClick={onNudge}
                style={{ background: "transparent", border: 0, fontSize: 12, fontWeight: 600, color: C.accent700, cursor: "pointer", padding: 0 }}
              >
                Nudge
              </button>
            </div>
          ))}
          <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
            <button
              type="button"
              onClick={onExport}
              style={{ width: "100%", background: C.text, color: C.bg, border: 0, padding: "15px 18px", fontSize: 15, fontWeight: 600, textAlign: "left", cursor: "pointer" }}
            >
              Export the roster (.vcf)
            </button>
            <div style={{ fontSize: 12, color: C.n600 }}>
              The QR poster at the lodge door points here. Reprint it from the organizer email.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
