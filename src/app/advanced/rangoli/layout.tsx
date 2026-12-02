import type { Metadata } from "next";

export const metadata: Metadata = { title: "Rangoli Maker", description: "Draw once and watch it repeat all round: symmetry art" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
