"use client";

import { ActivityHeader } from "@/components/ActivityHeader";
import { ClientOnly } from "@/components/ClientOnly";
import { PageContainer } from "@/components/PageContainer";
import ColorBlocks from "@/components/puzzles/ColorBlocks";

export default function Page() {
  return (
    <PageContainer className="gap-4">
      <ActivityHeader title="Colour Blocks" moduleId="color-blocks" />
      <ClientOnly>
        <ColorBlocks />
      </ClientOnly>
    </PageContainer>
  );
}
