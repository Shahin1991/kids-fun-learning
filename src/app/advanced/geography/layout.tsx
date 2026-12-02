import type { Metadata } from "next";

export const metadata: Metadata = { title: "Geography", description: "Flags, countries and continents" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
