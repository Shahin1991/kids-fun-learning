/** Web Vitals kept on this device only (never sent anywhere), so a parent can see how well the app runs on it. */
export const VITALS_KEY = "kids-hub-vitals";

export type VitalName = "LCP" | "CLS" | "INP" | "FCP" | "TTFB";
export interface VitalReading {
  value: number;
  rating: "good" | "needs-improvement" | "poor";
  at: number;
}
export type VitalsStore = Partial<Record<VitalName, VitalReading>>;

const NAMES: VitalName[] = ["LCP", "CLS", "INP", "FCP", "TTFB"];

/** Thresholds are web.dev's "good" limits, so the app shows them beside each number. */
export const VITAL_INFO: Record<VitalName, { label: string; good: string; unit: "ms" | "" }> = {
  LCP: { label: "Main content shown", good: "2.5 s or less", unit: "ms" },
  INP: { label: "Response to a tap", good: "200 ms or less", unit: "ms" },
  CLS: { label: "Layout jumping", good: "0.1 or less", unit: "" },
  FCP: { label: "First paint", good: "1.8 s or less", unit: "ms" },
  TTFB: { label: "Server reply", good: "0.8 s or less", unit: "ms" },
};

export const VITAL_ORDER = NAMES;

export function readVitals(): VitalsStore {
  try {
    return JSON.parse(localStorage.getItem(VITALS_KEY) ?? "{}") as VitalsStore;
  } catch {
    return {};
  }
}

export function recordVital(name: string, value: number, rating: string) {
  if (!(NAMES as string[]).includes(name)) return;
  try {
    const store = readVitals();
    store[name as VitalName] = { value, rating: rating as VitalReading["rating"], at: Date.now() };
    localStorage.setItem(VITALS_KEY, JSON.stringify(store));
  } catch {
    // Private browsing can block storage; the readout is optional.
  }
}

export const clearVitals = () => {
  try {
    localStorage.removeItem(VITALS_KEY);
  } catch {
    // ignore
  }
};

export function formatVital(name: VitalName, value: number): string {
  if (name === "CLS") return value.toFixed(3);
  return value >= 1000 ? `${(value / 1000).toFixed(2)} s` : `${Math.round(value)} ms`;
}
