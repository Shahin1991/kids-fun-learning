import type { Metadata } from "next";

export const metadata: Metadata = { title: "Ludo", description: "Race your pawns home and send rivals back" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
