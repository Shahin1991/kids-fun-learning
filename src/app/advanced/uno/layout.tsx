import type { Metadata } from "next";

export const metadata: Metadata = { title: "Uno", description: "Match colours and numbers, shout UNO!" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
