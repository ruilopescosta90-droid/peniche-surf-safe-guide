import { useCallback, useEffect, useRef, useState } from "react";

import type { LatLon } from "@/lib/surf";

export type LocationStatus = "pending" | "granted" | "denied" | "unavailable";

/** Asks for the phone's GPS on mount and keeps following the position. */
export function useUserLocation() {
  const [position, setPosition] = useState<LatLon | null>(null);
  const [status, setStatus] = useState<LocationStatus>("pending");
  const watchId = useRef<number | null>(null);

  const start = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("unavailable");
      return;
    }
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    setStatus((s) => (s === "granted" ? s : "pending"));
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setStatus("granted");
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable"),
      { enableHighAccuracy: true, maximumAge: 30_000, timeout: 20_000 },
    );
  }, []);

  useEffect(() => {
    start();
    return () => {
      if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    };
  }, [start]);

  return { position, status, retry: start };
}
