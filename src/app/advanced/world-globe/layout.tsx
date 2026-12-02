import type { Metadata } from "next";

export const metadata: Metadata = { title: "World Globe", description: "Spin the globe and guess countries by shape" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
