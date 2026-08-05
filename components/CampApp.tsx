"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import TownsMap from "./TownsMap";
import { Welcome, JoinFlow, PersonCard, AppShell, People, Schedule, Photos, Me } from "./screens";
import { resizeForUpload } from "@/lib/image";
import { ClientPerson, RosterResponse, ScheduleDay, WallPhoto, initials } from "./types";

type Screen = "welcome" | "join" | "app";
type Tab = "people" | "schedule" | "map" | "photos" | "me";
type View = "grid" | "list" | "cards";

interface FormState {
  name: string;
  church: string;
  city: string;
  phone: string;
  email: string;
  ig: string;
  spouse: string;
}

const EMPTY_FORM: FormState = { name: "", church: "", city: "", phone: "", email: "", ig: "", spouse: "" };

// Token references for the phone-shell chrome (the screens carry their own).
const C = {
  bg: "var(--color-bg)",
  text: "var(--color-text)",
  accent: "var(--color-accent)",
  divider: "var(--color-divider)",
  n600: "var(--color-neutral-600)",
};

export default function CampApp({ token }: { token: string }) {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [tab, setTab] = useState<Tab>("people");
  const [view, setView] = useState<View>("grid");
  const [personId, setPersonId] = useState<string | null>(null);
  const [deckIdx, setDeckIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState("");
  const [err, setErr] = useState("");
  const [toast, setToast] = useState("");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [selfie, setSelfie] = useState<{ full: string; thumb: string } | null>(null);
  const [editing, setEditing] = useState(false);
  const [editTargetId, setEditTargetId] = useState<string | null>(null);
  const [adminKey, setAdminKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [people, setPeople] = useState<ClientPerson[]>([]);
  const [schedule, setSchedule] = useState<ScheduleDay[]>([]);
  const [photos, setPhotos] = useState<WallPhoto[]>([]);
  const [missing, setMissing] = useState<{ name: string }[]>([]);
  const [meId, setMeId] = useState<string | null>(null);
  const [isOrganizer, setIsOrganizer] = useState(false);
  const [campMeta, setCampMeta] = useState<{ name: string; dateLabel: string }>({
    name: "Pastor's Camp",
    dateLabel: "",
  });

  const selfieInput = useRef<HTMLInputElement>(null);
  const wallInput = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();

  // Organizer view is behind a flag: the server's isOrganizer, or ?org=1 for demo.
  const orgFlag = useMemo(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("org") === "1";
  }, []);

  const flash = useCallback((msg: string) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  const loadRoster = useCallback(async () => {
    try {
      const res = await fetch(`/api/c/${token}/people`, { cache: "no-store" });
      if (!res.ok) return;
      const data: RosterResponse = await res.json();
      setPeople(data.people);
      setSchedule(data.schedule);
      setPhotos(data.photos);
      setMissing(data.missing);
      setMeId(data.meId);
      setIsOrganizer(data.isOrganizer);
      setCampMeta(data.camp);
    } catch {
      /* offline; keep whatever we have */
    }
  }, [token]);

  useEffect(() => {
    loadRoster();
  }, [loadRoster]);

  // Refresh the roster when the tab regains focus.
  useEffect(() => {
    const onFocus = () => loadRoster();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadRoster]);

  // Deep link: /c/<token>?app=1 opens straight into the directory (used by the
  // admin console's "Edit the directory" action), skipping the welcome screen.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("app") === "1" || p.get("browse") === "1") {
      setScreen("app");
      setTab("people");
    }
  }, []);

  // Remember an unlocked admin key for this camp on this device.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(`camp_admin_${token}`);
      if (saved) setAdminKey(saved);
    } catch {
      /* storage unavailable */
    }
  }, [token]);

  const unlockAdmin = useCallback(
    async (key: string) => {
      const trimmed = key.trim();
      if (!trimmed) return;
      try {
        const res = await fetch(`/api/c/${token}/admin/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: trimmed }),
        });
        if (res.ok) {
          setAdminKey(trimmed);
          try {
            window.localStorage.setItem(`camp_admin_${token}`, trimmed);
          } catch {
            /* ignore */
          }
          flash("Admin editing unlocked");
        } else {
          const data = await res.json().catch(() => ({}));
          flash(data.error || "Wrong admin key");
        }
      } catch {
        flash("Network error — try again");
      }
    },
    [token, flash]
  );

  const signOutAdmin = useCallback(() => {
    setAdminKey(null);
    try {
      window.localStorage.removeItem(`camp_admin_${token}`);
    } catch {
      /* ignore */
    }
    flash("Admin signed out");
  }, [token, flash]);

  // Person detail gets a real history entry so the mobile back button closes it.
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const st = e.state as { campPerson?: string } | null;
      setPersonId(st && st.campPerson ? st.campPerson : null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const openPerson = useCallback((id: string) => {
    setPersonId(id);
    const idx = 0;
    setDeckIdx(idx);
    try {
      window.history.pushState({ campPerson: id }, "");
    } catch {
      /* ignore */
    }
  }, []);

  const closePerson = useCallback(() => {
    // Prefer history.back so the URL/state stays consistent; fall back to state.
    if (window.history.state && (window.history.state as { campPerson?: string }).campPerson) {
      window.history.back();
    } else {
      setPersonId(null);
    }
  }, []);

  // ---- derived data --------------------------------------------------------
  const byId = useMemo(() => new Map(people.map((p) => [p.id, p])), [people]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return people;
    return people.filter((p) =>
      (p.name + " " + p.church + " " + p.city).toLowerCase().includes(q)
    );
  }, [people, query]);

  const total = people.length;
  const person = personId ? byId.get(personId) || null : null;
  const deckPerson = people.length ? people[deckIdx % people.length] : null;

  // Spouse picker lists everyone without a partner yet (mirrors the prototype).
  const attendeesForPicker = useMemo(
    () => people.filter((p) => !p.spouseId && p.id !== meId).map((p) => p.name),
    [people, meId]
  );

  const me = meId ? byId.get(meId) : null;
  const joined = !!me;
  const showAdmin = isOrganizer || orgFlag;
  // The record the join/edit form is currently pointed at (self or, for an
  // admin, anyone). Drives the "keep existing photo" behaviour.
  const editTarget = editTargetId ? byId.get(editTargetId) || null : null;
  const editingSelf = editTargetId !== null && editTargetId === meId;

  const townCount = useMemo(
    () => new Set(people.filter((p) => p.city).map((p) => p.city)).size,
    [people]
  );

  const tabTitles: Record<Tab, string> = {
    people: "Everyone",
    schedule: "This week",
    map: "Where we're from",
    photos: "The week in photos",
    me: "You",
  };
  const tabCounts: Record<Tab, string> = {
    people: `${total} campers`,
    schedule: `${schedule.length} days`,
    map: `${townCount} towns`,
    photos: `${photos.length} photos`,
    me: joined ? "In the directory" : "Not listed",
  };

  // ---- actions -------------------------------------------------------------
  const download = (url: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const downloadAll = () => {
    download(`/api/c/${token}/all-vcf`);
    flash(`${total} contacts downloaded`);
  };

  const savePerson = (p: ClientPerson) => {
    download(`/api/c/${token}/person/${p.id}/vcf`);
    flash("Contact card downloaded");
  };

  const startJoin = () => {
    setEditing(false);
    setEditTargetId(null);
    setForm(EMPTY_FORM);
    setSelfie(null);
    setStep(0);
    setErr("");
    setScreen("join");
  };

  const beginEdit = (p: ClientPerson) => {
    setEditing(true);
    setEditTargetId(p.id);
    setForm({
      name: p.name,
      church: p.church,
      city: p.city,
      phone: p.phone,
      email: p.email,
      ig: p.instagram ? "@" + p.instagram : "",
      spouse: p.spouseName || "",
    });
    setSelfie(null);
    setStep(0);
    setErr("");
    setScreen("join");
  };

  const startEdit = () => {
    if (!me) return startJoin();
    beginEdit(me);
  };

  const onSelfiePicked = async (file: File | undefined) => {
    if (!file) return;
    try {
      setBusy(true);
      const { full, thumb } = await resizeForUpload(file);
      setSelfie({ full, thumb });
    } catch {
      flash("Couldn't read that image — try another");
    } finally {
      setBusy(false);
    }
  };

  const onWallPicked = async (file: File | undefined) => {
    if (!file) return;
    try {
      setBusy(true);
      const { full } = await resizeForUpload(file);
      const res = await fetch(`/api/c/${token}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo: full }),
      });
      if (res.ok) {
        await loadRoster();
        flash("Photo added to the roll");
      } else {
        flash("Upload failed — try again");
      }
    } catch {
      flash("Upload failed — try again");
    } finally {
      setBusy(false);
    }
  };

  const submitJoin = async () => {
    const payload = {
      name: form.name.trim(),
      church: form.church.trim(),
      city: form.city.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      instagram: form.ig.trim(),
      spouse: form.spouse.trim(),
      photo: selfie?.full,
      photoThumb: selfie?.thumb,
    };
    setBusy(true);
    try {
      let res: Response;
      if (editing && editTargetId) {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        // Editing someone who isn't you requires the admin key.
        if (adminKey && !editingSelf) headers["x-admin-key"] = adminKey;
        res = await fetch(`/api/c/${token}/people/${editTargetId}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`/api/c/${token}/people`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErr(data.error || "Something went wrong — try again.");
        return;
      }
      const data = await res.json();
      if (!editing && data.id) setMeId(data.id);
      const target = editTargetId;
      await loadRoster();
      setScreen("app");
      setErr("");
      if (editing && !editingSelf && target) {
        // Admin edited another camper — drop back onto that person's card.
        setPersonId(target);
        flash("Entry updated");
      } else {
        setTab("me");
        setPersonId(null);
        setQuery("");
        flash(editing ? "Your card is updated" : "You're in the directory");
      }
    } catch {
      setErr("Network error — try again.");
    } finally {
      setBusy(false);
    }
  };

  // ---- join flow validation + navigation -----------------------------------
  const stepTitles = ["Your selfie", "Who you are", "How to reach you"];
  const stepTitle = stepTitles[step];
  const stepPct = Math.round(((step + 1) / 3) * 100);

  const nextStep = () => {
    const f = form;
    const hasPhoto = !!selfie || (editing && !!editTarget?.photo);
    if (step === 0 && !hasPhoto) {
      return setErr("A photo is required — it's the whole point.");
    }
    if (step === 1 && !f.name.trim()) {
      return setErr("We need your name.");
    }
    if (step === 2) {
      if (!hasPhoto) return setErr("A photo is required — it's the whole point.");
      if (!f.name.trim()) return setErr("We need your name.");
      if (!f.phone.trim() && !f.email.trim() && !f.ig.trim())
        return setErr("Add at least one way to reach you.");
      submitJoin();
      return;
    }
    setStep(step + 1);
    setErr("");
  };

  const backStep = () => {
    if (step === 0) {
      if (editing) {
        setScreen("app");
        // Admin cancelling an edit of someone else returns to their card.
        setPersonId(!editingSelf && editTargetId ? editTargetId : null);
      } else {
        setScreen(joined ? "app" : "welcome");
      }
      setErr("");
      return;
    }
    setStep(step - 1);
    setErr("");
  };

  // =========================================================================
  return (
    <div
      style={{
        minHeight: "100dvh",
        background: C.text,
        display: "flex",
        justifyContent: "center",
        alignItems: "stretch",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          minHeight: "100dvh",
          height: "100dvh",
          background: C.bg,
          color: C.text,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          position: "relative",
          boxShadow: "0 12px 32px rgba(45,43,43,0.5)",
        }}
      >
        {screen === "welcome" && <Welcome onJoin={startJoin} onBrowse={() => setScreen("app")} />}

        {screen === "join" && (
          <JoinFlow
            stepTitle={stepTitle}
            step={step}
            stepPct={stepPct}
            form={form}
            setForm={setForm}
            selfie={selfie}
            existingPhoto={editing ? editTarget?.photo || null : null}
            initialsOf={form.name ? initials(form.name) : "YOU"}
            attendees={attendeesForPicker}
            err={err}
            busy={busy}
            editing={editing}
            onPickSelfie={() => selfieInput.current?.click()}
            onNext={nextStep}
            onBack={backStep}
          />
        )}

        {screen === "app" && person && (
          <PersonCard
            person={person}
            spouse={person.spouseId ? byId.get(person.spouseId) || null : person.spouseName ? { name: person.spouseName } : null}
            onBack={closePerson}
            onOpenSpouse={(id) => openPerson(id)}
            onSave={() => savePerson(person)}
            onAdminEdit={adminKey ? () => beginEdit(person) : undefined}
          />
        )}

        {screen === "app" && !person && (
          <AppShell
            tab={tab}
            setTab={(t) => {
              setTab(t);
              setPersonId(null);
            }}
            tabTitle={tabTitles[tab]}
            tabCount={tabCounts[tab]}
          >
            {tab === "people" && (
              <People
                view={view}
                setView={setView}
                query={query}
                setQuery={setQuery}
                shown={filtered}
                total={total}
                deckPerson={deckPerson}
                deckIdx={deckIdx}
                onOpen={openPerson}
                onNextCard={() => setDeckIdx((i) => (i + 1) % Math.max(people.length, 1))}
                onPrevCard={() =>
                  setDeckIdx((i) => (i - 1 + people.length) % Math.max(people.length, 1))
                }
                onDownloadAll={downloadAll}
              />
            )}

            {tab === "schedule" && <Schedule days={schedule} />}

            {tab === "map" && (
              <div style={{ position: "relative", height: "100%" }}>
                <TownsMap people={people} onOpen={(id) => openPerson(id)} />
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 500,
                    background: C.bg,
                    borderTop: `2px solid ${C.divider}`,
                    padding: "9px 12px 16px",
                    fontSize: 11,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    color: C.n600,
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 10,
                    pointerEvents: "none",
                  }}
                >
                  <span>Tap a pin, then a name</span>
                  <span>{new Set(people.filter((p) => p.city).map((p) => p.city)).size} towns</span>
                </div>
              </div>
            )}

            {tab === "photos" && (
              <Photos
                photos={photos}
                onAdd={() => wallInput.current?.click()}
              />
            )}

            {tab === "me" && (
              <Me
                me={me || null}
                total={total}
                showAdmin={showAdmin}
                missing={missing}
                onJoin={startJoin}
                onEdit={startEdit}
                onExport={downloadAll}
                onNudge={() => flash("Nudge sent")}
                adminUnlocked={!!adminKey}
                onAdminUnlock={unlockAdmin}
                onAdminSignOut={signOutAdmin}
              />
            )}
          </AppShell>
        )}

        {toast && (
          <div
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              bottom: 88,
              background: C.text,
              color: C.bg,
              padding: "13px 16px",
              fontSize: 13,
              fontWeight: 600,
              boxShadow: "0 12px 32px rgba(45,43,43,0.4)",
              zIndex: 1000,
            }}
          >
            {toast}
          </div>
        )}

        {/* Hidden capture inputs */}
        <input
          ref={selfieInput}
          type="file"
          accept="image/*"
          capture="user"
          style={{ display: "none" }}
          onChange={(e) => onSelfiePicked(e.target.files?.[0])}
        />
        <input
          ref={wallInput}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: "none" }}
          onChange={(e) => {
            onWallPicked(e.target.files?.[0]);
            e.currentTarget.value = "";
          }}
        />
      </div>
    </div>
  );
}
