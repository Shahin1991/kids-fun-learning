import type { Metadata } from "next";

export const metadata: Metadata = { title: "Animals", description: "Tap an animal to hear its name and sound" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
