"use client";

import { useRouter } from "next/navigation";
import { HoldToExitButton } from "@/components/HoldToExitButton";
import { ProgressStars } from "@/components/ProgressStars";
import { SoundToggle } from "@/components/SoundToggle";
import { SpeakTitle } from "@/components/SpeakTitle";
import { ClientOnly } from "@/components/ClientOnly";
import CarWash from "@/components/car-wash/CarWash";

export default function CarWashPage() {
  const router = useRouter();
  return (
    // The scene fills the whole screen; the controls float over it
    <main className="relative h-dvh w-full overflow-hidden">
      {/* Hold-to-leave instead of the plain home link, so a toddler can't exit mid-wash by accident. */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 p-1.5 sm:gap-3 [&_h1_button]:bg-surface [&_h1_button]:px-3 [&_h1_button]:shadow [&>*]:pointer-events-auto [&>h1]:pointer-events-none [&_h1_button]:pointer-events-auto">
        <HoldToExitButton onExit={() => router.push("/")} />
        <SpeakTitle title="Car Wash" />
        <ProgressStars moduleId="car-wash" />
        <SoundToggle />
      </header>
      <ClientOnly>
        <CarWash />
      </ClientOnly>
    </main>
  );
}
