import type { Metadata } from "next";

export const metadata: Metadata = { title: "Magna Tiles", description: "Snap magnetic tiles into houses, towers and more" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
