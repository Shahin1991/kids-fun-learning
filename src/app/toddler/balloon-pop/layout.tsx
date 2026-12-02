import type { Metadata } from "next";

export const metadata: Metadata = { title: "Balloon Pop", description: "Pop the wobbly balloons" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
