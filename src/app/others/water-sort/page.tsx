"use client";

import { ActivityHeader } from "@/components/ActivityHeader";
import { ClientOnly } from "@/components/ClientOnly";
import { PageContainer } from "@/components/PageContainer";
import { SortGame } from "@/components/puzzles/SortGame";

export default function Page() {
  return (
    <PageContainer className="gap-4">
      <ActivityHeader title="Water Sort" moduleId="water-sort" />
      <ClientOnly>
        <SortGame moduleId="water-sort" skin="water" />
      </ClientOnly>
    </PageContainer>
  );
}
