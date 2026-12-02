import type { Metadata } from "next";

export const metadata: Metadata = { title: "Connect 4", description: "Drop discs and connect four in a row" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
