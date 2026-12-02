import type { Metadata } from "next";

export const metadata: Metadata = { title: "Alphabet", description: "Letters with example words" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
