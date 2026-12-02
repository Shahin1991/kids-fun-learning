import type { Metadata } from "next";

export const metadata: Metadata = { title: "Peekaboo Farm", description: "Tap the barn, hay and bushes to find who's hiding" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
