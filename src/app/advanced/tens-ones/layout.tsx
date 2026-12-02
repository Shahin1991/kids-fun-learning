import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tens & Ones", description: "Bundle sticks into tens to build each number" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
