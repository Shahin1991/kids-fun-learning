import type { Metadata } from "next";

export const metadata: Metadata = { title: "Measure It", description: "Measure with blocks and a ruler, then fill jugs with cups" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
