"use client";

import { ActivityHeader } from "@/components/ActivityHeader";
import { ClientOnly } from "@/components/ClientOnly";
import { PageContainer } from "@/components/PageContainer";
import ColorConnect from "@/components/puzzles/ColorConnect";

export default function Page() {
  return (
    <PageContainer className="gap-4">
      <ActivityHeader title="Colour Connect" moduleId="color-connect" />
      <ClientOnly>
        <ColorConnect />
      </ClientOnly>
    </PageContainer>
  );
}
