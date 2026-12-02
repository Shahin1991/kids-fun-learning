import type { Metadata } from "next";

export const metadata: Metadata = { title: "Rhyme Time", description: "Find the picture that rhymes" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
