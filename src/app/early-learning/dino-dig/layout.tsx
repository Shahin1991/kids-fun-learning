import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dino Dig", description: "Brush away the sand to find dinosaur bones" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
