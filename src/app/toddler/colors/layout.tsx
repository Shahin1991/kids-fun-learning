import type { Metadata } from "next";

export const metadata: Metadata = { title: "Colours", description: "Tap a colour to see it flash" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
