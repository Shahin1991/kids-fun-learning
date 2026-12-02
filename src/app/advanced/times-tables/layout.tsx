import type { Metadata } from "next";

export const metadata: Metadata = { title: "Times Tables", description: "Build groups, tap the times grid, then quiz" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
