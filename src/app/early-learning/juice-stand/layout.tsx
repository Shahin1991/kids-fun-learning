import type { Metadata } from "next";

export const metadata: Metadata = { title: "Juice Stand", description: "Blend the juice each customer orders, then count their coins" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
