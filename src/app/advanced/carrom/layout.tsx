import type { Metadata } from "next";

export const metadata: Metadata = { title: "Carrom", description: "Flick the striker and pocket the coins" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
