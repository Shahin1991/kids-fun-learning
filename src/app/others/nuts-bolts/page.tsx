"use client";

import { ActivityHeader } from "@/components/ActivityHeader";
import { ClientOnly } from "@/components/ClientOnly";
import { PageContainer } from "@/components/PageContainer";
import { SortGame } from "@/components/puzzles/SortGame";

export default function Page() {
  return (
    <PageContainer className="gap-4">
      <ActivityHeader title="Nuts & Bolts" moduleId="nuts-bolts" />
      <ClientOnly>
        <SortGame moduleId="nuts-bolts" skin="nuts" />
      </ClientOnly>
    </PageContainer>
  );
}
