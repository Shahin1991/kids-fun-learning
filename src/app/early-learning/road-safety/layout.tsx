import type { Metadata } from "next";

export const metadata: Metadata = { title: "Road Safety", description: "Press the button, look left and right, then cross" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
