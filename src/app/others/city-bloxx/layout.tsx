import type { Metadata } from "next";

export const metadata: Metadata = { title: "City Bloxx", description: "Stack buildings to build a city" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
