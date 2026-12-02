import type { Metadata } from "next";

export const metadata: Metadata = { title: "Road Runner", description: "Dodge across three lanes" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
