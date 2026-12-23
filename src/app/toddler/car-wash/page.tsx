"use client";

import { useRouter } from "next/navigation";
import { HoldToExitButton } from "@/components/HoldToExitButton";
import { ProgressStars } from "@/components/ProgressStars";
import { SoundToggle } from "@/components/SoundToggle";
import { SpeakTitle } from "@/components/SpeakTitle";
import { ClientOnly } from "@/components/ClientOnly";
import { PageContainer } from "@/components/PageContainer";
import CarWash from "@/components/car-wash/CarWash";

export default function CarWashPage() {
  const router = useRouter();
  return (
    <PageContainer className="h-dvh !gap-3 !p-3">
      {/* Hold-to-leave instead of the plain home link, so a toddler can't exit mid-wash by accident. */}
      <header className="flex shrink-0 items-center justify-between gap-2 sm:gap-3">
        <HoldToExitButton onExit={() => router.push("/")} />
        <SpeakTitle title="Car Wash" />
        <ProgressStars moduleId="car-wash" />
        <SoundToggle />
      </header>
      <ClientOnly>
        <CarWash />
      </ClientOnly>
    </PageContainer>
  );
}
