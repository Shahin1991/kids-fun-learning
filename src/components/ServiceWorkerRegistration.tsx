"use client";

import { useEffect } from "react";

/**
 * Registers the service worker and applies updates. A new worker is held back (the old one keeps serving its own
 * consistent cache) until the child is on the home screen or the app is in the background, so a reload never lands mid-game.
 */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const sw = navigator.serviceWorker;
    let reloading = false;
    const hadController = Boolean(sw.controller);
    const onControllerChange = () => {
      // The very first install also fires this; only reload when an older worker was replaced.
      if (!hadController || reloading) return;
      reloading = true;
      window.location.reload();
    };
    sw.addEventListener("controllerchange", onControllerChange);

    let pending: ServiceWorker | null = null;
    let poll: ReturnType<typeof setInterval> | undefined;
    const safeNow = () => window.location.pathname === "/" || document.visibilityState === "hidden";
    const apply = () => {
      if (!pending || !safeNow()) return;
      pending.postMessage("SKIP_WAITING");
      pending = null;
      clearInterval(poll);
    };
    const activate = (w: ServiceWorker | null) => {
      if (!w) return;
      pending = w;
      apply();
      if (pending) poll = setInterval(apply, 3000);
    };
    sw.register("/sw.js")
      .then((reg) => {
        if (reg.waiting && sw.controller) activate(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const next = reg.installing;
          next?.addEventListener("statechange", () => {
            if (next.state === "installed" && sw.controller) activate(next);
          });
        });
      })
      .catch(() => {});
    document.addEventListener("visibilitychange", apply);
    return () => {
      sw.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", apply);
      clearInterval(poll);
    };
  }, []);
  return null;
}
