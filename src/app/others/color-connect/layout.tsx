import type { Metadata } from "next";

export const metadata: Metadata = { title: "Colour Connect", description: "Join each pair of dots without crossing lines" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
