// Browser-only: imports Leaflet, so load this module with React.lazy behind <ClientOnly>.
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";

import { isPinExpanded } from "@/lib/map-pins";
import type { LatLon } from "@/lib/surf";

export type PinTone = "ideal" | "medio" | "dificil" | "none";

export interface MapBeach extends LatLon {
  id: string;
  /** Accessible name of the pin, in the visitor's language. */
  title: string;
  /** Short visible state word for the selected activity. */
  label: string;
  /** Activity glyph shown before the word in the expanded pin. */
  glyph: string;
  /** Distinct verdict glyph for the compact pin; never colour alone. */
  stateGlyph: string;
  tone: PinTone;
}

interface Props {
  beaches: MapBeach[];
  selectedId: string | null;
  user: LatLon | null;
  /** Changes each time the map should centre on the user. */
  recenterTick: number;
  onSelect: (id: string) => void;
  mapLabel: string;
  userLabel: string;
}

// Opening view includes all 16 beaches on a phone, including Belgas and
// Pico da Mota to the north-east, without shrinking the compact pins.
const CENTER: L.LatLngTuple = [39.3665, -9.3225];
const INITIAL_ZOOM = 11.75;
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) =>
    char === "&"
      ? "&amp;"
      : char === "<"
        ? "&lt;"
        : char === ">"
          ? "&gt;"
          : char === '"'
            ? "&quot;"
            : "&#39;",
  );
}

function pinIcon(beach: MapBeach, selected: boolean, zoom: number): L.DivIcon {
  const expanded = isPinExpanded(zoom, selected);
  // Compact pins keep a 40px invisible touch target around a small visible
  // marker. Expanded pins are centred on the beach so they do not jump when
  // crossing the zoom threshold.
  const width = expanded ? Math.min(118, Math.max(78, beach.label.length * 8 + 34)) : 40;
  const height = expanded ? 38 : 40;
  const content = expanded
    ? `<span aria-hidden="true">${escapeHtml(beach.glyph)}</span><span>${escapeHtml(beach.label)}</span>`
    : `<span aria-hidden="true">${escapeHtml(beach.stateGlyph)}</span>`;
  return L.divIcon({
    className: "",
    iconSize: [width, height],
    iconAnchor: [width / 2, height / 2],
    html: `<span class="beach-pin-touch"><span class="beach-pin" data-rating="${beach.tone}" data-selected="${selected}" data-expanded="${expanded}">${content}</span></span>`,
  });
}

export default function BeachMap({
  beaches,
  selectedId,
  user,
  recenterTick,
  onSelect,
  mapLabel,
  userLabel,
}: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef(new Map<string, L.Marker>());
  const userMarker = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const userRef = useRef(user);
  userRef.current = user;
  const [zoom, setZoom] = useState(INITIAL_ZOOM);

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, {
      center: CENTER,
      zoom: INITIAL_ZOOM,
      zoomSnap: 0.25,
      zoomControl: false,
      attributionControl: false,
    });
    L.control.zoom({ position: "bottomleft" }).addTo(m);
    // Bottom-left keeps attribution clear of the Lista/Perto de mim buttons.
    L.control.attribution({ position: "bottomleft", prefix: "Leaflet" }).addTo(m);
    m.on("zoomend", () => setZoom(m.getZoom()));
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors",
    }).addTo(m);
    map.current = m;
    const created = markers.current;
    return () => {
      m.remove();
      map.current = null;
      created.clear();
      userMarker.current = null;
    };
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    for (const beach of beaches) {
      const selected = beach.id === selectedId;
      const title = beach.title;
      let marker = markers.current.get(beach.id);
      if (!marker) {
        marker = L.marker([beach.lat, beach.lon], { title, alt: title, keyboard: true });
        marker.on("click", () => onSelectRef.current(beach.id));
        marker.addTo(m);
        markers.current.set(beach.id, marker);
      }
      marker.setIcon(pinIcon(beach, selected, zoom));
      marker.setZIndexOffset(selected ? 1000 : 0);
      const node = marker.getElement();
      if (node) {
        node.setAttribute("title", title);
        node.setAttribute("aria-label", title);
      }
    }
  }, [beaches, selectedId, zoom]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (!user) {
      userMarker.current?.remove();
      userMarker.current = null;
      return;
    }
    if (!userMarker.current) {
      userMarker.current = L.marker([user.lat, user.lon], {
        title: userLabel,
        alt: userLabel,
        interactive: false,
        zIndexOffset: 500,
        icon: L.divIcon({
          className: "",
          iconSize: [22, 22],
          iconAnchor: [11, 11],
          html: '<span class="user-dot"></span>',
        }),
      }).addTo(m);
    } else {
      userMarker.current.setLatLng([user.lat, user.lon]);
    }
    userMarker.current.getElement()?.setAttribute("title", userLabel);
  }, [user, userLabel]);

  useEffect(() => {
    const m = map.current;
    const u = userRef.current;
    if (!m || !u || recenterTick === 0) return;
    m.flyTo([u.lat, u.lon], Math.max(m.getZoom(), 14), { duration: 0.6 });
  }, [recenterTick]);

  return <div ref={el} className="h-full w-full" aria-label={mapLabel} />;
}
