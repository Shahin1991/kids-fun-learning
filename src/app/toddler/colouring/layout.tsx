import type { Metadata } from "next";

export const metadata: Metadata = { title: "Colouring", description: "Colour in pictures or finger-paint" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
