import type { Metadata } from "next";

export const metadata: Metadata = { title: "Block Tower", description: "Stack wobbly blocks, then knock them down" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
