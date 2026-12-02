import type { Metadata } from "next";

export const metadata: Metadata = { title: "Balance Scale", description: "Make both sides equal" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
