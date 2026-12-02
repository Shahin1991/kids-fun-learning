import type { Metadata } from "next";

export const metadata: Metadata = { title: "Snakes & Ladders", description: "Roll, climb ladders and dodge the snakes" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
