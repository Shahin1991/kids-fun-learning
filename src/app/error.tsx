"use client";

import Link from "next/link";
import { useEffect } from "react";
import { FRIENDLY_BUTTON, FriendlyScreen } from "@/components/FriendlyScreen";

/** Catches a crash inside any page so one broken game doesn't blank the whole app. */
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <FriendlyScreen emoji="🧸💤" title="Oh no! Something went wrong.">
      <button type="button" onClick={() => retry()} className={FRIENDLY_BUTTON}>🔄 Try again</button>
      <Link href="/" className={FRIENDLY_BUTTON}>🏠 Pick another game</Link>
    </FriendlyScreen>
  );
}
