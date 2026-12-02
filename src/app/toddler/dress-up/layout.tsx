import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dress for the Weather", description: "Sunny, rainy or snowy: pick what to wear" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
