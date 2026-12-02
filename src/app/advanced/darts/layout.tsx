import type { Metadata } from "next";

export const metadata: Metadata = { title: "Darts", description: "Throw three darts and add up your score" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
