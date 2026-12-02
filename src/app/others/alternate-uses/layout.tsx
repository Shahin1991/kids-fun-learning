import type { Metadata } from "next";

export const metadata: Metadata = { title: "Alternate Uses", description: "How many uses can you think of?" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
