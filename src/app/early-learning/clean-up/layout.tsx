import type { Metadata } from "next";

export const metadata: Metadata = { title: "Clean-Up & Recycle", description: "Sort the rubbish into the right bins and clean the park" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
