import type { Metadata } from "next";

export const metadata: Metadata = { title: "Snake", description: "The classic: eat, grow, don't crash" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
