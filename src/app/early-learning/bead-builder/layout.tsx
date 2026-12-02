import type { Metadata } from "next";

export const metadata: Metadata = { title: "Bead Builder", description: "Thread beads in a pattern to make a necklace" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
