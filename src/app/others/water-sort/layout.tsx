import type { Metadata } from "next";

export const metadata: Metadata = { title: "Water Sort", description: "Pour the colours until every tube is one colour" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
