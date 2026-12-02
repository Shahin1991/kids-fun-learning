import type { Metadata } from "next";

export const metadata: Metadata = { title: "Peg Drop", description: "Drop balls through the pegs and add up the cups" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
