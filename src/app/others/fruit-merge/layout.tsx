import type { Metadata } from "next";

export const metadata: Metadata = { title: "Fruit Merge", description: "Drop fruit; two the same squash into a bigger one" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
