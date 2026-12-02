import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tally & Charts", description: "Tally the animals walking past, then make a bar chart" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
