import type { Metadata } from "next";

export const metadata: Metadata = { title: "Number Path", description: "Roll the dice and hop along the numbers" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
