import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pattern Parade", description: "What comes next in the pattern?" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
