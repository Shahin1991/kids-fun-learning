"use client";

import Link from "next/link";
import type { LearningModule } from "@/data/modules";
import { ModuleIcon } from "./ModuleIcon";
import { ProgressStars } from "./ProgressStars";
import { TapBounce } from "./TapBounce";

/** `note` is a small line under the title, e.g. the age band in "Play Together". */
export function ModuleCard({ module: m, note }: { module: LearningModule; note?: string }) {
  return (
    <TapBounce className="h-full">
      <Link
        href={m.route}
        className="flex h-full min-h-touch flex-col items-center gap-1 rounded-3xl bg-surface p-4 text-center shadow-md"
        style={{ borderBottom: `8px solid var(--color-${m.colorToken})` }}
      >
        <ModuleIcon module={m} size={92} />
        <span className="text-2xl font-bold">{m.title}</span>
        {note && <span className="text-sm font-bold text-muted">{note}</span>}
        {m.placeholder ? <span className="text-sm opacity-60">Coming soon</span> : <ProgressStars moduleId={m.id} hideZero />}
      </Link>
    </TapBounce>
  );
}
