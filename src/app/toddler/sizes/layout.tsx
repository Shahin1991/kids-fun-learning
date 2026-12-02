import type { Metadata } from "next";

export const metadata: Metadata = { title: "Big or Small", description: "Find the big one, sort them in order" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
