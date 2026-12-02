import type { Metadata } from "next";

export const metadata: Metadata = { title: "Letter & Number Parade", description: "Tap the giant letter or number that is called out" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
