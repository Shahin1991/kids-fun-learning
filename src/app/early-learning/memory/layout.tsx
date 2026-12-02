import type { Metadata } from "next";

export const metadata: Metadata = { title: "Memory Match", description: "Flip cards and find pairs" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
