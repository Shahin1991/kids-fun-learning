import type { ReactNode } from "react";

/** Full-screen, calm message for a child: a big picture, one short line and big buttons. Used by the 404 and error pages. */
export function FriendlyScreen({ emoji, title, children }: { emoji: string; title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-background p-6 text-center text-foreground">
      <span className="text-8xl" aria-hidden>{emoji}</span>
      <h1 className="text-3xl font-extrabold">{title}</h1>
      <div className="flex flex-wrap items-center justify-center gap-3">{children}</div>
    </main>
  );
}

export const FRIENDLY_BUTTON = "flex min-h-touch items-center rounded-3xl bg-kid-blue px-8 text-2xl font-bold text-white shadow-md active:scale-95";
