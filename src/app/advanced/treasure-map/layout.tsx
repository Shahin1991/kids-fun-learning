import type { Metadata } from "next";

export const metadata: Metadata = { title: "Treasure Map", description: "Follow the compass clues North, South, East and West" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
