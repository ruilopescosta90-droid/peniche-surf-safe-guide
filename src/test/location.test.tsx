import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useUserLocation } from "@/hooks/use-user-location";

afterEach(() => vi.unstubAllGlobals());

describe("user location", () => {
  it("does not ask for GPS on mount, only after a user action", () => {
    const watchPosition = vi.fn(() => 7);
    vi.stubGlobal("navigator", {
      geolocation: { watchPosition, clearWatch: vi.fn() },
    });
    const { result } = renderHook(() => useUserLocation());
    expect(result.current.status).toBe("idle");
    expect(watchPosition).not.toHaveBeenCalled();
    act(() => result.current.retry());
    expect(watchPosition).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("pending");
  });
});
