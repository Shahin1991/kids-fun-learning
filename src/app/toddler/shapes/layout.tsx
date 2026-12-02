import type { Metadata } from "next";

export const metadata: Metadata = { title: "Shapes", description: "Drag shapes to their outlines" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
