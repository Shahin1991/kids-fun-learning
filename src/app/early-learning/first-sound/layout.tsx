import type { Metadata } from "next";

export const metadata: Metadata = { title: "First Sound", description: "Which letter does the word start with?" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
