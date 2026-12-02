import type { Metadata } from "next";

export const metadata: Metadata = { title: "Numbers", description: "Count and add" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
