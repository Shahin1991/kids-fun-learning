import type { Metadata } from "next";

export const metadata: Metadata = { title: "Nuts & Bolts", description: "Screw the coloured nuts onto bolts, one colour each" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
