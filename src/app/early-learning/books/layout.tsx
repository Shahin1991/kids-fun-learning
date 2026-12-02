import type { Metadata } from "next";

export const metadata: Metadata = { title: "Picture Books", description: "Pick a book from the shelf and swipe the pages" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
