"use client";

import { ActivityHeader } from "@/components/ActivityHeader";
import { ClientOnly } from "@/components/ClientOnly";
import { PageContainer } from "@/components/PageContainer";
import FruitMerge from "@/components/puzzles/FruitMerge";

export default function Page() {
  return (
    <PageContainer className="gap-4">
      <ActivityHeader title="Fruit Merge" moduleId="fruit-merge" />
      <ClientOnly>
        <FruitMerge />
      </ClientOnly>
    </PageContainer>
  );
}
