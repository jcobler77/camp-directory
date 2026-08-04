"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { ClientPerson } from "./types";

interface Town {
  city: string;
  lat: number;
  lng: number;
  names: { id: string; name: string }[];
}

function groupTowns(people: ClientPerson[]): Town[] {
  const map = new Map<string, Town>();
  for (const p of people) {
    if (p.lat == null || p.lng == null) continue;
    const key = p.city || `${p.lat},${p.lng}`;
    const t = map.get(key);
    if (t) t.names.push({ id: p.id, name: p.name });
    else map.set(key, { city: p.city || "—", lat: p.lat, lng: p.lng, names: [{ id: p.id, name: p.name }] });
  }
  return [...map.values()];
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

export default function TownsMap({
  people,
  onOpen,
}: {
  people: ClientPerson[];
  onOpen: (id: string) => void;
}) {
  const elRef = useRef<HTMLDivElement>(null);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;
    const el = elRef.current;
    if (!el) return;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !el) return;

      const towns = groupTowns(people);

      map = L.map(el, {
        zoomControl: true,
        attributionControl: true,
        scrollWheelZoom: true,
        tap: true,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        // OpenStreetMap attribution is a license requirement — keep it.
        attribution: "© OpenStreetMap contributors",
        maxZoom: 18,
      }).addTo(map);

      if (towns.length) {
        const bounds = L.latLngBounds(towns.map((t) => [t.lat, t.lng] as [number, number]));
        map.fitBounds(bounds, { padding: [42, 42] });
        map.setMinZoom(Math.max(3, map.getZoom() - 2));
      } else {
        map.setView([44.5, -114], 5);
      }

      towns.forEach((t) => {
        const n = t.names.length;
        const size = n > 2 ? 40 : n > 1 ? 34 : 28;
        const marker = L.marker([t.lat, t.lng], {
          icon: L.divIcon({
            className: "",
            html:
              '<div class="pin" style="width:' +
              size +
              "px;height:" +
              size +
              "px;font-size:" +
              (n > 2 ? 15 : 12) +
              'px">' +
              n +
              "</div>",
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2],
          }),
          title: t.city,
        }).addTo(map!);

        const html =
          '<div class="pop-h"><div class="pop-city">' +
          esc(t.city) +
          '</div><div class="pop-n">' +
          (n === 1 ? "1 camper" : n + " campers") +
          "</div></div>" +
          t.names
            .map(
              (person) =>
                '<button type="button" class="pop-p" data-id="' +
                esc(person.id) +
                '">' +
                esc(person.name) +
                "</button>"
            )
            .join("");
        marker.bindPopup(html, { closeButton: true, offset: [0, -size / 2 + 4] });
        marker.on("click", () => map!.panTo([t.lat, t.lng], { animate: true }));
      });
    })();

    // Delegated click: tapping a name in a popup opens that person's card.
    const handler = (e: Event) => {
      const target = (e.target as HTMLElement)?.closest?.(".pop-p") as HTMLElement | null;
      if (!target) return;
      const id = target.dataset.id;
      if (id) onOpenRef.current(id);
    };
    el.addEventListener("click", handler);

    return () => {
      cancelled = true;
      el.removeEventListener("click", handler);
      if (map) map.remove();
    };
  }, [people]);

  return <div ref={elRef} style={{ position: "absolute", inset: 0, background: "var(--color-bg)" }} />;
}
