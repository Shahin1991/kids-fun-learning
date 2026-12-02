import type { Metadata } from "next";

export const metadata: Metadata = { title: "Clock Time", description: "Learn to tell the time" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
