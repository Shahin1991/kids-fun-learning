import type { Metadata } from "next";

export const metadata: Metadata = { title: "Science Lab", description: "Body, plants, weather, magnets, electricity and more, animated" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
