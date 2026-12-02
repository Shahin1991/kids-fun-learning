import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tap Party", description: "Tap anywhere for bursts of fun" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
