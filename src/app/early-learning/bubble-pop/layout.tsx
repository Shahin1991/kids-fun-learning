import type { Metadata } from "next";

export const metadata: Metadata = { title: "Bubble Pop", description: "Pop the matching bubble" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
