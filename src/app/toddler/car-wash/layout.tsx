import type { Metadata } from "next";

export const metadata: Metadata = { title: "Car Wash", description: "Scrub the mud off, rinse the bubbles, beep beep!" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
