// Browser-only: imports Leaflet, so load this module with React.lazy behind <ClientOnly>.
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

import type { LatLon, Rating } from "@/lib/surf";

export interface MapBeach extends LatLon {
  id: string;
  /** Accessible name of the pin, in the visitor's language. */
  title: string;
  rating: Rating | null;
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

const CENTER: L.LatLngTuple = [39.365, -9.355];
const GLYPH: Record<Rating, string> = { Ideal: "✓", Médio: "~", Difícil: "!" };
const KEY: Record<Rating, string> = { Ideal: "ideal", Médio: "medio", Difícil: "dificil" };

function pinIcon(beach: MapBeach, selected: boolean): L.DivIcon {
  const size = selected ? 48 : 38;
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    html: `<span class="beach-pin" data-rating="${beach.rating ? KEY[beach.rating] : "none"}" data-selected="${selected}"><span>${beach.rating ? GLYPH[beach.rating] : "·"}</span></span>`,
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

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { center: CENTER, zoom: 12, zoomControl: false });
    L.control.zoom({ position: "bottomleft" }).addTo(m);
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
      marker.setIcon(pinIcon(beach, selected));
      marker.setZIndexOffset(selected ? 1000 : 0);
      const node = marker.getElement();
      if (node) {
        node.setAttribute("title", title);
        node.setAttribute("aria-label", title);
      }
    }
  }, [beaches, selectedId]);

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
