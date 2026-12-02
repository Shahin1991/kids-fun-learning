import type { Metadata } from "next";

export const metadata: Metadata = { title: "Make Ten", description: "How many more make ten?" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
