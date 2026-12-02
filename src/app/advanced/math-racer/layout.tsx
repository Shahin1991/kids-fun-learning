import type { Metadata } from "next";

export const metadata: Metadata = { title: "Math Racer", description: "Answer to race down the road" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
