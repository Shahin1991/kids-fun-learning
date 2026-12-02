import type { Metadata } from "next";

export const metadata: Metadata = { title: "Science", description: "Space, plants and weather" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
