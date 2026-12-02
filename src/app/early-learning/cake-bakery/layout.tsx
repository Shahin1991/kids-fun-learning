import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cake Bakery", description: "Mix, bake, frost and decorate your own cake" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
