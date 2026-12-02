"use client";

import { useEffect } from "react";

/** Last resort when the root layout itself fails. It replaces the layout, so it brings its own <html>, <body> and inline styles. */
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const button = { minHeight: 80, padding: "0 32px", borderRadius: 24, border: 0, background: "#3b82f6", color: "#fff", fontSize: 24, fontWeight: 700 } as const;
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>
        <main style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, padding: 24, textAlign: "center" }}>
          <span style={{ fontSize: 96 }} aria-hidden>🧸💤</span>
          <h1 style={{ fontSize: 30 }}>Oh no! Something went wrong.</h1>
          <button type="button" onClick={() => retry()} style={button}>🔄 Try again</button>
        </main>
      </body>
    </html>
  );
}
