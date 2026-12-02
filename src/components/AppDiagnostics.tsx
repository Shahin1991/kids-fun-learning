"use client";

import { useReportWebVitals } from "next/web-vitals";
import { useEffect } from "react";
import { captureInstallPrompt } from "@/lib/diagnostics/install";
import { recordVital } from "@/lib/diagnostics/vitals";

/** Renders nothing: keeps Web Vitals on this device and catches the browser's install prompt for the parent area. */
export function AppDiagnostics() {
  useReportWebVitals((m) => recordVital(m.name, m.value, m.rating));
  useEffect(() => captureInstallPrompt(), []);
  return null;
}
