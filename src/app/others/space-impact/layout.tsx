import type { Metadata } from "next";

export const metadata: Metadata = { title: "Space Impact", description: "Shoot your way through space" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
