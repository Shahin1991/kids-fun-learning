import type { Metadata } from "next";

export const metadata: Metadata = { title: "Word Builder", description: "Spell little words letter by letter" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
