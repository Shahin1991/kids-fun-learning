"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { canPromptInstall, isIos, isStandalone, onInstallChange, promptInstall } from "@/lib/diagnostics/install";
import { clearVitals, formatVital, readVitals, VITAL_INFO, VITAL_ORDER, type VitalsStore } from "@/lib/diagnostics/vitals";

/** Parent-only: put the app on the home screen. */
export function InstallCard() {
  const [state, setState] = useState<{ installed: boolean; canPrompt: boolean; ios: boolean } | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const read = () => setState({ installed: isStandalone(), canPrompt: canPromptInstall(), ios: isIos() });
    read();
    return onInstallChange(read);
  }, []);

  if (!state) return null;
  return (
    <Card>
      <h2 className="mb-2 text-2xl font-bold">Install the app</h2>
      {state.installed ? (
        <p className="text-sm">✅ Kids Learning Hub is installed on this device and works offline.</p>
      ) : state.canPrompt ? (
        <>
          <p className="mb-2 text-sm">Add Kids Learning Hub to the home screen so your child can open it like any other app, even without internet.</p>
          <Button
            onClick={async () => {
              const r = await promptInstall();
              setMsg(r === "accepted" ? "Installing…" : "");
            }}
          >
            📲 Install
          </Button>
          <span role="status" className="ml-2 text-sm">{msg}</span>
        </>
      ) : state.ios ? (
        <ol className="list-decimal pl-6 text-sm">
          <li>Tap the <strong>Share</strong> button (the square with an arrow) in Safari.</li>
          <li>Choose <strong>Add to Home Screen</strong>.</li>
          <li>Tap <strong>Add</strong>.</li>
        </ol>
      ) : (
        <p className="text-sm">Use your browser&apos;s menu and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>. If the option is missing, this browser may not support installing.</p>
      )}
    </Card>
  );
}

const RATING_STYLE = { good: "✅", "needs-improvement": "⚠️", poor: "❌" } as const;

/** Parent-only: how fast the app has been on this device. Stays on the device. */
export function VitalsCard() {
  const [vitals, setVitals] = useState<VitalsStore | null>(null);
  useEffect(() => {
    const load = () => setVitals(readVitals());
    load();
  }, []);
  if (!vitals) return null;
  const shown = VITAL_ORDER.filter((n) => vitals[n]);
  return (
    <Card>
      <h2 className="mb-2 text-2xl font-bold">App speed on this device</h2>
      {shown.length === 0 ? (
        <p className="text-sm">Nothing measured yet. Play for a bit and come back. Numbers stay on this device.</p>
      ) : (
        <>
          <ul className="flex flex-col gap-1 text-sm">
            {shown.map((n) => {
              const v = vitals[n]!;
              return (
                <li key={n} className="flex flex-wrap items-center gap-x-2">
                  <span aria-label={v.rating}>{RATING_STYLE[v.rating]}</span>
                  <span className="font-bold">{VITAL_INFO[n].label}</span>
                  <span>{formatVital(n, v.value)}</span>
                  <span className="opacity-70">(good: {VITAL_INFO[n].good})</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs opacity-70">The latest reading of each. These are measured on this device only and never sent anywhere.</p>
          <Button variant="ghost" className="mt-2" onClick={() => { clearVitals(); setVitals({}); }}>Clear</Button>
        </>
      )}
    </Card>
  );
}
