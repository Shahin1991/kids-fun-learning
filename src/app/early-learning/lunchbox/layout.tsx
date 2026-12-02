import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Lunchbox", description: "Pack a balanced lunch from every food group" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
