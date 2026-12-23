import { useEffect, useSyncExternalStore } from "react";
import { useSdk } from "@get-bb/plugin-sdk/app";

type Sdk = ReturnType<typeof useSdk>;
type Usage = Awaited<ReturnType<Sdk["system"]["usageLimits"]>>;
export type Window = { label: string; limit: string; used: number; resetsAt: string | null };
export type Service = { id: string; name: string; windows: Window[] };

/** Services to show. Ones that are signed out or turned off drop out by themselves. model: which limits to show when a service has separate ones per model */
export const SERVICES: { id: string; name: string; model?: string }[] = [
  { id: "claude-code", name: "Claude Code" },
  { id: "acp-antigravity", name: "Antigravity", model: "Gemini" },
  { id: "codex", name: "ChatGPT" },
];
const WINDOWS = [
  { kind: "five-hour", label: "5h", limit: "5-hour limit" },
  { kind: "weekly", label: "7d", limit: "Weekly limit" },
];
const REFRESH_MS = 60_000;
const CACHE_KEY = "chat-quota";

/** Picks what the display needs from bb's response. previous: what is shown now */
function toServices(usage: Usage, previous: Service[]): Service[] {
  return SERVICES.flatMap(({ id, name, model }) => {
    const result = usage[id];
    // When a single service fails to load, keep showing its last values that have not reset yet
    if (result?.status === "error") {
      const windows = previous.find((service) => service.id === id)?.windows.filter((w) => Date.parse(w.resetsAt ?? "") > Date.now());
      return windows?.length ? [{ id, name, windows }] : [];
    }
    if (result?.status !== "ok") return [];
    const windows = WINDOWS.flatMap(({ kind, label, limit }) => {
      const found = result.windows.find((w) => w.kind === kind && w.model === model);
      return found ? [{ label, limit, used: Math.round(found.usedPercent), resetsAt: found.resetsAt }] : [];
    });
    // The ChatGPT Free plan has a single 30-day limit. bb does not report its length (custom), so it is named here
    const monthly = result.planLabel === "Free" && result.windows.find((w) => w.kind === "custom");
    if (monthly) windows.push({ label: "30d", limit: "Usage limits", used: Math.round(monthly.usedPercent), resetsAt: monthly.resetsAt });
    return windows.length ? [{ id, name, windows }] : [];
  });
}

// All prompt boxes (split view, switching threads) share one set of values and one request.
// A request takes a few seconds, so the last values are shown first on startup.
let services = readCache();
let loadedAt = 0;
let loading = false;
const listeners = new Set<() => void>();

function readCache(): Service[] {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

async function load(sdk: Sdk) {
  if (loading || document.hidden || Date.now() - loadedAt < REFRESH_MS) return;
  loading = true;
  try {
    services = toServices(await sdk.system.usageLimits(), services);
    localStorage.setItem(CACHE_KEY, JSON.stringify(services));
  } catch {
    // If the whole request fails, keep the last values and try again next time
  } finally {
    loading = false;
    loadedAt = Date.now();
    listeners.forEach((notify) => notify());
  }
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => void listeners.delete(notify);
}

/** Usage per service, read once a minute and only while the window is visible */
export function useUsage() {
  const sdk = useSdk();
  useEffect(() => {
    const refresh = () => void load(sdk);
    refresh();
    // load() keeps the pace, so checking more often still reads once a minute
    const timer = window.setInterval(refresh, REFRESH_MS / 4);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [sdk]);
  return useSyncExternalStore(subscribe, () => services);
}
