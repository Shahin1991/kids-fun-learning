import type { Metadata } from "next";

export const metadata: Metadata = { title: "Archery", description: "Draw the bow, beat the wind, hit the gold" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
