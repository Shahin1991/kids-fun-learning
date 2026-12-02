import type { Metadata } from "next";

export const metadata: Metadata = { title: "Colour Blocks", description: "Fit the blocks and fill rows to make them pop" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
