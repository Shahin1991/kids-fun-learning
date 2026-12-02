import type { Metadata } from "next";

export const metadata: Metadata = { title: "Bounce", description: "Roll and bounce through the rings" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
